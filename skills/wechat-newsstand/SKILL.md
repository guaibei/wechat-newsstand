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

### 4. Open or Update the Sidebar Board

Call `open_newsstand` when helpful, and deliver a 1-minute plain-text recap in chat.

## Windows Automation & Permission Notes

- Always invoke an explicit Python executable (e.g. `D:\Anaconda\python.exe` or
  `%USERPROFILE%\.wechat-report\wechat-decrypt\.venv\Scripts\python.exe`) instead of bare
  `python` in scheduled tasks to avoid hitting the Windows Store stub.
- Never run initial `wechat_summary.py refresh` from an elevated Administrator terminal:
  Windows high-integrity ACLs on `wechat-decrypt\decrypted` can block normal-privilege
  background tasks (`Access is denied`), causing `refresh` to hang on temporary files and
  `get_private_chats` to return `permission_denied`. Rename or remove the locked
  `decrypted` folder and re-run `refresh --json` in a normal terminal to recover.
