# Upstream Origin, Improvements & Third-Party Notices

`wechat-newsstand` is an **open-source UX refinement and companion MCP App sidebar frontend** built on top of existing community projects rather than a standalone replacement. We explicitly credit and thank the upstream authors whose work makes this possible:

## Upstream Projects Refined & Extended

- **[Andrew-liu/wechat-summary](https://github.com/Andrew-liu/wechat-summary)** — Core upstream local read-only WeChat group report generator and `report.json` schema. `wechat-newsstand` builds directly on its `report.json` output to add a persistent MCP App sidebar reader, zero-black handwritten visual redesign, 5-minute resolved-item filtering, and a persistent SQLite + `.ics` schedule workflow.
- **[WeinanHu/wechat-decrypt](https://github.com/WeinanHu/wechat-decrypt)** — Optional upstream local read-only SQLite mirror ecosystem (not bundled in this repository; this repository ships zero decryption or key-extraction code). `scripts/read_private_chats.py` acts purely as a read-only consumer script adding per-DB `Name2Id` direction resolution and 1-on-1 schedule extraction.
- **Lauren Tan (`@poteto`)** — Visual aesthetic inspiration (warm light canvas, soft charcoal ink, Morandi rose/blue/sage/plum accents, handwritten typography, and calm low-density cards).

## Fonts (SIL Open Font License 1.1)

- **Shantell Sans** (`assets/fonts/shantell-normal.woff2`, `assets/fonts/shantell-italic.woff2`)
  - Creator: Shantell Martin & ArrowType
  - License: SIL Open Font License 1.1 (OFL-1.1)
  - Homepage: https://shantellsans.com/
- **Xiaolai (小赖字体)** & **LXGW WenKai Screen (霞鹜文楷屏幕阅读版)** (loaded via jsDelivr CDN when online, with graceful fallback to system calligraphic/sans fonts)
  - Creator: lxgw (落霞孤鹜)
  - License: SIL Open Font License 1.1 (OFL-1.1)
  - Homepage: https://github.com/lxgw/LxgwWenKai

## Open-Source Libraries & Ecosystem

- **MCP Apps (`@modelcontextprotocol/ext-apps`)** & **MCP TypeScript SDK (`@modelcontextprotocol/sdk`)** — MIT License
- **esbuild** & **Zod** — MIT License
- **Andrew-liu/wechat-summary** — Upstream local WeChat report pipeline whose `report.json` schema this reader natively renders (not bundled in this repository).
- **WeinanHu/wechat-decrypt** — Optional upstream local read-only SQLite mirror ecosystem (not bundled in this repository; this repository ships zero decryption or key-extraction code).

## Aesthetic Inspiration

- Visual design language (warm light canvas, soft charcoal ink, Morandi rose/blue/sage/plum accents, handwritten typography, and calm low-density cards) is inspired by Lauren Tan (`@poteto`) handwritten tech-talk slide aesthetics.

## Privacy & Compliance Notice

This repository is strictly a **local read-only reader, schedule ledger, and MCP App UI**. It does **not** interact with any WeChat protocol, does **not** inject into or automate the WeChat desktop client, and contains **no** key extraction or database decryption tools. Users are solely responsible for ensuring that any local data files they feed into this reader belong to their own device and comply with applicable laws and platform terms.
