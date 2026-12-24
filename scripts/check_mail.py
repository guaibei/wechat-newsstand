#!/usr/bin/env python3
"""Fast, read-only, config-driven IMAP mail digest watcher.

Modes:
- "digest" (default): filters out spam, promotional ads, newsletters, routine OTP
  codes, and user-ignored senders; keeps all real/important emails for merging
  into the daily briefing.
- "recruit_only": additionally requires matching recruitment keywords.

Performance optimizations:
- Single PowerShell process to decrypt all Windows DPAPI secret files in one shot.
- Parallel mailbox checks via ThreadPoolExecutor.
- Skips Junk/Spam folders unless scan_junk=true.
- Batched header-only UID FETCH (1 SSL round-trip per chunk) with early cutoff
  stop so mailboxes like QQ Mail (which ignore IMAP SINCE) finish in ~1–2s.
- Fetches body text only for emails that actually pass date/sender/header filters.

Never writes, marks read, deletes, or sends emails.
"""

from __future__ import annotations

import argparse
import concurrent.futures
import datetime as dt
import email
import html
import imaplib
import json
import os
import quopri
import re
import socket
import ssl
import subprocess
import sys
import time
from email.header import decode_header, make_header
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any

socket.setdefaulttimeout(12)

DEFAULT_BASE_DIR = Path.home() / ".intern-mail-watch"
DEFAULT_CONFIG_PATH = Path(
    os.environ.get("WECHAT_NEWSSTAND_MAIL_CONFIG") or (DEFAULT_BASE_DIR / "mailboxes.json")
)

DEFAULT_RECRUIT_KEYWORDS = [
    "面试", "笔试", "测评", "面邀", "邀约", "约面", "一面", "二面", "三面", "终面",
    "hr面", "复试", "初筛", "简历通过", "简历筛选", "实习", "校招", "录用", "offer",
    "感谢信", "暂不匹配", "不匹配", "人才库", "未通过", "moka", "mokahr", "飞书招聘",
    "牛客", "nowcoder", "workday", "面试官", "腾讯会议", "飞书会议", "zoom", "teams",
    "interview", "assessment", "coding test", "online test", "job application",
    "your application", "application received", "recruiting", "talent acquisition",
    "internship",
]

DEFAULT_IGNORED_SENDERS = [
    "noreply@github.com",
    "notifications@github.com",
    "no-reply@leetcode.com",
    "10000@qq.com",
]

IMPORTANT_SAFEGUARD_KEYWORDS = [
    # Recruitment
    "面试", "笔试", "测评", "面邀", "邀约", "约面", "一面", "二面", "三面", "终面",
    "hr面", "复试", "初筛", "简历通过", "简历筛选", "投递", "招聘", "校招", "实习生",
    "暑期实习", "日常实习", "职位", "岗位", "内推", "录用通知", "入职通知", "面试官",
    "感谢信", "暂不匹配", "talent acquisition", "recruiting", "job application",
    "your application", "application received", "interview", "assessment",
    "coding test", "online test", "candidate", "applicant", "applying", "careers",
    "mokahr", "nowcoder", "feishu.cn/hire", "workday",
    # School / Research / Schedule / Finance / Security
    "教务", "选课", "补考", "成绩单", "作业", "课程", "导师", "课题组", "论文",
    "审稿", "投稿", "截稿", "奖学金", "助研", "开题", "答辩", "报销", "签字",
    "实验室", "学院", "教务通知", "会议通知", "课程通知", "腾讯会议", "飞书会议", "zoom", "teams",
    "12306", "航班", "机票", "高铁", "火车票", "酒店", "行程单", "预订成功",
    "电子发票", "发票", "账单", "对账单", "异常登录", "安全警报",
    ".edu.cn", ".edu",
]

PROMO_RE = re.compile(
    r"(?:"
    r"\b\d{1,2}%\s*off\b|"
    r"black[\s\-]*friday|cyber[\s\-]*monday|"
    r"(?:deal|offer|sale)\s+ends|"
    r"ends\s+in\s+\d+\s+(?:hour|day|hr)s?|"
    r"(?:special|exclusive|limited[\s\-]*time|best)\s+offer|"
    r"promo\s*code|coupon\s*code|discount\s*code|"
    r"save\s+\d{1,2}%|save\s+\$\d+|"
    r"free\s+trial|shop\s+now|buy\s+now|order\s+now|grab\s+now|claim\s+(?:your|now)|"
    r"presale\s+access|tickets\s+are\s+flying|grab\s+the\s+best\s+tickets|"
    r"north\s+america\s+tour|world\s+tour|concert\s+tickets|"
    r"\(webinar\)|join\s+(?:our|the)\s+webinar|register\s+for\s+(?:our|the)\s+webinar|"
    r"no\s+credit\s+card\s+required|create\s+your\s+api\s+key|"
    r"your\s+account\s+has\s+been\s+verified|ready\s+for\s+action|"
    r"upgrade\s+your\s+plan|subscribe\s+now|flash\s+sale|mega\s+sale|clearance|"
    r"期間限定|セール|割引|クーポン|キャンペーン|"
    r"year\s+in\s+review|年度回顾|steam\s*回顾|wrapped\b|"
    r"促销|折扣|优惠券|代金券|红包雨|限时特惠|限时抢购|正在特卖|特卖|立减|满减|黑五|双十一|双11|早鸟价|预售|直播福利|免费领取|扫码领课|广告|推广|会员专享|续费优惠|精选推荐|本周热榜|猜你喜欢"
    r")",
    re.IGNORECASE,
)

OTP_RE = re.compile(
    r"(?:"
    r"验证码|动态码|一次性密码|安全验证代码|登录验证|"
    r"verification\s+code|one[- ]time\s+pass(?:word|code)|\botp\b|"
    r"login\s+code|sign[- ]in\s+code|confirm\s+your\s+email|verify\s+your\s+email|"
    r"reset\s+your\s+password|重置密码"
    r")",
    re.IGNORECASE,
)

BULK_SENDER_RE = re.compile(
    r"^(?:no[-_.]?reply|newsletter|marketing|promo|promotions|offers?|deals?|sales?|digest|edm|campaign|news|updates?|info|team|hello|welcome|notify|notifications|community|events?|mailer|bounce)@",
    re.IGNORECASE,
)

BULK_COPY_RE = re.compile(
    r"(?:unsubscribe|退订|取消订阅|weekly\s+digest|monthly\s+digest|daily\s+digest|product\s+update|what'?s\s+new|release\s+notes|new\s+features|精选|周刊|订阅推送|福利|特惠)",
    re.IGNORECASE,
)

CATEGORY_RULES = [
    ("面试", ["面试", "面邀", "约面", "一面", "二面", "三面", "终面", "hr面", "interview", "复试"]),
    ("笔试测评", ["笔试", "测评", "assessment", "coding test", "online test", "在线测试", "性格测试"]),
    ("录用Offer", ["offer", "录用通知", "发放录用", "恭喜你获得", "入职通知"]),
    ("感谢信拒信", ["感谢信", "暂不匹配", "未能通过", "未通过", "遗憾地通知", "进入人才库", "不合适", "not moving forward", "unfortunately"]),
    ("进度通知", ["感谢你投递", "感谢您的投递", "我们已收到", "简历已收到", "投递成功", "已投递", "初筛", "简历通过", "简历筛选", "补充材料", "确认信息", "application received"]),
    ("校务科研", ["教务", "选课", "作业", "考试", "成绩", "导师", "课题", "论文", "审稿", "投稿", "截稿", "奖学金", "助研", "开题", "答辩", "实验室", "学院", "讲座", "学术", "研讨", ".edu.cn"]),
    ("日程行程", ["腾讯会议", "飞书会议", "zoom", "teams", "会议邀请", "日程", "高铁", "火车票", "12306", "航班", "机票", "酒店", "行程", "预约"]),
    ("账务订单", ["电子发票", "发票", "账单", "对账单", "报销", "扣款", "支付成功", "转账", "收据", "invoice", "receipt", "order confirmed", "transaction", "declined", "payment", "subscription", "billing", "bybit card", "credit card", "debit card"]),
]

RECRUIT_CATEGORIES = {"面试", "笔试测评", "录用Offer", "进度通知", "感谢信拒信"}

MEETING_LINK_RE = re.compile(
    r"https?://(?:meeting\.tencent\.com|vc\.feishu\.cn|zoom\.us|teams\.microsoft\.com|app\.mokahr\.com|exam\.nowcoder\.com|www\.nowcoder\.com/test)[^\s<>\"'）)]*",
    re.IGNORECASE,
)
TIME_HINT_RE = re.compile(
    r"(?:202\d[-/年]\d{1,2}[-/月]\d{1,2}日?(?:\s*\d{1,2}:\d{2})?|\d{1,2}月\d{1,2}日(?:\s*(?:周[一二三四五六日天]|星期[一二三四五六日天]))?(?:\s*\d{1,2}:\d{2}(?:\s*[-~到至]\s*\d{1,2}:\d{2})?)?|\d{1,2}:\d{2}(?:\s*[-~到至]\s*\d{1,2}:\d{2}))"
)


def load_config(config_path: Path) -> dict[str, Any]:
    if not config_path.exists():
        return {"mailboxes": [], "ignored_senders": [], "extra_keywords": [], "default_lookback_days": 7, "mode": "digest", "scan_junk": False}
    try:
        data = json.loads(config_path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {"mailboxes": []}
    except Exception:
        return {"mailboxes": []}


def resolve_secret_path(raw: str | None, base_dir: Path, mailbox_id: str) -> Path:
    if raw:
        p = Path(raw)
        return p if p.is_absolute() else (base_dir / p)
    return base_dir / f"{mailbox_id}_auth.dpapi"


def decrypt_dpapi(secret_file: Path) -> str | None:
    res = batch_decrypt_dpapi({"_single": secret_file})
    return res.get("_single")


def batch_decrypt_dpapi(items: dict[str, Path]) -> dict[str, str]:
    """Decrypt multiple Windows DPAPI files in a single PowerShell call."""
    out: dict[str, str] = {}
    if os.name != "nt" or not items:
        return out
    existing = {k: str(v) for k, v in items.items() if v.exists()}
    if not existing:
        return out
    # Pass paths via stdin JSON so special characters are always safe
    ps = (
        "$ErrorActionPreference = 'Stop';"
        "$map = [Console]::In.ReadToEnd() | ConvertFrom-Json;"
        "$res = @{};"
        "foreach ($prop in $map.PSObject.Properties) {"
        "  try {"
        "    $enc = (Get-Content -LiteralPath $prop.Value -Raw).Trim();"
        "    if (-not $enc) { continue };"
        "    $sec = ConvertTo-SecureString $enc;"
        "    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec);"
        "    try { $res[$prop.Name] = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }"
        "    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }"
        "  } catch {}"
        "};"
        "$res | ConvertTo-Json -Compress"
    )
    proc = subprocess.run(
        ["powershell", "-NoProfile", "-NonInteractive", "-Command", ps],
        input=json.dumps(existing),
        capture_output=True,
        text=True,
        timeout=15,
    )
    if proc.returncode != 0 or not proc.stdout.strip():
        return out
    try:
        parsed = json.loads(proc.stdout.strip())
        if isinstance(parsed, dict):
            for k, v in parsed.items():
                if isinstance(v, str) and v:
                    out[k] = v
    except Exception:
        pass
    return out


def resolve_secrets_for_mailboxes(mailboxes: list[dict[str, Any]], base_dir: Path) -> dict[str, str]:
    secrets: dict[str, str] = {}
    dpapi_queue: dict[str, Path] = {}
    for mb in mailboxes:
        mb_id = str(mb.get("id") or "").strip()
        if not mb_id:
            continue
        env_key = f"MAIL_WATCH_SECRET_{re.sub(r'[^A-Za-z0-9]', '_', mb_id).upper()}"
        env_val = os.environ.get(env_key)
        if env_val and env_val.strip():
            secrets[mb_id] = env_val.strip()
        else:
            dpapi_queue[mb_id] = resolve_secret_path(mb.get("secret_file"), base_dir, mb_id)
    if dpapi_queue:
        secrets.update(batch_decrypt_dpapi(dpapi_queue))
    return secrets


def resolve_secret(mailbox_id: str, secret_file: Path) -> str | None:
    env_key = f"MAIL_WATCH_SECRET_{re.sub(r'[^A-Za-z0-9]', '_', mailbox_id).upper()}"
    env_val = os.environ.get(env_key)
    if env_val:
        return env_val.strip()
    if os.name == "nt":
        return decrypt_dpapi(secret_file)
    return None


def decode_mime(val: str | None) -> str:
    if not val:
        return ""
    try:
        return str(make_header(decode_header(val))).strip()
    except Exception:
        return str(val).strip()


def extract_email_address(sender: str) -> str:
    m = re.search(r"<([^>\s]+@[^>\s]+)>", sender)
    if m:
        return m.group(1).strip().lower()
    m2 = re.search(r"[^\s\"'<>]+@[^\s\"'<>]+", sender)
    return m2.group(0).strip().lower() if m2 else ""


def strip_html(text: str) -> str:
    text = re.sub(r"(?is)<!--.*?-->", " ", text)
    text = re.sub(r"(?is)<(script|style).*?>.*?</\1>", " ", text)
    text = re.sub(r"(?s)<[^>]+>", " ", text)
    text = re.sub(r"<[^>]{0,200}$", " ", text)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def extract_body(msg: email.message.Message) -> str:
    plain_parts: list[str] = []
    html_parts: list[str] = []
    if msg.is_multipart():
        for part in msg.walk():
            ctype = part.get_content_type()
            disp = str(part.get("Content-Disposition") or "").lower()
            if "attachment" in disp:
                continue
            payload = part.get_payload(decode=True)
            if not payload:
                continue
            charset = part.get_content_charset() or "utf-8"
            try:
                decoded = payload.decode(charset, errors="replace")
            except LookupError:
                decoded = payload.decode("utf-8", errors="replace")
            if ctype == "text/plain":
                plain_parts.append(decoded)
            elif ctype == "text/html":
                html_parts.append(decoded)
    else:
        payload = msg.get_payload(decode=True)
        if payload:
            charset = msg.get_content_charset() or "utf-8"
            try:
                decoded = payload.decode(charset, errors="replace")
            except LookupError:
                decoded = payload.decode("utf-8", errors="replace")
            if msg.get_content_type() == "text/html":
                html_parts.append(decoded)
            else:
                plain_parts.append(decoded)
    raw = "\n".join(plain_parts) if plain_parts else "\n".join(html_parts)
    return strip_html(raw)


def classify(subject: str, sender: str, body: str) -> str:
    blob_subj = f"{subject} {sender}".lower()
    blob_all = f"{subject} {sender} {body[:1200]}".lower()
    for label, kws in CATEGORY_RULES:
        if any(k in blob_subj for k in kws):
            return label
    for label, kws in CATEGORY_RULES:
        if any(k in blob_all for k in kws):
            return label
    return "重要邮件"


def is_spam_or_ad(
    subject: str,
    sender: str,
    body: str,
    headers: dict[str, str] | None = None,
    ignored_senders: list[str] | None = None,
) -> bool:
    ig_list = DEFAULT_IGNORED_SENDERS if ignored_senders is None else ignored_senders
    s_low = sender.lower()
    if any(ig and ig.lower() in s_low for ig in ig_list):
        return True

    hdrs = {k.lower(): (v or "").strip() for k, v in (headers or {}).items()}
    if hdrs.get("x-spam-flag", "").upper().startswith("YES"):
        return True
    if hdrs.get("x-spam-status", "").lower().startswith("yes"):
        return True

    blob = f"{subject} {sender} {body[:1500]}".lower()
    # Always drop routine OTP/verification codes unless it's a genuine security alert
    if OTP_RE.search(blob) and not any(ak in blob for ak in ["异常登录", "安全警报", "suspicious", "unauthorized"]):
        return True

    has_safeguard = any(sk in blob for sk in IMPORTANT_SAFEGUARD_KEYWORDS)
    if has_safeguard:
        # Even safeguarded senders shouldn't pass explicit Black-Friday/coupon spam unless clearly recruiting/school
        if re.search(r"\b\d{1,2}%\s*off\b|black[\s\-]*friday|(?:deal|offer|sale)\s+ends|presale\s+access", blob, re.I):
            return not any(rk in blob for rk in ["面试", "笔试", "测评", "投递", "校招", "实习生", "interview", "assessment", "application received"])
        return False

    if PROMO_RE.search(blob):
        return True

    has_unsub = bool(hdrs.get("list-unsubscribe"))
    is_bulk_prec = hdrs.get("precedence", "").lower() in ("bulk", "list", "junk")
    addr = extract_email_address(sender)
    is_bulk_sender = bool(BULK_SENDER_RE.match(addr)) if addr else False
    has_bulk_copy = bool(BULK_COPY_RE.search(f"{subject} {body[:900]}"))

    if (has_unsub or is_bulk_prec) and (is_bulk_sender or has_bulk_copy):
        return True
    if has_unsub and hdrs.get("list-id"):
        return True
    return False


def is_relevant(
    subject: str,
    sender: str,
    body: str,
    ignored_senders: list[str] | None = None,
    recruit_keywords: list[str] | None = None,
    headers: dict[str, str] | None = None,
    mode: str = "digest",
) -> bool:
    if is_spam_or_ad(subject, sender, body, headers=headers, ignored_senders=ignored_senders):
        return False
    if mode == "recruit_only":
        kw_list = DEFAULT_RECRUIT_KEYWORDS if recruit_keywords is None else recruit_keywords
        blob = f"{subject} {sender} {body[:1500]}".lower()
        return any(kw and kw.lower() in blob for kw in kw_list)
    return True


def is_promotional(subject: str, sender: str, body: str) -> bool:
    """Backward-compatible helper alias."""
    return is_spam_or_ad(subject, sender, body)


def select_folders(conn: imaplib.IMAP4_SSL, hints: list[str], scan_junk: bool) -> list[str]:
    folders = ["INBOX"]
    if not scan_junk:
        return folders
    try:
        typ, data = conn.list()
        if typ == "OK" and data:
            for item in data:
                if not item:
                    continue
                line = item.decode("utf-8", errors="replace")
                m = re.search(r'"([^"]+)"\s*$', line)
                raw_name = m.group(1) if m else (line.split()[-1].strip('"') if line.split() else "")
                if not raw_name:
                    continue
                is_junk = ("\\junk" in line.lower()) or any(h in raw_name.lower() for h in hints)
                if is_junk and raw_name.upper() != "INBOX" and raw_name not in folders:
                    folders.append(raw_name)
    except Exception:
        pass
    return folders


def load_state(state_path: Path) -> dict[str, Any]:
    if not state_path.exists():
        return {"seen": {}}
    try:
        return json.loads(state_path.read_text(encoding="utf-8"))
    except Exception:
        return {"seen": {}}


def save_state(state_path: Path, state: dict[str, Any]) -> None:
    state_path.parent.mkdir(parents=True, exist_ok=True)
    for k, vals in list(state.get("seen", {}).items()):
        if isinstance(vals, list) and len(vals) > 2000:
            state["seen"][k] = vals[-2000:]
    tmp = state_path.with_suffix(".tmp")
    tmp.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp.replace(state_path)


def send_imap_id(conn: imaplib.IMAP4_SSL) -> None:
    try:
        imaplib.Commands["ID"] = ("AUTH", "NONAUTH", "SELECTED")
        args = '("name" "wechat-newsstand-mail" "contact" "local" "version" "1.2.0" "vendor" "local")'
        conn._simple_command("ID", args)
    except Exception:
        pass


def imap_connect(cfg: dict[str, Any], password: str) -> imaplib.IMAP4_SSL:
    ctx = ssl.create_default_context()
    port = int(cfg.get("port") or 993)
    conn = imaplib.IMAP4_SSL(cfg["host"], port, ssl_context=ctx, timeout=15)
    host_low = str(cfg.get("host", "")).lower()
    needs_id = bool(cfg.get("imap_id")) or ("163.com" in host_low) or ("126.com" in host_low)
    if needs_id:
        send_imap_id(conn)
    conn.login(cfg["user"], password)
    if needs_id:
        send_imap_id(conn)
    return conn


def parse_batch_headers(fdata: list[Any]) -> list[tuple[str, dt.datetime | None, bytes]]:
    out: list[tuple[str, dt.datetime | None, bytes]] = []
    for item in fdata or []:
        if isinstance(item, tuple) and len(item) >= 2 and isinstance(item[1], (bytes, bytearray)):
            meta_bytes = item[0] if isinstance(item[0], (bytes, bytearray)) else str(item[0]).encode("ascii", "ignore")
            meta = meta_bytes.decode("ascii", errors="ignore")
            m = re.search(r"\bUID\s+(\d+)\b", meta, re.IGNORECASE)
            if m:
                int_dt: dt.datetime | None = None
                im = re.search(r'INTERNALDATE\s+"([^"]+)"', meta, re.IGNORECASE)
                if im:
                    try:
                        norm_dt = re.sub(r"\s+", " ", im.group(1).strip())
                        int_dt = dt.datetime.strptime(norm_dt, "%d-%b-%Y %H:%M:%S %z")
                    except Exception:
                        int_dt = None
                out.append((m.group(1), int_dt, bytes(item[1])))
    return out


def parse_body_bytes(hdr_bytes: bytes, txt_bytes: bytes) -> str:
    if not txt_bytes:
        return ""
    raw_part = hdr_bytes + (b"\r\n" if hdr_bytes and not hdr_bytes.endswith(b"\r\n\r\n") else b"") + txt_bytes
    body = ""
    if b"content-transfer-encoding" in raw_part.lower() or b"multipart" in hdr_bytes.lower():
        try:
            full_msg = email.message_from_bytes(hdr_bytes + b"\r\n" + txt_bytes)
            body = extract_body(full_msg)
        except Exception:
            body = ""
    if not body:
        if b"quoted-printable" in raw_part.lower() or len(re.findall(rb"=[0-9A-F]{2}", txt_bytes[:512])) >= 3:
            try:
                txt_dec = quopri.decodestring(txt_bytes)
            except Exception:
                txt_dec = txt_bytes
        else:
            txt_dec = txt_bytes
        body_raw = txt_dec.decode("utf-8", errors="replace")
        if body_raw.count("\ufffd") > 10:
            try:
                body_raw = txt_dec.decode("gb18030", errors="replace")
            except Exception:
                pass
        body = strip_html(body_raw)
    return body


def fetch_bodies_batch(conn: imaplib.IMAP4_SSL, uids: list[str]) -> dict[str, bytes]:
    if not uids:
        return {}
    out: dict[str, bytes] = {}
    btyp, bdata = conn.uid("FETCH", ",".join(uids), "(BODY.PEEK[TEXT]<0.10240>)")
    if btyp != "OK" or not bdata:
        return out
    for uid, _int_dt, payload in parse_batch_headers(bdata):
        out[uid] = payload
    return out


def check_mailbox(
    cfg: dict[str, Any],
    secret: str | None,
    seen_map_snapshot: dict[str, list[str]],
    lookback_days: int,
    test_only: bool,
    ignored_senders: list[str],
    recruit_keywords: list[str],
    mode: str = "digest",
    scan_junk: bool = False,
) -> tuple[dict[str, Any], dict[str, list[str]]]:
    mb_id = str(cfg.get("id") or "").strip()
    label = str(cfg.get("label") or cfg.get("user") or mb_id).strip()
    user = str(cfg.get("user") or "").strip()
    display_label = f"{label} ({user})" if user and user not in label else label
    updated_buckets: dict[str, list[str]] = {}

    if not cfg.get("host") or not user:
        return {"mailbox": mb_id, "label": display_label, "status": "error", "error": "邮箱配置缺少 host 或 user", "hits": []}, updated_buckets
    if not secret:
        return {"mailbox": mb_id, "label": display_label, "status": "not_configured", "hits": []}, updated_buckets

    conn = None
    hits: list[dict[str, Any]] = []
    extra_hints = list(cfg.get("extra_folder_hints") or ["junk", "spam", "垃圾"])
    local_tz = dt.timezone(dt.timedelta(hours=8))
    hdr_fields = "FROM SUBJECT DATE CONTENT-TYPE LIST-UNSUBSCRIBE LIST-ID PRECEDENCE AUTO-SUBMITTED X-SPAM-FLAG X-SPAM-STATUS"

    try:
        conn = imap_connect(cfg, secret)
        folders = select_folders(conn, extra_hints, scan_junk=scan_junk)
        if test_only:
            return {"mailbox": mb_id, "label": display_label, "status": "ok", "folders": folders, "hits": []}, updated_buckets

        since_str = (dt.date.today() - dt.timedelta(days=lookback_days)).strftime("%d-%b-%Y")
        cutoff_dt = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=lookback_days + 1)
        hard_stop_dt = cutoff_dt - dt.timedelta(days=2)

        for folder in folders:
            try:
                typ, _ = conn.select(f'"{folder}"', readonly=True)
            except Exception:
                continue
            if typ != "OK":
                continue

            uidvalidity = ""
            try:
                uv_typ, uv_data = conn.response("UIDVALIDITY")
                if uv_typ == "UIDVALIDITY" and uv_data and uv_data[0]:
                    uidvalidity = uv_data[0].decode("ascii", errors="ignore")
            except Exception:
                pass

            bucket = f"{mb_id}::{folder}::{uidvalidity}::{mode}"
            seen_set = set(seen_map_snapshot.get(bucket, []))

            typ, data = conn.uid("SEARCH", None, f"(SINCE {since_str})")
            if typ != "OK" or not data or not data[0]:
                continue

            uids = data[0].decode("ascii", errors="ignore").split()
            unseen = [u for u in reversed(uids) if u not in seen_set]
            if not unseen:
                continue

            # Fetch headers in batches of 30 (1 SSL round-trip per batch!) and stop early once clearly older than cutoff
            batch_size = 30
            max_scan = 120
            scanned = 0
            stop_folder = False
            while scanned < min(len(unseen), max_scan) and not stop_folder:
                chunk = unseen[scanned : scanned + batch_size]
                scanned += len(chunk)
                uid_arg = ",".join(chunk)
                htyp, hdata = conn.uid("FETCH", uid_arg, f"(INTERNALDATE BODY.PEEK[HEADER.FIELDS ({hdr_fields})])")
                if htyp != "OK" or not hdata:
                    break
                parsed_headers = parse_batch_headers(hdata)
                if not parsed_headers:
                    break

                # Preserve newest-first order
                by_uid = {uid: (int_dt, hdr_bytes) for uid, int_dt, hdr_bytes in parsed_headers}
                old_in_chunk = 0
                recent_in_chunk = 0
                # Collect candidates that pass date & fast header-level spam/ad rejection
                candidates: list[tuple[str, bytes, str, str, str, dict[str, str]]] = []
                for uid in chunk:
                    entry = by_uid.get(uid)
                    if not entry:
                        continue
                    int_dt, hdr_bytes = entry
                    msg = email.message_from_bytes(hdr_bytes)
                    subject = decode_mime(msg.get("Subject"))
                    sender = decode_mime(msg.get("From"))
                    date_raw = msg.get("Date") or ""
                    headers_dict = {
                        "list-unsubscribe": msg.get("List-Unsubscribe") or "",
                        "list-id": msg.get("List-ID") or "",
                        "precedence": msg.get("Precedence") or "",
                        "auto-submitted": msg.get("Auto-Submitted") or "",
                        "x-spam-flag": msg.get("X-Spam-Flag") or "",
                        "x-spam-status": msg.get("X-Spam-Status") or "",
                    }
                    msg_dt = None
                    try:
                        if date_raw.strip():
                            msg_dt = parsedate_to_datetime(date_raw)
                            if msg_dt.tzinfo is None:
                                msg_dt = msg_dt.replace(tzinfo=local_tz)
                    except Exception:
                        msg_dt = None
                    if msg_dt is None and int_dt is not None:
                        msg_dt = int_dt
                    date_iso = msg_dt.astimezone(local_tz).strftime("%Y-%m-%d %H:%M") if msg_dt is not None else date_raw[:25]

                    seen_set.add(uid)
                    if msg_dt is not None:
                        utc_dt = msg_dt.astimezone(dt.timezone.utc)
                        if utc_dt < cutoff_dt:
                            old_in_chunk += 1
                            continue
                        if utc_dt >= hard_stop_dt:
                            recent_in_chunk += 1

                    # Fast header-level spam/ad rejection BEFORE fetching body!
                    if is_spam_or_ad(subject, sender, "", headers=headers_dict, ignored_senders=ignored_senders):
                        continue
                    candidates.append((uid, hdr_bytes, subject, sender, date_iso, headers_dict))

                # Batch-fetch bodies for all fresh candidates in 1 single SSL round-trip!
                body_map = fetch_bodies_batch(conn, [c[0] for c in candidates])
                for uid, hdr_bytes, subject, sender, date_iso, headers_dict in candidates:
                    body = parse_body_bytes(hdr_bytes, body_map.get(uid, b""))
                    if not is_relevant(
                        subject,
                        sender,
                        body,
                        ignored_senders=ignored_senders,
                        recruit_keywords=recruit_keywords,
                        headers=headers_dict,
                        mode=mode,
                    ):
                        continue

                    links = list(dict.fromkeys(MEETING_LINK_RE.findall(body)))[:3]
                    times = list(dict.fromkeys(TIME_HINT_RE.findall(f"{subject} {body[:1000]}")))[:5]
                    cat = classify(subject, sender, body)
                    hits.append(
                        {
                            "mailbox": mb_id,
                            "mailbox_label": display_label,
                            "folder": folder,
                            "uid": uid,
                            "uidvalidity": uidvalidity,
                            "date": date_iso,
                            "from": sender,
                            "subject": subject,
                            "category": cat,
                            "is_recruit": cat in RECRUIT_CATEGORIES,
                            "meeting_links": links,
                            "time_hints": times,
                            "snippet": body[:320],
                        }
                    )

                # Stop walking backward into ancient mailbox history (e.g. QQ Mail ignoring SINCE)
                if recent_in_chunk == 0 and old_in_chunk >= max(5, len(chunk) // 2):
                    stop_folder = True

            updated_buckets[bucket] = sorted(seen_set, key=lambda x: int(x) if x.isdigit() else 0)

        return {"mailbox": mb_id, "label": display_label, "status": "ok", "hits": hits}, updated_buckets
    except imaplib.IMAP4.error as exc:
        return {"mailbox": mb_id, "label": display_label, "status": "auth_error", "error": str(exc)[:200], "hits": []}, updated_buckets
    except Exception as exc:
        return {"mailbox": mb_id, "label": display_label, "status": "error", "error": str(exc)[:200], "hits": []}, updated_buckets
    finally:
        if conn is not None:
            try:
                conn.logout()
            except Exception:
                pass


def main() -> int:
    t_start = time.perf_counter()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="Fast read-only config-driven IMAP mail digest watcher.")
    parser.add_argument("--config", type=str, default=str(DEFAULT_CONFIG_PATH), help="Path to mailboxes.json.")
    parser.add_argument("--mailbox", type=str, default="", help="Optional single mailbox id to check/test.")
    parser.add_argument("--test", action="store_true", help="Verify login and list folders only.")
    parser.add_argument("--dry-run", action="store_true", help="Do not update seen UID state.")
    parser.add_argument("--days", type=int, default=None, help="Lookback window in days (overrides config).")
    parser.add_argument("--mode", type=str, default=None, choices=["digest", "recruit_only"], help="Filter mode.")
    parser.add_argument("--scan-junk", action="store_true", help="Also scan Junk/Spam folders.")
    parser.add_argument("--ignore", action="append", default=[], help="Extra ignored sender/domain (repeatable).")
    args = parser.parse_args()

    config_path = Path(args.config)
    base_dir = config_path.parent
    state_path = base_dir / "state.json"

    cfg = load_config(config_path)
    raw_mailboxes = [m for m in (cfg.get("mailboxes") or []) if isinstance(m, dict) and m.get("enabled", True)]
    if args.mailbox:
        raw_mailboxes = [m for m in raw_mailboxes if str(m.get("id")) == args.mailbox]

    ignored_senders = list(
        dict.fromkeys(
            [s.strip().lower() for s in DEFAULT_IGNORED_SENDERS]
            + [str(s).strip().lower() for s in (cfg.get("ignored_senders") or []) if str(s).strip()]
            + [str(s).strip().lower() for s in (args.ignore or []) if str(s).strip()]
        )
    )
    recruit_keywords = list(
        dict.fromkeys(
            [k.lower() for k in DEFAULT_RECRUIT_KEYWORDS]
            + [str(k).strip().lower() for k in (cfg.get("extra_keywords") or []) if str(k).strip()]
        )
    )
    lookback_days = int(args.days if args.days is not None else (cfg.get("default_lookback_days") or 7))
    mode = args.mode or str(cfg.get("mode") or "digest")
    if mode not in ("digest", "recruit_only"):
        mode = "digest"
    scan_junk = bool(args.scan_junk or cfg.get("scan_junk", False))

    if not raw_mailboxes:
        out = {
            "status": "needs_setup",
            "mode": mode,
            "elapsed_ms": int((time.perf_counter() - t_start) * 1000),
            "checked_at": dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d %H:%M"),
            "message": "尚未绑定邮箱，请在「海马体居委会 → 邮箱设置」中添加邮箱并填写授权码。",
            "mailboxes": [],
            "new_hits": [],
        }
        print(json.dumps(out, ensure_ascii=False, indent=2))
        return 1 if args.test else 0

    state = load_state(state_path)
    seen_map = state.setdefault("seen", {})
    secrets = resolve_secrets_for_mailboxes(raw_mailboxes, base_dir)

    results: list[dict[str, Any]] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, min(6, len(raw_mailboxes)))) as pool:
        futs = [
            pool.submit(
                check_mailbox,
                mb,
                secrets.get(str(mb.get("id") or "").strip()),
                seen_map,
                lookback_days,
                args.test,
                ignored_senders,
                recruit_keywords,
                mode,
                scan_junk,
            )
            for mb in raw_mailboxes
        ]
        for fut in futs:
            res, updated_buckets = fut.result()
            results.append(res)
            for bk, vals in updated_buckets.items():
                seen_map[bk] = vals

    configured = [r for r in results if r["status"] != "not_configured"]
    all_hits = [h for r in results for h in r.get("hits", [])]
    all_hits.sort(key=lambda x: x.get("date", ""), reverse=True)
    elapsed_ms = int((time.perf_counter() - t_start) * 1000)

    if not configured:
        out = {
            "status": "needs_setup",
            "mode": mode,
            "elapsed_ms": elapsed_ms,
            "checked_at": dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d %H:%M"),
            "message": "已添加邮箱但尚未配置加密授权码，请在「邮箱设置」中补充授权码。",
            "mailboxes": [{k: v for k, v in r.items() if k != "hits"} | {"hit_count": 0} for r in results],
            "new_hits": [],
        }
        print(json.dumps(out, ensure_ascii=False, indent=2))
        return 1 if args.test else 0

    has_error = any(r["status"] not in ("ok", "not_configured") for r in results)
    if not args.test and not args.dry_run:
        save_state(state_path, state)

    out = {
        "status": "partial_or_error" if has_error else "ok",
        "mode": mode,
        "elapsed_ms": elapsed_ms,
        "checked_at": dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d %H:%M"),
        "mailboxes": [{k: v for k, v in r.items() if k != "hits"} | {"hit_count": len(r.get("hits", []))} for r in results],
        "new_hits": all_hits,
    }
    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 1 if (args.test and has_error) else 0


if __name__ == "__main__":
    raise SystemExit(main())
