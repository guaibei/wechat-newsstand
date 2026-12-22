<div align="center">
  <img src="./assets/logo.svg" width="84" height="84" alt="WeChat Newsstand Logo" />
  <h1>WeChat Newsstand · 微信日报与日程</h1>
  <p>
    <strong>Turn 999+ noisy WeChat group messages and scattered 1-on-1 plans into a calm, 5-minute handwritten morning brief &amp; unified deadline board.</strong>
  </p>
  <p>
    Persistent <strong>MCP App</strong> sidebar plugin for Antigravity · Zero-Black Warm Palette · Group &amp; 1-on-1 Schedule Sync · One-Click <code>.ics</code> Export · Local Read-Only
  </p>
  <p>
    <a href="https://guaibei.github.io/wechat-newsstand/"><strong>✨ Live Interactive Demo</strong></a>
    &nbsp;·&nbsp;
    <a href="./README.md">中文文档</a>
    &nbsp;·&nbsp;
    <a href="#quick-install">Quick Install</a>
    &nbsp;·&nbsp;
    <a href="#privacy--compliance">Privacy &amp; Compliance</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/MCP_App-SEP--1865-4E86B5?style=flat-square" alt="MCP App" />
    <img src="https://img.shields.io/badge/Node-%3E%3D22.5-4C9A6E?style=flat-square" alt="Node >=22.5" />
    <img src="https://img.shields.io/badge/License-MIT-C97A84?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/Local_Only-Read--Only-805896?style=flat-square" alt="Local Read-Only" />
  </p>
</div>

<br />

<p align="center">
  <a href="https://guaibei.github.io/wechat-newsstand/">
    <img src="./docs/assets/preview-daily.png" alt="WeChat Newsstand Daily & Schedule Board Preview" width="100%" />
  </a>
</p>

> 💡 **Try before installing**: Open the **[Live Interactive Demo](https://guaibei.github.io/wechat-newsstand/)** directly in your browser to browse daily & weekly briefs, filter groups, toggle schedules, and download a sample `.ics` file—zero setup required.

---

## Design Philosophy

Most chat digest tools either dump an overwhelming dark-mode dashboard or export unreadable 13,000px screenshots. **WeChat Newsstand** is opinionated in the opposite direction:

1. **Zero-Black Handwritten Editorial Aesthetic**
   - Strictly light and calm (`#F8F9FB` canvas, `#FFFFFF` paper cards, soft charcoal `#2C313A` ink, Morandi dusty rose / steel blue / sage green / lavender accents)—deliberately refusing dark host CSS bleed.
   - Bundles open-source `Shantell Sans` inline (offline-ready) paired with `Xiaolai` & `LXGW WenKai` handwritten CJK fonts.
2. **5-Minute Signal-Only Reading**
   - Strips away verbatim transcript drawers, sender leaderboards, word clouds, and mood badges.
   - Automatically filters out items you have **already replied to or resolved**.
3. **Unified Group + 1-on-1 Private Schedule Board**
   - Keeps casual private chats out of group summaries while extracting explicit agreed dates, meetups, PR reviews, and pending commitments from 1-on-1 conversations into the right-hand schedule board (badged with soft lavender `私聊 · Contact` pills).
   - Automatic countdown urgency highlights, checkbox archival, live sync to local `schedules.md`, and one-click `.ics` calendar export.
4. **Native Persistent Sidebar via MCP Apps (SEP-1865)**
   - Built with `@modelcontextprotocol/ext-apps` and Node's built-in `node:sqlite` (zero native compilation). Pins directly to Antigravity's left sidebar (`global`) and right side pane (`aux_pane`).

---

## Weekly Digest View

<p align="center">
  <img src="./docs/assets/preview-weekly.png" alt="WeChat Newsstand Weekly View Preview" width="100%" />
</p>

---

## Quick Install

### Prerequisites
- **Node.js >= 22.5** (uses built-in `node:sqlite`)
- **Antigravity** (or any host supporting MCP Apps `SEP-1865`)
- *(Optional)* Local read-only report generator such as [`Andrew-liu/wechat-summary`](https://github.com/Andrew-liu/wechat-summary)

### One-Command Local Install

```bash
git clone https://github.com/guaibei/wechat-newsstand.git
cd wechat-newsstand
```

- **Windows (PowerShell)**: `.\scripts\install.ps1`
- **macOS / Linux**: `bash ./scripts/install.sh`

Then open Antigravity → **Plugins** → enable **`wechat-newsstand`**, and click **「微信日报与日程」** in the left sidebar.

### Build from Source

```bash
npm install
npm run build:ui     # Build single-file MCP App bundle (dist/app.html)
npm run build:demo   # Build standalone GitHub Pages demo (docs/index.html)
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

---

## Privacy & Compliance

This repository is strictly a **local read-only reader, schedule ledger, and MCP App UI**. It does **not** interact with any WeChat protocol, does **not** inject into or automate the WeChat client, and ships **zero** key-extraction or decryption tools. All reports and schedules stay 100% on your local machine.

---

## Credits & License

- Handwritten visual aesthetic inspired by Lauren Tan ([`@poteto`](https://github.com/poteto))
- Open-source fonts (`Shantell Sans`, `Xiaolai`, `LXGW WenKai` under SIL OFL 1.1) — see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)
- Upstream ecosystem: [`modelcontextprotocol/ext-apps`](https://github.com/modelcontextprotocol/ext-apps), [`Andrew-liu/wechat-summary`](https://github.com/Andrew-liu/wechat-summary), [`WeinanHu/wechat-decrypt`](https://github.com/WeinanHu/wechat-decrypt)

Released under the **[MIT License](./LICENSE)** by [@guaibei](https://github.com/guaibei).
