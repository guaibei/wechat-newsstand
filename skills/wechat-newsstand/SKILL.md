---
name: wechat-newsstand
description: >-
  Generate ultra-concise 5-minute WeChat daily/weekly reports, filter out resolved items
  and idle chatter, scan 1-on-1 private chats for explicit appointments/deadlines, and
  sync everything into the persistent WeChat Newsstand sidebar board.
---

# WeChat Newsstand Workflow (5-Minute Minimalist Standard)

Use this skill when the user asks to generate a WeChat daily/weekly briefing, sync their
WeChat schedules/deadlines, or scan 1-on-1 private chats for agreed dates and commitments.

## Core Editorial Rules (5-Minute Read Target)

1. **Zero Resolved Noise**: Never include tasks, favors, questions, or mentions that the
   user has already replied to, resolved, or completed.
2. **Zero Idle Fluff**: Skip water-cooler chat, casual gaming banter, ad broadcasts, mood
   labels, and verbose verbatim chat transcripts.
3. **High-Signal Compression**:
   - `one_liner`: One crisp sentence summarizing the whole period.
   - `for_me`: Only genuinely pending items requiring the user's action.
   - `topics`: 1–4 genuinely valuable updates (project progress, official notices, key
     decisions), 1–2 plain-language sentences each, at most 2–3 non-repeating bullet points.
   - `insights`: Leave empty `[]` unless there is an unmistakable cross-day insight.
4. **Exact Dates**: Convert relative expressions ("tomorrow", "next Tuesday", "Friday
   noon") into explicit `YYYY-MM-DD (weekday) HH:MM` timestamps based on the report date.
5. **Strict Secret Redaction**: Never copy raw passwords, AppSecrets, API tokens, or
   remote-desktop verification codes from chats into `semantic.json` or schedule notes.
6. **Same-Group Evidence Integrity**: Keep every `evidence` message ID on a topic/item
   aligned with its declared `chat_id` so `validate` passes cleanly.

## Step-by-Step Pipeline

### 1. Refresh & Prepare Group Report (via `wechat-summary`)

If `wechat-summary` is installed locally (default `~/.wechat-report/skill/wechat_summary.py`):
1. Run `refresh --json` to update the local read-only SQLite mirror (never touch the live
   WeChat process or re-extract keys without explicit user approval).
2. Run `prepare --group-set <group_set> --period daily|weekly --json`.
3. Read `material.md`, write a minimalist `semantic.json` following the rules above, run
   `validate --run <run_dir> --json` until clean, then `render --run <run_dir> --json`.

### 2. Sync Group Reports & Schedules into Newsstand

Call `sync_reports_and_schedules` on the `wechat-newsstand` MCP server (`hub`).
It automatically parses every new `report.json` under `~/Documents/wechat-summary/` (or
`WECHAT_SUMMARY_ROOT`), deduplicates schedules, persists them in SQLite, and updates
`~/.wechat-report/schedules.md`.

### 3. Scan 1-on-1 Private Chats for Appointments & Deadlines

Call `get_private_chats` with `since` and `until` (e.g., yesterday's date to today's date
for daily, or the past 7 days for weekly):
- **Strictly extract only**: explicit agreed dates, meetups, meetings, travel plans, and
  clear uncompleted commitments/deadlines.
- **Strictly ignore**: casual personal chat, already-completed favors, past events, and
  promotional messages. Never include private chat transcripts in group report summaries.
- For each genuine pending commitment, call `manage_schedule(action="list")` first to
  deduplicate, then `manage_schedule(action="add", ...)` with
  `source_group="私聊 · <Contact Name>"` (which automatically renders a soft-lavender
  `私聊` badge in the sidebar UI).
- If an existing pending schedule clearly received a reply or was resolved in recent
  private chats, mark it complete via `manage_schedule(action="toggle", id=...)` (and
  optionally add the next follow-up step).

### 4. Check Bound Mailboxes & Merge Non-Spam Mail into Daily Briefing

Call `check_mail_watch` to run a fast parallel read-only IMAP check across locally bound
mailboxes (configured via the in-app **邮箱设置** modal; credentials stay in local Windows
DPAPI or `MAIL_WATCH_SECRET_<ID>` env vars and never pass through the model):
- Default **`digest` mode**: does **not** restrict to internship companies — filters out
  spam (`X-Spam`), promotional ads/coupons/presales/webinars, bulk newsletters
  (`List-Unsubscribe`), routine OTP/verification codes, and user-ignored senders (e.g.
  `openrouter.ai`), keeping real emails (school/research, meetings/travel, bills,
  recruiting, and personal messages) and merging them directly into **`今日简报`**.
- Actionable categories (`面试`, `笔试测评`, `录用Offer`, and `进度通知`/`日程行程`/`校务科研`
  with explicit times or links) auto-promote into the schedule board with a teal `邮件`
  badge.
- Optional **`recruit_only` mode** and **`scan_junk`** toggle live in **邮箱设置**.
- Use `manage_mail_hub` to list pending hits, mark items handled/ignored, promote a hit
  to the schedule board, or permanently ignore noisy senders/domains.

### 5. Open or Update the Sidebar Board

Call `open_newsstand` when helpful, and deliver a 1-minute plain-text recap in chat.

## Built-In Self-Healing Scheduler & Missed-Run Catch-Up

Single-shot cron triggers (e.g. `0 0 * * *`) are silently skipped if the desktop client
was closed at midnight. Always use the built-in self-healing scheduler
`scripts/report_scheduler.py` (see `examples/automations/daily-automation.example.json`
and `weekly-automation.example.json`) as the **single default automation**:

- Runs on a lightweight 5-minute (`daily`) / 15-minute (`weekly`) tick with **zero LLM
  cost** whenever the target period's `report.json` + `report.md` already exist.
- Fires right on schedule at `--after HH:MM` (default `00:00` daily / Monday `00:05`
  weekly) when open, and automatically catches up within minutes on the next launch if the
  scheduled time was missed.
- Always passes explicit `--date YYYY-MM-DD` and exact `since`/`until` private-chat
  windows so late catch-ups (even after 18:00) still generate the exact previous full
  day/week.
- Supports `--reuse-conversation` (with automatic fallback to `new-conversation`),
  in-flight directory detection, 20-minute cooldown, and max 2 attempts per period to
  avoid infinite retries on `key_stale`.
- In addition, `open_newsstand` and the sidebar UI automatically detect missing previous-day
  reports (`freshness.missingDailyDate`) across AGY, DSH, and Codex and surface a one-click
  catch-up banner.

## Windows Automation & Permission Notes

- Always invoke an explicit Python executable (e.g. `D:\Anaconda\python.exe` or
  `%USERPROFILE%\.wechat-report\wechat-decrypt\.venv\Scripts\python.exe`) instead of bare
  `python` in scheduled tasks to avoid hitting the Windows Store stub.
- Never run initial `wechat_summary.py refresh` from an elevated Administrator terminal:
  Windows high-integrity ACLs on `wechat-decrypt\decrypted` can block normal-privilege
  background tasks (`Access is denied`), causing `refresh` to hang on temporary files and
  `get_private_chats` to return `permission_denied`. Rename or remove the locked
  `decrypted` folder and re-run `refresh --json` in a normal terminal to recover.
