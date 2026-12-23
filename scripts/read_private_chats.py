#!/usr/bin/env python3
"""Read-only 1-on-1 private WeChat chat extractor for schedule/commitment detection.

Strictly reads an already-decrypted local SQLite mirror exposed by a user-installed
local reader (default: ~/.wechat-report/wechat-decrypt, override via WECHAT_DECRYPT_DIR).
Never touches the WeChat process, never writes to any WeChat directory, and ships zero
key-extraction or decryption logic.
"""
import argparse
import html
import json
import os
import re
import sys
from datetime import datetime, timedelta

WECHAT_DECRYPT_DIR = os.environ.get(
    "WECHAT_DECRYPT_DIR",
    os.path.join(os.path.expanduser("~"), ".wechat-report", "wechat-decrypt"),
)

LOCAL_TZ = datetime.now().astimezone().tzinfo

SYSTEM_EXACT = {
    "weixin",
    "filehelper",
    "fmessage",
    "newsapp",
    "mphelper",
    "qmessage",
    "tmessage",
    "notifymessage",
    "brandsessionholder",
    "brandservicesessionholder",
    "floatbottle",
    "medianote",
    "qqmail",
    "weibo",
    "lbsapp",
    "shakeapp",
    "appbrandcustomerservicemsg",
    "service_officialaccounts",
    "exmail_tool",
    "qqsync",
    "weixinguanhaozhushou",
    "officialaccounts",
}


def emit_json(payload: dict) -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(payload, ensure_ascii=False))


def find_unreadable_decrypted_dirs(decrypt_dir: str) -> list[str]:
    """Detect Windows UAC / elevated-Admin ACL locks inside decrypted/*/db_storage."""
    decrypted_root = os.path.join(decrypt_dir, "decrypted")
    if not os.path.isdir(decrypted_root):
        return []
    blocked: list[str] = []
    try:
        acct_entries = os.listdir(decrypted_root)
    except PermissionError:
        return [decrypted_root]
    for acct in acct_entries:
        db_storage = os.path.join(decrypted_root, acct, "db_storage")
        if not os.path.isdir(db_storage):
            continue
        try:
            sub_entries = os.listdir(db_storage)
        except PermissionError:
            blocked.append(db_storage)
            continue
        for sub in sub_entries:
            sub_path = os.path.join(db_storage, sub)
            if os.path.isdir(sub_path):
                try:
                    os.listdir(sub_path)
                except PermissionError:
                    blocked.append(sub_path)
    return blocked


def is_private_person(wxid: str) -> bool:
    if not wxid:
        return False
    w = wxid.strip()
    wl = w.lower()
    if "@chatroom" in wl:
        return False
    if wl.startswith("gh_") or wl.startswith("chatroom_") or wl.startswith("fake_"):
        return False
    if wl in SYSTEM_EXACT:
        return False
    if wl.startswith("msg_"):
        return False
    return True


def strip_xml_tags(text: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", text or "")).strip()


def extract_readable_text(type_key: str, raw: str) -> str:
    if not raw:
        return ""
    if type_key == "1":
        s = raw.strip()
        if s.startswith("<"):
            return ""
        return re.sub(r"\s+", " ", s)[:400]
    if type_key == "49":
        t_match = re.search(r"<type>\s*(\d+)\s*</type>", raw)
        app_type = t_match.group(1) if t_match else ""
        title_m = re.search(r"<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?</title>", raw)
        title = strip_xml_tags(title_m.group(1)) if title_m else ""
        if app_type == "57" and title:
            ref_m = re.search(
                r"<refermsg>[\s\S]*?<content>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?</content>",
                raw,
            )
            ref = strip_xml_tags(ref_m.group(1))[:80] if ref_m else ""
            if ref and not ref.startswith("<"):
                return f"{title} ↪回复: {ref}"[:400]
            return title[:400]
        if app_type in ("5", "6", "33", "36") and title:
            prefix = (
                "[文件]" if app_type == "6" else "[小程序]" if app_type in ("33", "36") else "[链接]"
            )
            des_m = re.search(r"<des>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?</des>", raw)
            des = strip_xml_tags(des_m.group(1))[:120] if des_m else ""
            if des and des != title:
                return f"{prefix} {title} — {des}"[:320]
            return f"{prefix} {title}"[:300]
    return ""


def parse_ts(date_str: str) -> int:
    s = date_str.strip()
    if len(s) == 10:
        dt = datetime.strptime(s, "%Y-%m-%d").replace(tzinfo=LOCAL_TZ)
    else:
        dt = datetime.fromisoformat(s)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=LOCAL_TZ)
    return int(dt.timestamp())


def main():
    parser = argparse.ArgumentParser(description="Read 1-on-1 private WeChat chats in a date window")
    parser.add_argument("--since", default="", help="Start date inclusive (YYYY-MM-DD or ISO)")
    parser.add_argument("--until", default="", help="End date exclusive (YYYY-MM-DD or ISO)")
    parser.add_argument("--days", type=int, default=1, help="Lookback days if --since omitted")
    parser.add_argument("--max-chats", type=int, default=40)
    parser.add_argument("--max-msgs", type=int, default=80)
    args = parser.parse_args()

    if not os.path.isdir(WECHAT_DECRYPT_DIR):
        emit_json({
            "ok": False,
            "error": (
                f"未检测到本地只读微信库目录：{WECHAT_DECRYPT_DIR}。"
                "如需启用 1 对 1 私聊日程识别，请先完成 wechat-summary / wechat-decrypt 本地只读环境配置，"
                "或通过环境变量 WECHAT_DECRYPT_DIR 指定路径。"
            ),
        })
        return

    blocked_dirs = find_unreadable_decrypted_dirs(WECHAT_DECRYPT_DIR)
    if blocked_dirs:
        emit_json({
            "ok": False,
            "code": "permission_denied",
            "blocked_paths": blocked_dirs[:6],
            "error": (
                "本地只读解密目录存在权限拒绝（Access is denied），常见原因是在 Windows 上曾用"
                "「管理员身份」运行过 refresh，导致普通权限进程无法读写 decrypted 目录。"
                f"请先将 {os.path.join(WECHAT_DECRYPT_DIR, 'decrypted')} 重命名或移走，"
                "然后在普通权限终端重新运行 wechat_summary.py refresh --json。"
            ),
        })
        return

    sys.path.insert(0, WECHAT_DECRYPT_DIR)
    sys.path.insert(0, os.path.join(WECHAT_DECRYPT_DIR, "scripts", "common"))
    try:
        import contacts  # noqa: E402
        import db  # noqa: E402
        import message  # noqa: E402
        from query import _msg_dbs_tables, _row_content  # noqa: E402
    except Exception as exc:
        emit_json({
            "ok": False,
            "error": f"加载本地只读查询模块失败（{WECHAT_DECRYPT_DIR}）：{exc}",
        })
        return

    now_local = datetime.now(LOCAL_TZ)
    if args.since:
        since_ts = parse_ts(args.since)
    else:
        since_dt = (now_local - timedelta(days=max(args.days, 1))).replace(
            hour=0, minute=0, second=0, microsecond=0
        )
        since_ts = int(since_dt.timestamp())

    if args.until:
        until_ts = parse_ts(args.until)
    else:
        until_ts = int(now_local.timestamp()) + 1

    try:
        name2id = db.get_name2id()
        my_wxid = (db.get_my_wxid() or "").strip() if hasattr(db, "get_my_wxid") else ""
        msg_dbs = list(_msg_dbs_tables())
    except PermissionError as exc:
        emit_json({
            "ok": False,
            "code": "permission_denied",
            "error": (
                f"读取本地只读解密库时权限被拒（{exc}）。请先将 "
                f"{os.path.join(WECHAT_DECRYPT_DIR, 'decrypted')} 重命名或移走，"
                "再在普通权限终端重新执行 wechat_summary.py refresh --json。"
            ),
        })
        return

    by_wxid: dict[str, dict] = {}

    for db_path, tabs in msg_dbs:
        my_sid: int | None = None
        if my_wxid:
            esc = my_wxid.replace("'", "''")
            id_rows = db.query(db_path, f"SELECT rowid FROM Name2Id WHERE user_name = '{esc}' LIMIT 1;")
            if id_rows and id_rows[0].get("rowid"):
                try:
                    my_sid = int(id_rows[0]["rowid"])
                except (ValueError, TypeError):
                    my_sid = None
        if my_sid is None:
            my_sid = message.detect_my_sender_id(db_path)

        for table in (t for t in tabs if t.startswith("Msg_")):
            wxid = name2id.get(table, "")
            if not is_private_person(wxid):
                continue
            rows = db.query(
                db_path,
                f'SELECT create_time, local_type, real_sender_id, '
                f'hex(message_content) AS message_hex '
                f'FROM "{table}" '
                f'WHERE create_time >= {since_ts} AND create_time < {until_ts} '
                f'AND ((CAST(local_type AS INTEGER) & 65535) IN (1, 49)) '
                f'ORDER BY create_time DESC LIMIT {args.max_msgs};',
            )
            if not rows:
                continue
            display = contacts.resolve_contact_name(wxid)
            if display.lower().startswith("gh_"):
                continue
            msgs = []
            for r in rows:
                tkey = message.normalize_type(r.get("local_type", ""))
                raw = _row_content(r)
                text = extract_readable_text(tkey, raw)
                if not text:
                    continue
                ts_val = int(r.get("create_time", 0) or 0)
                try:
                    rsid = int(r.get("real_sender_id", 0) or 0)
                except (ValueError, TypeError):
                    rsid = 0
                is_me = (my_sid is not None) and (rsid == my_sid)
                msgs.append({
                    "ts": ts_val,
                    "time": datetime.fromtimestamp(ts_val, LOCAL_TZ).strftime("%Y-%m-%d %H:%M"),
                    "direction": "我" if is_me else "对方",
                    "text": text,
                })
            if not msgs:
                continue
            entry = by_wxid.setdefault(wxid, {"wxid": wxid, "display": display, "messages": []})
            entry["messages"].extend(msgs)

    convs = []
    for entry in by_wxid.values():
        entry["messages"].sort(key=lambda m: m["ts"])
        if len(entry["messages"]) > args.max_msgs:
            entry["messages"] = entry["messages"][-args.max_msgs:]
        entry["count"] = len(entry["messages"])
        entry["last_ts"] = entry["messages"][-1]["ts"]
        for m in entry["messages"]:
            m.pop("ts", None)
        convs.append(entry)

    convs.sort(key=lambda c: c["last_ts"], reverse=True)
    convs = convs[: args.max_chats]
    for c in convs:
        c.pop("last_ts", None)

    emit_json({
        "ok": True,
        "since": datetime.fromtimestamp(since_ts, LOCAL_TZ).isoformat(),
        "until": datetime.fromtimestamp(until_ts, LOCAL_TZ).isoformat(),
        "conversation_count": len(convs),
        "conversations": convs,
    })


if __name__ == "__main__":
    main()
