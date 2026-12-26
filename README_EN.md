<div align="center">
  <img src="./assets/logo.svg" width="84" height="84" alt="海马体居委会 · WeChat Newsstand Logo" />
  <h1>WeChat Newsstand · 海马体居委会</h1>
  <p>
    <strong>An opinionated unified AI hub &amp; persistent sidebar built on top of <a href="https://github.com/Andrew-liu/wechat-summary">Andrew-liu/wechat-summary</a> — natively adapted for AGY, DSH &amp; CDX.</strong>
  </p>
  <p>
    Fold 999+ noisy WeChat group messages, 1-on-1 plans, and multi-mailbox emails into a calm, 5-minute handwritten morning brief &amp; 3-source deadline board · Zero-Chat Persistent Sidebar (AGY / DSH / CDX) · Ad-Filtered Mail Digest · Zero-Terminal DPAPI Binding · One-Click <code>.ics</code> Export · Local Read-Only
  </p>
  <p>
    <a href="https://guaibei.github.io/wechat-newsstand/"><strong>✨ Live Interactive Demo</strong></a>
    &nbsp;·&nbsp;
    <a href="./README.md">中文文档</a>
    &nbsp;·&nbsp;
    <a href="#quick-install">Quick Install (AGY / DSH / CDX)</a>
    &nbsp;·&nbsp;
    <a href="#user-guide-step-by-step">User Guide</a>
    &nbsp;·&nbsp;
    <a href="#faq">FAQ</a>
    &nbsp;·&nbsp;
    <a href="#privacy--compliance">Privacy &amp; Compliance</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Hosts-AGY_%7C_DSH_%7C_CDX-2E7D70?style=flat-square" alt="AGY | DSH | CDX" />
    <img src="https://img.shields.io/badge/MCP_App-SEP--1865-4E86B5?style=flat-square" alt="MCP App" />
    <img src="https://img.shields.io/badge/Node-%3E%3D22.5-4C9A6E?style=flat-square" alt="Node >=22.5" />
    <img src="https://img.shields.io/badge/License-MIT-C97A84?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/Local_Only-Read--Only-805896?style=flat-square" alt="Local Read-Only" />
  </p>
</div>

<br />

<p align="center">
  <a href="https://guaibei.github.io/wechat-newsstand/">
    <img src="./docs/assets/preview-daily.png" alt="海马体居委会 (WeChat Newsstand) Daily Brief, Mail Highlights &amp; 3-Source Schedule Board Preview" width="100%" />
  </a>
</p>

> 💡 **Try before installing**: Open the **[Live Interactive Demo](https://guaibei.github.io/wechat-newsstand/)** directly in your browser to explore the 5-minute daily &amp; weekly brief, the ad-filtered **Mail Hub**, interactive **Mailbox Settings** &amp; **Onboarding Guide**, 3-source schedule board, and sample `.ics` export—zero setup required.

---

> 🤝 **Upstream Credit & Scope**: This project is a **refinement and companion unified AI hub** built on top of **[`Andrew-liu/wechat-summary`](https://github.com/Andrew-liu/wechat-summary)** (local read-only group report generation and `report.json`) and optionally **[`WeinanHu/wechat-decrypt`](https://github.com/WeinanHu/wechat-decrypt)** (local read-only SQLite mirror ecosystem), with handwritten visual aesthetics inspired by Lauren Tan ([`@poteto`](https://github.com/poteto)). All core WeChat digest extraction stays with upstream; this plugin focuses strictly on **in-client sidebar UX, 5-minute signal compression, fast read-only mail digesting, and a unified group + 1-on-1 + email schedule workflow**.

## What This Refinement Improves Over Upstream

| Area | Standard Static Digest Output | 海马体居委会 / WeChat Newsstand (v1.4) |
| --- | --- | --- |
| **Zero-Chat Sidebar (AGY / DSH / CDX)** | External browser HTML or chat-only tool output | **Native persistent sidebar &amp; side-panel slots in Antigravity (AGY), DeepSeek Harness (DSH), and Codex Desktop (CDX)** — open anytime without sending a chat message, with built-in interactive `指引` |
| **Visual Language** | Standard newspaper or dark-host styles | **Zero-black calm handwritten UI** (`#F8F9FB` warm canvas, custom hand-drawn hippocampus cloud &amp; envelope SVG logo, Morandi palette, bundled `Shantell Sans` + `Xiaolai`/`LXGW WenKai`) |
| **Information Density** | Full transcript drawers, sender leaderboards, already-handled items | **Strict 5-minute read**: strips verbatim evidence/stats bloat, **auto-filters already-replied/resolved items**, and merges only real non-spam emails into `今日简报` |
| **Mail Hub &amp; Zero-Terminal Binding** | None (emails live in separate noisy inboxes) | **Fast parallel read-only IMAP Mail Hub**: filters spam, promos/game sales, newsletters &amp; OTPs (`digest` or `recruit_only` mode), one-click sender blocklist, and GUI mailbox binding with **Windows DPAPI** local encryption (never touches AI chat or Git) |
| **3-Source Schedule &amp; DDL Board** | Group chat summaries only | **Unified SQLite Schedule Board**: merges **group** (blue) + **1-on-1 private chat** (lavender `私聊`) + **email** (mint-teal `邮件` interviews/tests/offers/events) deadlines with countdown alerts, `schedules.md` sync &amp; `.ics` export |
| **Self-Healing Catch-Up** | Single-shot midnight cron drops days if closed | **Built-in Anti-Miss Scheduler &amp; Sidebar Detection**: unified `scripts/report_scheduler.py` runs on time at `00:00` and auto-catches up within 5 min on next launch if missed (zero LLM cost once generated), plus built-in missing-report banner across AGY / DSH / CDX |

---

## Mail Hub & Weekly Digest Views

Switch between **`今日简报`** (which merges high-signal email highlights right below your action items) and the dedicated **`邮件`** hub to filter by category, promote hits to schedules, or permanently block noisy senders:

<p align="center">
  <img src="./docs/assets/preview-mail.png" alt="海马体居委会 Mail Hub Preview" width="100%" />
</p>

<p align="center">
  <img src="./docs/assets/preview-weekly.png" alt="海马体居委会 Weekly View Preview" width="100%" />
</p>

---

## Quick Install

> [!IMPORTANT]
> **Pre-Setup Checklist (Complete First — Otherwise the Sidebar Opens Empty or Misses Private Plans)**
>
> This plugin is strictly a **read-only UI, mail-digest & schedule-board layer** (zero WeChat decryption/protocol code). You can **start with just the Mail Hub in 1 minute** (no WeChat setup required), or complete all steps below for the full 3-source automated hub:
> - [ ] **1. Runtime**: Install **Node.js >= 22.5** (`node -v` to verify) + **Antigravity** desktop (or another host supporting MCP Apps `SEP-1865`)
> - [ ] **2. Bind mailboxes in 1 minute (recommended first step, no terminal)**: Open the panel → click **`指引`** or **`邮箱设置`** → pick your provider preset and paste an IMAP authorization/app password (encrypted locally via Windows DPAPI, or `MAIL_WATCH_SECRET_<ID>` on macOS/Linux)
> - [ ] **3. Upstream read-only WeChat digest setup (required for live group reports)**: Follow [`Andrew-liu/wechat-summary`](https://github.com/Andrew-liu/wechat-summary) to set up your local read-only environment (Python deps + your **list of watched group chats**; you may need to restart/re-login PC WeChat once only during initial setup, major WeChat upgrades, or account switches)
> - [ ] **4. First `report.json` generated**: Confirm at least one `report.json` exists under `~/Documents/wechat-summary/` (or your custom `WECHAT_SUMMARY_ROOT`)
> - [ ] **5. 1-on-1 appointment detection (optional)**: Configure `WECHAT_DECRYPT_DIR` (default `~/.wechat-report/wechat-decrypt`) and Python so private-chat meetups/PRs/deadlines are detected and merged onto the right board
> - [ ] **6. Scheduled auto-runs & instant refresh**: Configure daily/weekly schedules via [`examples/automations/`](./examples/automations/) or `/schedule`. **Every time you open the panel, it automatically syncs** newly generated `report.json` files locally; click **`查邮件`** for instant parallel IMAP checks or **`出日报` / `出周报`** for an immediate WeChat refresh!
>
> *Just want to try the UI first? Open the **[Live Interactive Demo](https://guaibei.github.io/wechat-newsstand/)**—zero pre-setup needed.*

### Prerequisites
- **Desktop OS** (Windows / macOS / Linux; no mobile app currently)
- **Node.js >= 22.5** (uses built-in `node:sqlite`)
- **Supported Desktop Hosts (all support zero-chat persistent sidebars)**:
  - **Antigravity (AGY)**: Left sidebar + right `aux_pane` (`com.google.antigravity/ui`)
  - **DeepSeek Harness (DSH)**: Left global panel (`sidebar.panellist`) + right dockable tab (`sidebarRightTabs`) via native Cordis plugin (`0.2.2-rc.1+` & `0.3.x`)
  - **OpenAI Codex Desktop (CDX)**: Left sidebar pin (`More` / `Customize sidebar`) + right thread side-panel `+` tab (`_meta["openai/ui"]`)
- *(Optional)* Local read-only report generator such as [`Andrew-liu/wechat-summary`](https://github.com/Andrew-liu/wechat-summary)

### One-Command Install (AGY / DSH / CDX)

```bash
git clone https://github.com/guaibei/wechat-newsstand.git
cd wechat-newsstand
```

- **Antigravity (AGY)**: `.\scripts\install.ps1` (Win) or `bash ./scripts/install.sh` (macOS/Linux) → enable `wechat-newsstand` in **Plugins**.
- **DeepSeek Harness (DSH)**: `.\scripts\install-dsh.ps1` (Win) or `bash ./scripts/install-dsh.sh` (macOS/Linux) — or add the local folder path in DSH **Plugins → Add plugin**.
- **OpenAI Codex Desktop (CDX)**: `.\scripts\install-codex.ps1` (Win) or `bash ./scripts/install-codex.sh` (macOS/Linux) — or `codex plugin marketplace add guaibei/wechat-newsstand --ref main && codex plugin add wechat-newsstand@wechat-newsstand-marketplace` → Pin **海马体居委会** under left sidebar **More / Customize sidebar** or open from any thread's side-panel **`+`** menu.

### Build from Source

```bash
npm install
npm run build        # Rebuilds dist/app.html + docs/index.html + dist/server.mjs + lib/index.js + lib/client.js
```

---

## Configuration (Environment Variables)

| Variable | Default | Purpose |
| --- | --- | --- |
| `WECHAT_SUMMARY_ROOT` | `~/Documents/wechat-summary` | Root folder containing `report.json` digests |
| `WECHAT_NEWSSTAND_SCHEDULES_MD` | `~/.wechat-report/schedules.md` | Synced Markdown schedule ledger path |
| `WECHAT_NEWSSTAND_OWNER` | `我` | Default owner label for personal action items |
| `WECHAT_DECRYPT_DIR` | `~/.wechat-report/wechat-decrypt` | Optional path to user's local read-only SQLite mirror |
| `WECHAT_DECRYPT_PYTHON` | Auto-detected `.venv` / system Python | Optional Python binary for `read_private_chats.py` |
| `WECHAT_NEWSSTAND_MAIL_CONFIG` | `~/.intern-mail-watch/mailboxes.json` | Optional local mailbox & filter config (never committed to Git) |
| `WECHAT_NEWSSTAND_PYTHON` | Auto-detected real Python (skips WindowsApps stub) | Optional Python binary for `check_mail.py` |

### Default Settings & 3-Minute Mail Hub Setup

Click **`指引`** in the top bar anytime to open the interactive in-app setup tutorial and live readiness checklist (also shown automatically on first run).

| Setting | Default | Notes |
| --- | --- | --- |
| `mode` | `"digest"` | Filters spam (`X-Spam`), EN/ZH/JP promos/coupons/presales/webinars/recaps, bulk newsletters (`List-Unsubscribe`), and OTP codes; merges real emails into **`今日简报`** (optional `"recruit_only"` toggle in settings) |
| `auto_poll_minutes` | `30` | Background parallel read-only IMAP polling while the app runs (`0` / `15` / `30` / `60` / `120`) |
| `default_lookback_days` | `7` | Client-side date cutoff prevents slow back-scans on servers like QQ Mail that ignore IMAP `SINCE` |
| `scan_junk` | `false` | Skips Junk/Spam folders by default for speed and fewer ads |
| `ledger_md_path` | `""` | Optional local job-application Markdown ledger (recruitment categories only) |

To bind a mailbox without touching a terminal: open **`邮箱设置` → `+ 绑定新邮箱`** → choose a preset (**QQ**, **NetEase Enterprise/Edu**, **163/126**, **Gmail**, **Outlook**, or **Custom IMAP**) → paste your **IMAP authorization / app password** (not web login password) → click **`保存并测试连接`**. On Windows, secrets pass directly over `stdin` into **Windows DPAPI** (bypassing the AI model, CLI args, and Git). On macOS/Linux, set `MAIL_WATCH_SECRET_<UPPER_ID>`. See [`examples/mailboxes.example.json`](./examples/mailboxes.example.json).

---

## User Guide (Step-by-Step)

### 1. Understand the Two Layers

| Component | Role | Required? | Notes |
| --- | --- | :---: | --- |
| **WeChat Newsstand** (this repo) | Persistent Antigravity MCP App UI + SQLite schedule board + minimalist digest workflow (`SKILL.md`) | **Yes** | Strictly read-only UI layer; ships zero WeChat decryption or protocol code |
| **`Andrew-liu/wechat-summary`** (upstream) | Generates local `report.json` digests into `~/Documents/wechat-summary/` | **Yes (for live group digests)** | Use the live browser demo if you only want to preview the UI |
| **Local read-only SQLite mirror** (`WECHAT_DECRYPT_DIR`) | Enables optional 1-on-1 private chat commitment scanning via `read_private_chats.py` | **Optional** | Group digests, manual schedules, and `.ics` export work without it |

### 2. Install & Enable (and When to Restart)

Run `.\scripts\install.ps1` (Windows) or `bash ./scripts/install.sh` (macOS / Linux) to copy the plugin into `~/.gemini/config/plugins/wechat-newsstand`, then open Antigravity → **Plugins** → enable **`wechat-newsstand`**.

- **Do I need to restart WeChat?** **No** for daily use—leave WeChat minimized to the system tray. Only upstream `wechat-summary` / `wechat-decrypt` initial setup (or major WeChat client upgrades / account switches) may require restarting or re-logging into PC WeChat once per upstream docs.
- **Do I need to restart Antigravity?** If **「海马体居委会」** does not appear immediately in the left sidebar or side-pane `+` menu after enabling the plugin, **reload or restart Antigravity once**.

### 3. Connect Your First Report

1. Generate at least one `report.json` via upstream `wechat-summary` under `~/Documents/wechat-summary/` (max nesting depth: 5; override with `WECHAT_SUMMARY_ROOT`).
   - *Note*: `examples/demo-data.json` is the bundled format for the static browser demo, not a bare `report.json` file.
2. In Antigravity chat, click one of the built-in `suggestedPrompts` or ask the agent to run **`sync_reports_and_schedules`**.

### 4. Daily Controls & Instant Refresh on Open

- **Auto-sync on open (zero LLM tokens)**: Every time you open the panel (or click **`刷新`**), it automatically scans `WECHAT_SUMMARY_ROOT` for new/updated `report.json` files, deduplicates deadlines into SQLite, and syncs `~/.wechat-report/schedules.md`.
- **Top-bar actions**: **`指引`** (setup guide & checklist), **`邮箱设置`** (GUI mailbox binding, mode, poll interval & blocklist), **`查邮件`** (fast parallel read-only IMAP check), **`出日报` / `出周报`** (refresh mirror, generate fresh 5-min digest, re-scan 1-on-1 plans), and **`字号`** toggle.
- **Left pane (`历期速览`)**: Filter by `全部 / 日报 / 周报` and switch issues without reloading.
- **Center pane (`今日简报` / `邮件`)**: Briefings now include a compact **`邮件要点（已过滤垃圾与广告）`** section merged right into the daily view; switch to **`邮件`** to filter by status/category, promote items to schedules, or permanently block noisy senders.
- **Right pane (`日程 & 约定`)**: Color-coded pills for **group chats** (blue), **1-on-1 private chats** (lavender), and **emails** (mint-teal), with countdown highlights, checkboxes, `+ 新增` / edit / delete synced to `newsstand.db` + `~/.wechat-report/schedules.md`, and **`导出日历`** (`wechat_schedules.ics`).

### 5. Self-Healing Automated Daily & Weekly Runs (Auto Catch-Up by Default)

Standard single-shot crons (`0 0 * * *`) silently skip the day whenever the desktop host was closed at midnight. Starting in **v1.4**, [`scripts/report_scheduler.py`](./scripts/report_scheduler.py) is built directly into the plugin and powers both default templates under [`examples/automations/`](./examples/automations/) as a **single unified automation**:
- [`daily-automation.example.json`](./examples/automations/daily-automation.example.json) — `*/5 * * * *` with `--period daily --after 00:00`
- [`weekly-automation.example.json`](./examples/automations/weekly-automation.example.json) — `*/15 * * * *` with `--period weekly --weekday mon --after 00:05`

How it works out of the box:
- **On-time + automatic catch-up on next open**: Runs at `00:00` when the app is open; if missed while closed, automatically detects the missing previous-day report within 5 minutes of the next launch and backfills the exact `--date YYYY-MM-DD` + private-chat window.
- **Zero wasted tokens**: Exits `0` in milliseconds once `report.json` + `report.md` exist for the target period, with 15-minute in-flight protection, 20-minute cooldown, and max 2 attempts per period.
- **Cross-host sidebar awareness**: Even without cron, opening the sidebar on AGY / DSH / CDX automatically detects a missing previous-day digest and offers a one-click catch-up banner.
- **Enable & Windows note**: After customizing placeholders and importing, enable the automation in **Automations**; on Windows always specify an explicit Python path (e.g. `D:\Anaconda\python.exe` or `.venv\Scripts\python.exe`).

### 6. Using with Other MCP Apps Hosts

```json
{
  "mcpServers": {
    "wechat-newsstand": {
      "command": "node",
      "args": [
        "/abs/path/to/wechat-newsstand/src/server.mjs",
        "--data-dir=/abs/path/to/wechat-newsstand-data"
      ],
      "env": {
        "WECHAT_SUMMARY_ROOT": "/abs/path/to/Documents/wechat-summary",
        "WECHAT_NEWSSTAND_SCHEDULES_MD": "/abs/path/to/.wechat-report/schedules.md",
        "WECHAT_DECRYPT_DIR": "/abs/path/to/.wechat-report/wechat-decrypt"
      }
    }
  }
}
```

### 7. Update & Uninstall

- **Update**: `git pull` and re-run `install.ps1` / `install.sh` (preserves `newsstand.db` and `schedules.md`).
- **Uninstall**: Disable/remove **`wechat-newsstand`** in Antigravity Plugins and delete `~/.gemini/config/plugins/wechat-newsstand`.

---

## FAQ

- **Q: Do I need to restart WeChat?**
  No during normal operation—WeChat can stay minimized to the tray with notifications off and no phone connected. You may only need to restart/re-login PC WeChat during upstream `wechat-summary` / `wechat-decrypt` initial setup or after a WeChat client upgrade/account switch.
- **Q: The sidebar entry is missing after installation.**
  Confirm `wechat-newsstand` is enabled in **Plugins**, then reload or restart Antigravity once. Also verify `plugin.json`, `mcp_config.json`, and `dist/app.html` exist in `~/.gemini/config/plugins/wechat-newsstand`.
- **Q: The panel stays stuck on loading or shows a blank screen.**
  Verify `dist/app.html` exists (run `npm install && npm run build:ui` if missing) and `node -v` is `>= 22.5.0`. After UI rebuilds, switching away and reopening the panel loads the new bundle without restarting Antigravity.
- **Q: Error `Cannot find module 'node:sqlite'`.**
  Upgrade to **Node.js >= 22.5.0**. If you use `nvm` / `fnm` / `volta`, make sure the default `node` visible to Antigravity GUI is `>= 22.5.0`.
- **Q: The board opens empty (`0` reports).**
  Check that valid `report.json` files exist within 5 directory levels under `WECHAT_SUMMARY_ROOT` (default `~/Documents/wechat-summary`), then invoke `sync_reports_and_schedules`.
- **Q: Why aren't 1-on-1 private chat plans showing up?**
  Private-chat extraction is optional and requires `WECHAT_DECRYPT_DIR` (with `contacts`/`db`/`message`/`query` modules), Python (auto-detects `.venv`, or set `WECHAT_DECRYPT_PYTHON`), and running `get_private_chats`. Casual chatter and resolved/past events are filtered out automatically.
- **Q: Already-resolved items still appear.**
  Reports created under [`skills/wechat-newsstand/SKILL.md`](./skills/wechat-newsstand/SKILL.md) filter resolved items automatically. For older reports or edge cases, check them off or delete them in the right pane (`schedules.md` updates immediately).
- **Q: Fonts look different offline.**
  `Shantell Sans` is bundled inline; `Xiaolai` / `LXGW WenKai` load from `cdn.jsdelivr.net` and gracefully fall back to system fonts when offline.
- **Q: Where is my data stored? Will updating wipe it?**
  `newsstand.db` (WAL mode) and `wechat_schedules.ics` live under `--data-dir` (`${PLUGIN_DATA}` in Antigravity), and the Markdown ledger defaults to `~/.wechat-report/schedules.md`. Re-running the installer does not erase your data.
- **Q: Scheduled auto-updates didn't fire, or `refresh` hangs / `get_private_chats` returns `permission_denied` on Windows.**
  Check three common causes:
  1. **Automation disabled or legacy single-shot cron**: Verify the automation is enabled in Antigravity **Automations**, and upgrade to the v1.4 default [`scripts/report_scheduler.py`](./scripts/report_scheduler.py) template so missed midnight ticks automatically catch up within 5 minutes of next launch.
  2. **Bare `python` on Windows**: Use an explicit Python executable path (e.g. `D:\Anaconda\python.exe` or `.venv\Scripts\python.exe`) in your scheduled prompt and command grants.
  3. **Elevated Admin ACL lock on `decrypted/`**: Running `wechat_summary.py refresh` once from an elevated Administrator shell leaves high-integrity ACLs on `~/.wechat-report/wechat-decrypt/decrypted`, causing `Access is denied` hangs during normal background refreshes and `permission_denied` in `get_private_chats`. Rename or remove the locked `decrypted` folder and re-run `wechat_summary.py refresh --json` from a normal non-elevated terminal.
- **Q: Does it risk account bans or support WeCom (企业微信)?**
  This repository never injects into WeChat, never automates UI clicks, and uses no unofficial protocol. It currently targets personal WeChat local read-only workflows only (no WeCom support).

---

## MCP Tools

| Tool | Audience | Purpose |
| --- | --- | --- |
| `open_newsstand` | Sidebar / Model | Open the persistent left-sidebar / side-pane interactive board |
| `sync_reports_and_schedules` | Model | Scan new `report.json` digests and deduplicate deadlines into SQLite + `schedules.md` |
| `manage_schedule` | Model | Query, add, update, toggle, or delete schedules & deadlines |
| `get_private_chats` | Model | Read-only 1-on-1 private chat scan inside a date window (excludes groups/official accounts) |
| `check_mail_watch` | Model | Fast parallel read-only IMAP check across bound mailboxes (never marks read, sends, or deletes; never exposes auth codes) |
| `manage_mail_hub` | Model | Query/handle/ignore mail hits, promote hits to schedules, and manage permanent sender/domain blocklists |
| `ui_*` | App internal | In-panel issue switching, toggles, CRUD edits, mail triage, zero-terminal DPAPI mailbox binding, and `.ics` export |

---

## Privacy & Compliance

This repository is strictly a **local read-only reader, mail-digest watcher, schedule ledger, and MCP App UI**. It does **not** interact with any WeChat protocol, does **not** inject into or automate the WeChat client, and ships **zero** key-extraction or decryption tools. IMAP mail checks are strictly read-only (`BODY.PEEK[]` / `readonly=True`)—never marking read, sending, or deleting mail—and mailbox secrets stay local in Windows DPAPI `.dpapi` files or user environment variables, never passing through the AI model or Git. All reports, mail hits, and schedules stay 100% on your local machine.

---

## Credits & License

- Handwritten visual aesthetic inspired by Lauren Tan ([`@poteto`](https://github.com/poteto))
- Open-source fonts (`Shantell Sans`, `Xiaolai`, `LXGW WenKai` under SIL OFL 1.1) — see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)
- Upstream ecosystem: [`modelcontextprotocol/ext-apps`](https://github.com/modelcontextprotocol/ext-apps), [`Andrew-liu/wechat-summary`](https://github.com/Andrew-liu/wechat-summary), [`WeinanHu/wechat-decrypt`](https://github.com/WeinanHu/wechat-decrypt)

Released under the **[MIT License](./LICENSE)** by [@guaibei](https://github.com/guaibei).
