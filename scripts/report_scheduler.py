#!/usr/bin/env python3
"""Built-in self-healing scheduler for wechat-newsstand (海马体居委会).

Replaces fragile single-shot cron entries (which silently drop a day/week if the
host desktop app was closed at 00:00) with a single unified automation:

- Runs on a lightweight 5-minute (daily) or 15-minute (weekly) tick with ZERO
  LLM token cost whenever the target period's report already exists.
- Fires right on schedule at `--after HH:MM` (default 00:00 for daily, 00:05 on
  Monday for weekly) when the app is open.
- Automatically catches up within minutes the next time Antigravity opens if the
  scheduled time was missed.
- Passes explicit `--date YYYY-MM-DD` and exact `since`/`until` private-chat
  windows so late catch-ups (even after 18:00) always summarize the exact
  previous full day or previous full week.
- Supports optional `--reuse-conversation` (with automatic fallback to
  `new-conversation` if the previous conversation is missing or archived).
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

try:
    from zoneinfo import ZoneInfo
except ImportError:  # pragma: no cover
    ZoneInfo = None  # type: ignore[assignment]

WEEKDAY_MAP = {
    "mon": 0,
    "monday": 0,
    "tue": 1,
    "tuesday": 1,
    "wed": 2,
    "wednesday": 2,
    "thu": 3,
    "thursday": 3,
    "fri": 4,
    "friday": 4,
    "sat": 5,
    "saturday": 5,
    "sun": 6,
    "sunday": 6,
}

WEEKDAY_ZH = ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"]
UUID_RE = re.compile(
    r"\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b"
)

INFLIGHT_DIR_SECONDS = 15 * 60
COOLDOWN_SECONDS = 20 * 60


def resolve_tz(tz_name: str) -> dt.tzinfo:
    if ZoneInfo is not None:
        try:
            return ZoneInfo(tz_name)
        except Exception:
            pass
    if tz_name == "Asia/Shanghai":
        return dt.timezone(dt.timedelta(hours=8))
    return dt.datetime.now().astimezone().tzinfo or dt.timezone.utc


def parse_hhmm(raw: str) -> tuple[int, int]:
    m = re.fullmatch(r"\s*(\d{1,2}):(\d{2})\s*", str(raw or ""))
    if not m:
        raise ValueError(f"Invalid --after time (expected HH:MM): {raw!r}")
    hh, mm = int(m.group(1)), int(m.group(2))
    if not (0 <= hh <= 23 and 0 <= mm <= 59):
        raise ValueError(f"Out-of-range --after time: {raw!r}")
    return hh, mm


def is_windows_store_stub(path_str: str) -> bool:
    norm = path_str.replace("/", "\\").lower()
    return "\\windowsapps\\python" in norm


def resolve_python_bin(explicit: str = "") -> str:
    candidates = [
        explicit,
        os.environ.get("WECHAT_NEWSSTAND_PYTHON", ""),
        os.environ.get("WECHAT_DECRYPT_PYTHON", ""),
        sys.executable,
        str(Path.home() / ".wechat-report" / "wechat-decrypt" / ".venv" / "Scripts" / "python.exe"),
        str(Path.home() / ".wechat-report" / "wechat-decrypt" / ".venv" / "bin" / "python"),
    ]
    for cand in candidates:
        c = str(cand or "").strip()
        if not c or is_windows_store_stub(c):
            continue
        if Path(c).is_file():
            return c
    return sys.executable or ("python" if os.name == "nt" else "python3")


def resolve_wechat_summary_py(explicit: str = "") -> str:
    candidates = [
        explicit,
        os.environ.get("WECHAT_SUMMARY_PY", ""),
        str(Path.home() / ".wechat-report" / "skill" / "wechat_summary.py"),
        str(Path.home() / ".agents" / "skills" / "wechat-summary" / "wechat_summary.py"),
    ]
    for cand in candidates:
        c = str(cand or "").strip()
        if c and Path(c).is_file():
            return c
    return str(Path.home() / ".wechat-report" / "skill" / "wechat_summary.py")


def resolve_reports_root(explicit: str = "") -> Path:
    for cand in (explicit, os.environ.get("WECHAT_SUMMARY_ROOT", "")):
        c = str(cand or "").strip()
        if c:
            return Path(os.path.expanduser(c))
    return Path.home() / "Documents" / "wechat-summary"


def resolve_state_path(explicit: str = "") -> Path:
    if explicit:
        return Path(os.path.expanduser(explicit))
    return Path.home() / ".wechat-report" / "report_scheduler_state.json"


def compute_daily_target(now: dt.datetime, check_date: str | None = None) -> dict:
    target = dt.date.fromisoformat(check_date) if check_date else (now.date() - dt.timedelta(days=1))
    next_day = target + dt.timedelta(days=1)
    return {
        "period": "daily",
        "key": f"daily:{target.isoformat()}",
        "slug": target.isoformat(),
        "date_arg": target.isoformat(),
        "since": target.isoformat(),
        "until": next_day.isoformat(),
        "label": f"{target.isoformat()}（{WEEKDAY_ZH[target.weekday()]}）",
    }


def compute_weekly_target(now: dt.datetime, check_date: str | None = None) -> dict:
    if check_date:
        ref = dt.date.fromisoformat(check_date)
        week_start = ref - dt.timedelta(days=ref.weekday())
    else:
        this_monday = now.date() - dt.timedelta(days=now.weekday())
        week_start = this_monday - dt.timedelta(days=7)
    week_end = week_start + dt.timedelta(days=6)
    next_monday = week_start + dt.timedelta(days=7)
    iso = week_start.isocalendar()
    slug = f"{iso[0]}-W{iso[1]:02d}"
    return {
        "period": "weekly",
        "key": f"weekly:{slug}",
        "slug": slug,
        "date_arg": week_start.isoformat(),
        "since": week_start.isoformat(),
        "until": next_monday.isoformat(),
        "label": f"{slug}（{week_start.isoformat()} 至 {week_end.isoformat()}）",
    }


def is_after_schedule_gate(
    now: dt.datetime,
    period: str,
    after_hh: int,
    after_mm: int,
    weekday_idx: int,
) -> bool:
    if period == "daily":
        return (now.hour, now.minute) >= (after_hh, after_mm)
    # Weekly: eligible on/after the configured weekday + HH:MM (and any later day in the week)
    cur_wd = now.weekday()
    if cur_wd > weekday_idx:
        return True
    if cur_wd < weekday_idx:
        return False
    return (now.hour, now.minute) >= (after_hh, after_mm)


def check_period_status(reports_root: Path, period: str, slug: str, now_ts: float) -> tuple[str, str]:
    """Return ('complete' | 'inflight' | 'missing', detail)."""
    period_dir = reports_root / period
    if not period_dir.is_dir():
        return "missing", f"{period_dir} does not exist"

    matches = sorted(period_dir.glob(f"{slug}_*"))
    for run_dir in matches:
        if not run_dir.is_dir():
            continue
        report_json = run_dir / "report" / "report.json"
        report_md = run_dir / "report" / "report.md"
        if report_json.is_file() and report_md.is_file():
            return "complete", str(report_json)

    # Also check legacy or custom folders inside period_dir by inspecting window.slug in report.json
    for report_json in period_dir.glob("*/*/report.json"):
        try:
            parsed = json.loads(report_json.read_text(encoding="utf-8"))
            win = (parsed.get("meta") or {}).get("window") or {}
            if win.get("period") == period and win.get("slug") == slug:
                report_md = report_json.with_name("report.md")
                if report_md.is_file():
                    return "complete", str(report_json)
        except Exception:
            continue

    for run_dir in matches:
        if not run_dir.is_dir():
            continue
        try:
            mtime = run_dir.stat().st_mtime
            report_sub = run_dir / "report"
            if report_sub.is_dir():
                mtime = max(mtime, report_sub.stat().st_mtime)
        except OSError:
            continue
        if (now_ts - mtime) < INFLIGHT_DIR_SECONDS:
            return "inflight", str(run_dir)

    return "missing", f"no completed {period} report for {slug}"


def build_prompt(
    target: dict,
    *,
    python_bin: str,
    summary_py: str,
    group_set: str,
    check_mail: bool,
) -> str:
    mail_step = (
        "\n6. 调用 `wechat-newsstand_hub` 的 `check_mail_watch` 巡检已绑定邮箱（若未绑定邮箱可跳过）。"
        if check_mail
        else ""
    )
    summary_step_no = "7" if check_mail else "6"

    if target["period"] == "weekly":
        return f"""请按 wechat-newsstand 技能的 5 分钟极简标准执行每周微信周报与私聊日程核对（目标周期：{target['label']}，目标：5 分钟内看完，零已办结冗余）：
1. 刷新本地只读离线库并准备 {target['label']} 关注群周报素材：
   - 运行 `{python_bin} {summary_py} refresh --json`
   - 运行 `{python_bin} {summary_py} prepare --group-set {group_set} --period weekly --date {target['date_arg']} --json`
   （若 refresh 报错 key_stale 或权限拒绝，直接停下提醒我处理。）
2. 阅读生成的 material.md，按极简高信噪比原则写 semantic.json 到报告目录：
   - **严格过滤无用内容**：凡是我已经回复完结/已处理好的事，以及纯水群吹水/游戏开黑闲聊，**一律不写进 for_me、follow_ups 或 topics**；严禁把群里的明文密码、AppSecret 或远程验证码写进报告；
   - **极简篇幅**：daily 每天 1 句要点，topics 精选 2~5 条跨天主线，每条 1~2 句大白话，points 最多 2~3 条且不重复，insights 留空 `[]`，不写冗长 editor_note；
   - **精确日期**：把相对时间换算为具体 `YYYY-MM-DD 星期几 HH:MM`，合并同类跟进写入 follow_ups 与 for_me，并绑定合法 msg_id 与同群 chat_id。
3. 运行 `{python_bin} {summary_py} validate --run <run_dir> --json` 直到通过，再运行 `{python_bin} {summary_py} render --run <run_dir> --json`。
4. 调用 `wechat-newsstand_hub` 的 `sync_reports_and_schedules` 同步群聊周报与群日程。
5. **核对 1 对 1 私聊日程约定**：调用 `wechat-newsstand_hub` 的 `get_private_chats`（传 `since="{target['since']}"`，`until="{target['until']}"`），只识别**我与别人明确约定好的日期、见面/通话/出行/合作安排或未完成承诺/Deadline**（绝不总结日常闲聊，也跳过已经完成或取消的约定）。写入前先调用 `manage_schedule(action='list', status='all')` 去重，新约定用 `manage_schedule(action='add', source_group='私聊 · 对方名字', ...)` 写入看板；若已有待办在私聊中已得到明确回复或办结，用 `manage_schedule(action='toggle', id=...)` 勾选完成。{mail_step}
{summary_step_no}. 在本会话输出 1 分钟可读的精简周报汇总（一句话总览 + 本周核心进展与通知 + 新增/已完结私聊与群日程清单），提示前往左侧「海马体居委会」查看与勾选。"""

    return f"""请按 wechat-newsstand 技能的 5 分钟极简标准执行微信日报与私聊日程识别任务（目标日期：{target['label']}，目标：5 分钟内看完，零已办结冗余）：
1. 刷新本地只读离线库并准备 {target['date_arg']}（完整一天）关注群日报素材：
   - 运行 `{python_bin} {summary_py} refresh --json`
   - 运行 `{python_bin} {summary_py} prepare --group-set {group_set} --period daily --date {target['date_arg']} --json`
   （若 refresh 报错 key_stale 或权限拒绝，直接停下提醒我处理。）
2. 阅读生成的 material.md，按极简高信噪比原则写 semantic.json 到报告目录：
   - **严格过滤无用内容**：凡是我已经回复完结/已处理好的事，以及纯水群吹水/游戏开黑闲聊，**一律不写进 for_me、follow_ups 或 topics**；严禁把群里的明文密码、AppSecret 或远程验证码写进报告；
   - **极简篇幅**：topics 限 1~4 条真正有价值的项目进展、群通知或日程约定，每条 1~2 句大白话，points 最多 2 条且不重复，insights 留空 `[]`，不写冗长 editor_note；
   - **精确日期**：把相对时间换算为具体 `YYYY-MM-DD 星期几 HH:MM`，合并同类跟进写入 follow_ups 与 for_me，并绑定合法 msg_id 与同群 chat_id。
3. 运行 `{python_bin} {summary_py} validate --run <run_dir> --json` 直到通过，再运行 `{python_bin} {summary_py} render --run <run_dir> --json`。
4. 调用 `wechat-newsstand_hub` 的 `sync_reports_and_schedules` 同步群聊日报与群日程。
5. **扫描 1 对 1 私聊日程约定**：调用 `wechat-newsstand_hub` 的 `get_private_chats`（传 `since="{target['since']}"`，`until="{target['until']}"`），只识别**我与别人明确约定好的日期、见面/通话/出行/合作安排或未完成承诺/Deadline**（绝不总结日常闲聊，也跳过已经完成或取消的约定）。若发现新约定，先调用 `manage_schedule(action='list', status='all')` 去重，再用 `manage_schedule(action='add', source_group='私聊 · 对方名字', ...)` 写入右侧日程看板；若已有待办在 {target['date_arg']} 私聊中已得到明确回复或办结，用 `manage_schedule(action='toggle', id=...)` 勾选完成。{mail_step}
{summary_step_no}. 在本会话输出 1 分钟可读的极简汇总（一句话总览 + 群重要通知与进展 + 新增/已完结私聊与群日程清单），提示前往左侧「海马体居委会」查看与勾选。"""


def load_state(state_path: Path) -> dict:
    if not state_path.is_file():
        return {"runs": {}, "conversations": {}}
    try:
        raw = json.loads(state_path.read_text(encoding="utf-8"))
        if isinstance(raw, dict):
            runs = raw.get("runs") if isinstance(raw.get("runs"), dict) else {}
            convs = raw.get("conversations") if isinstance(raw.get("conversations"), dict) else {}
            return {"runs": runs, "conversations": convs}
    except Exception:
        pass
    return {"runs": {}, "conversations": {}}


def save_state(state_path: Path, state: dict) -> None:
    state_path.parent.mkdir(parents=True, exist_ok=True)
    runs = state.get("runs") or {}
    if len(runs) > 30:
        for old_key in sorted(runs.keys())[:-30]:
            runs.pop(old_key, None)
    tmp_path = state_path.with_suffix(".tmp")
    tmp_path.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp_path, state_path)


def resolve_agentapi_cmd() -> list[str]:
    """Locate agentapi cleanly; on Windows invoke language_server.exe directly to avoid cmd.exe quoting bugs."""
    which_path = shutil.which("agentapi")
    if which_path:
        p = Path(which_path)
        if p.suffix.lower() in (".bat", ".cmd"):
            try:
                content = p.read_text(encoding="utf-8", errors="ignore")
                m = re.search(r'"([^"]+language_server\.exe)"\s+agentapi', content, re.IGNORECASE)
                if m and Path(m.group(1)).is_file():
                    return [m.group(1), "agentapi"]
            except OSError:
                pass
        else:
            return [str(p)]

    if os.name == "nt":
        local_app = os.environ.get("LOCALAPPDATA", "")
        if local_app:
            cand = Path(local_app) / "Programs" / "antigravity" / "resources" / "bin" / "language_server.exe"
            if cand.is_file():
                return [str(cand), "agentapi"]

    if which_path:
        return [which_path]

    raise FileNotFoundError("Could not locate agentapi (or Antigravity language_server.exe) on PATH.")


def extract_conversation_id(text: str) -> str:
    m = UUID_RE.search(text or "")
    return m.group(0) if m else ""


def dispatch_agentapi(
    base_cmd: list[str],
    *,
    prompt: str,
    model: str,
    title: str,
    reuse_conversation: bool,
    saved_conv_id: str,
) -> tuple[int, str, str]:
    """Invoke agentapi and return (returncode, conversation_id, detail)."""
    if reuse_conversation and saved_conv_id:
        send_cmd = [
            *base_cmd,
            "send-message",
            "--as-user",
            f"--model={model}",
            "--",
            saved_conv_id,
            prompt,
        ]
        proc = subprocess.run(send_cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if proc.returncode == 0:
            return 0, saved_conv_id, "send-message"
        # Fall back to new-conversation if the saved thread was archived/deleted or rejected
        print(
            f"[report-scheduler] send-message to {saved_conv_id} failed (rc={proc.returncode}); "
            "falling back to new-conversation...",
            file=sys.stderr,
            flush=True,
        )

    new_cmd = [
        *base_cmd,
        "new-conversation",
        f"--model={model}",
        f"--title={title}",
        "--",
        prompt,
    ]
    proc = subprocess.run(new_cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    combined = f"{proc.stdout or ''}\n{proc.stderr or ''}"
    if proc.returncode != 0:
        if proc.stderr:
            print(proc.stderr.strip(), file=sys.stderr, flush=True)
        return proc.returncode, "", "new-conversation-failed"
    conv_id = extract_conversation_id(combined)
    return 0, conv_id, "new-conversation"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Built-in self-healing daily/weekly report scheduler for wechat-newsstand."
    )
    parser.add_argument("--period", choices=("daily", "weekly"), default="daily")
    parser.add_argument("--group-set", default="常用群", help="wechat-summary group-set name.")
    parser.add_argument("--tz", default="Asia/Shanghai", help="IANA timezone (default: Asia/Shanghai).")
    parser.add_argument(
        "--after",
        default="",
        help="Earliest local HH:MM to fire (default: 00:00 for daily, 00:05 for weekly).",
    )
    parser.add_argument(
        "--weekday",
        default="mon",
        help="For weekly reports: earliest weekday (mon..sun, default: mon).",
    )
    parser.add_argument("--model", default="pro", help="agentapi model tier or model id (default: pro).")
    parser.add_argument(
        "--reuse-conversation",
        action="store_true",
        help="Continue the previous scheduled conversation via send-message --as-user when available.",
    )
    parser.add_argument(
        "--conversation-id",
        default="",
        help="Optional existing conversation UUID to seed when --reuse-conversation is enabled.",
    )
    parser.add_argument("--python", default="", help="Explicit Python executable path for wechat_summary.py.")
    parser.add_argument("--summary-py", default="", help="Explicit path to wechat_summary.py.")
    parser.add_argument("--reports-root", default="", help="Override WECHAT_SUMMARY_ROOT.")
    parser.add_argument("--state-file", default="", help="Override scheduler state JSON path.")
    parser.add_argument("--max-attempts", type=int, default=2, help="Max auto-triggers per period (default: 2).")
    parser.add_argument("--check-mail", action="store_true", help="Also ask the agent to run check_mail_watch.")
    parser.add_argument("--dry-run", action="store_true", help="Evaluate gate without invoking agentapi.")
    parser.add_argument("--check-date", default="", help="Override target date (YYYY-MM-DD) for testing.")
    parser.add_argument("--force-window", action="store_true", help="Ignore --after / --weekday schedule gate.")
    args = parser.parse_args()

    tz = resolve_tz(args.tz)
    now = dt.datetime.now(tz)
    now_ts = time.time()

    default_after = "00:00" if args.period == "daily" else "00:05"
    after_hh, after_mm = parse_hhmm(args.after or default_after)
    wd_key = str(args.weekday or "mon").strip().lower()
    if wd_key not in WEEKDAY_MAP:
        raise ValueError(f"Invalid --weekday: {args.weekday!r}")
    weekday_idx = WEEKDAY_MAP[wd_key]

    if not args.force_window and not is_after_schedule_gate(now, args.period, after_hh, after_mm, weekday_idx):
        if args.dry_run:
            print(f"SKIP_BEFORE_WINDOW: {now.isoformat(timespec='seconds')} (after={after_hh:02d}:{after_mm:02d})")
        return 0

    target = (
        compute_daily_target(now, args.check_date or None)
        if args.period == "daily"
        else compute_weekly_target(now, args.check_date or None)
    )
    reports_root = resolve_reports_root(args.reports_root)

    status, detail = check_period_status(reports_root, args.period, target["slug"], now_ts)
    if status == "complete":
        if args.dry_run:
            print(f"SKIP_COMPLETE: {target['key']} ({detail})")
        return 0
    if status == "inflight":
        if args.dry_run:
            print(f"SKIP_INFLIGHT: {target['key']} ({detail})")
        return 0

    state_path = resolve_state_path(args.state_file)
    state = load_state(state_path)
    run_entry = state["runs"].get(target["key"]) if isinstance(state["runs"].get(target["key"]), dict) else {}
    attempts = int(run_entry.get("attempts", 0))
    last_ts = float(run_entry.get("last_triggered_ts", 0.0))

    if (now_ts - last_ts) < COOLDOWN_SECONDS:
        if args.dry_run:
            rem = int(COOLDOWN_SECONDS - (now_ts - last_ts))
            print(f"SKIP_COOLDOWN: {target['key']} ({rem}s remaining)")
        return 0

    if attempts >= max(1, args.max_attempts):
        if args.dry_run:
            print(f"SKIP_MAX_ATTEMPTS: {target['key']} (attempts={attempts})")
        return 0

    python_bin = resolve_python_bin(args.python)
    summary_py = resolve_wechat_summary_py(args.summary_py)
    prompt = build_prompt(
        target,
        python_bin=python_bin,
        summary_py=summary_py,
        group_set=args.group_set,
        check_mail=args.check_mail,
    )
    title = (
        f"微信极简日报（{target['slug']}）"
        if args.period == "daily"
        else f"微信极简周报（{target['slug']}）"
    )
    saved_conv_id = str(state["conversations"].get(args.period) or args.conversation_id or "").strip()
    base_cmd = resolve_agentapi_cmd()

    if args.dry_run:
        mode = (
            f"send-message --as-user -> {saved_conv_id}"
            if (args.reuse_conversation and saved_conv_id)
            else "new-conversation"
        )
        print(f"WOULD_TRIGGER: {target['key']} (attempt {attempts + 1}/{args.max_attempts}, mode={mode})")
        print(f"PYTHON_BIN: {python_bin}")
        print(f"SUMMARY_PY: {summary_py}")
        print(f"AGENTAPI: {base_cmd}")
        return 0

    print(
        f"[report-scheduler] {target['key']} missing; triggering {args.period} report "
        f"(attempt {attempts + 1}/{args.max_attempts})...",
        flush=True,
    )
    rc, conv_id, method = dispatch_agentapi(
        base_cmd,
        prompt=prompt,
        model=args.model,
        title=title,
        reuse_conversation=args.reuse_conversation,
        saved_conv_id=saved_conv_id,
    )
    if rc != 0:
        print(f"[report-scheduler] agentapi failed ({method}, rc={rc})", file=sys.stderr, flush=True)
        return rc

    state["runs"][target["key"]] = {
        "attempts": attempts + 1,
        "last_triggered_ts": now_ts,
        "last_triggered_at": now.isoformat(timespec="seconds"),
        "method": method,
        "conversation_id": conv_id or saved_conv_id,
    }
    if args.reuse_conversation and (conv_id or saved_conv_id):
        state["conversations"][args.period] = conv_id or saved_conv_id
    save_state(state_path, state)
    print(f"[report-scheduler] Dispatched {target['key']} via {method}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
