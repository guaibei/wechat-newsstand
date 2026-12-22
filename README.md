<div align="center">
  <img src="./assets/logo.svg" width="84" height="84" alt="WeChat Newsstand Logo" />
  <h1>微信日报与日程 · WeChat Newsstand</h1>
  <p>
    <strong>把 999+ 微信群消息与 1 对 1 私聊约定，折叠成一张 5 分钟读完的极简手写风早报与日程看板。</strong>
  </p>
  <p>
    常驻 Antigravity 侧栏的 <strong>MCP App</strong> 插件 · 零黑底护眼 · 群聊 &amp; 私聊双源抓日程 · 一键导出 <code>.ics</code> · 本地只读零封号风险
  </p>
  <p>
    <a href="https://guaibei.github.io/wechat-newsstand/"><strong>✨ 在线交互体验 Demo</strong></a>
    &nbsp;·&nbsp;
    <a href="./README_EN.md">English</a>
    &nbsp;·&nbsp;
    <a href="#快速安装">快速安装</a>
    &nbsp;·&nbsp;
    <a href="#配合定时任务全自动运行">零点自动巡检</a>
    &nbsp;·&nbsp;
    <a href="#隐私与合规声明">隐私与合规</a>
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
    <img src="./docs/assets/preview-daily.png" alt="WeChat Newsstand 日报与日程看板预览" width="100%" />
  </a>
</p>

> 💡 **先玩再装**：点击上方图片或访问 **[在线交互 Demo](https://guaibei.github.io/wechat-newsstand/)**，无需安装环境即可直接在浏览器体验手写风早报切换、按群筛选、勾选日程与导出 `.ics` 日历。

---

## 为什么做这个插件？

平时微信群消息一多，很容易陷入两种焦虑：**要么刷完 999+ 耗掉半小时，要么干脆静音错过重要 DDL 和私聊约好的见面时间。**

现有的微信总结方案往往要么塞给你一张密密麻麻的暗黑长图，要么在对话里丢一大段带原话截图和发言排行的 Markdown。所以我在设计 **WeChat Newsstand** 时，做了几个刻意克制的取舍：

1. **零黑底的温和手写审美**
   - 彻底告别暗黑仪表盘和高饱和警报红，采用纯净柔和的浅白画布（`#F8F9FB`）+ 炭灰墨色（`#2C313A`）+ 莫兰迪豆沙粉 / 钢青蓝 / 鼠尾草绿 / 淡紫语义色。
   - 内联离线开源手写体 `Shantell Sans`，搭配中文手写体 `Xiaolai`（小赖手写）与 `LXGW WenKai`（霞鹜文楷），打开就像翻阅一张安静清爽的个人晨报。
2. **严格 5 分钟读完的信息架构**
   - 砍掉逐字原话证据抽屉、发言排行榜、词云和情绪标签等“看起来很全但根本不想读”的噪音。
   - **自动过滤本人已回复 / 已办结事项**：你已经答应、发过文件或处理完的事，不再反复占版面提醒。
3. **群聊 + 1 对 1 私聊双源日程闭环**
   - 中间只放重点群简报，保护私聊隐私；右侧 **「日程 & 约定」** 看板自动汇聚**群内通知 DDL** 与 **1 对 1 私聊约定**（约饭、开会、提 PR、出行计划等），用淡紫色 `私聊 · 对方` 标签一眼区分。
   - 临期自动倒计时变色提醒，支持直接勾选归档、手动增改删、自动同步本地 `schedules.md`，并一键导出标准 **`.ics` 日历文件**导入系统日历。
4. **原生常驻 AI 侧栏（标准 MCP App）**
   - 基于 `@modelcontextprotocol/ext-apps`（SEP-1865）开发，直接常驻在 Antigravity 左侧栏与右侧分屏 `+` 菜单，无需切外部浏览器看本地 HTML，也无需把超长 PNG 放大缩小。

---

## 周报视图与多期归档

支持在左栏自由切换**日报 / 周报**历期归档，周报自动呈现「每日一句话回顾」表格与跨天核心主线，并支持关键词即时搜索与按群筛选：

<p align="center">
  <img src="./docs/assets/preview-weekly.png" alt="WeChat Newsstand 周报视图预览" width="100%" />
</p>

---

## 系统架构（纯本地只读，零协议风险）

本插件本身**不接触任何微信客户端进程，不注入 DLL，不挂机任何非官方协议，仓库内也不包含任何取密钥或解密代码**——它只做三件干净的事：**读标准 `report.json` 渲染手写简报、维护本地 SQLite 日程库、以及可选读取用户本机已解密的只读 SQLite 镜像来提取私聊约定。**

```text
  本地只读微信摘要源（如 wechat-summary 产出的 report.json）
                          │
                          ▼
   ┌────────────────────────────────────────────────────────┐
   │         wechat-newsstand (Node.js MCP Server)          │
   │  • 扫描 ~/Documents/wechat-summary/**/report.json      │
   │  • 内置 node:sqlite 持久化去重日程 + 同步 schedules.md │
   │  • 可选只读查询 1 对 1 私聊约定 (get_private_chats)    │
   │  • 提供标准 MCP App 单文件界面 (ui://.../app.html)     │
   └─────────────────────────┬──────────────────────────────┘
                             │ JSON-RPC over MCP Apps
                             ▼
   ┌────────────────────────────────────────────────────────┐
   │        Antigravity 左侧栏 / 右侧分屏常驻面板           │
   │   历期目录  │  5 分钟极简手写日报  │  群+私聊日程看板  │
   └────────────────────────────────────────────────────────┘
```

---

## 快速安装

### 环境要求
- **Node.js >= 22.5**（直接使用 Node 原生内置的 `node:sqlite`，零 C++ 原生编译依赖）
- **Antigravity**（或任意支持 MCP Apps `SEP-1865` 的客户端）
- （可选）本地只读微信日报生成流：[`Andrew-liu/wechat-summary`](https://github.com/Andrew-liu/wechat-summary)

### 方式一：一键脚本安装（推荐）

先克隆仓库：

```bash
git clone https://github.com/guaibei/wechat-newsstand.git
cd wechat-newsstand
```

**Windows (PowerShell)：**
```powershell
.\scripts\install.ps1
```

**macOS / Linux：**
```bash
bash ./scripts/install.sh
```

安装完成后，打开 Antigravity 的 **Plugins** 页面启用 **`wechat-newsstand`（微信日报与日程）**，即可在左侧栏或右侧分屏 `+` 菜单中直接点开常驻看板！

### 方式二：手动开发与自定义构建

如果你想魔改配色、字体或版式：

```bash
npm install
npm run build:ui     # 重新打包 MCP App 单文件 dist/app.html
npm run build:demo   # 重新打包静态互动预览页 docs/index.html
```

---

## 环境变量与自定义配置

所有路径均支持通过环境变量覆盖（在 `mcp_config.json` 的 `env` 中配置即可）：

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `WECHAT_SUMMARY_ROOT` | `~/Documents/wechat-summary` | 日报/周报 `report.json` 归档根目录 |
| `WECHAT_NEWSSTAND_SCHEDULES_MD` | `~/.wechat-report/schedules.md` | 自动同步输出的 Markdown 日程账本路径 |
| `WECHAT_NEWSSTAND_OWNER` | `我` | 从「与我相关」入库日程时的默认负责人名称 |
| `WECHAT_DECRYPT_DIR` | `~/.wechat-report/wechat-decrypt` | （可选）本地只读私聊查询库根目录 |
| `WECHAT_DECRYPT_PYTHON` | 自动探测 `.venv` / 系统 Python | （可选）运行 `read_private_chats.py` 的 Python 解释器 |

---

## 配合定时任务全自动运行

插件内置了极简日报撰写与私聊日程抓取技能 [`skills/wechat-newsstand/SKILL.md`](./skills/wechat-newsstand/SKILL.md)，同时在 [`examples/automations/`](./examples/automations/) 提供了开箱即用的 Antigravity 定时自动化模板：

- **每日零点日报**（[`daily-automation.example.json`](./examples/automations/daily-automation.example.json)）：每天 `00:00` 自动刷新本地只读库 → 生成 5 分钟极简日报 → 扫描昨日 1 对 1 私聊约定 → 同步写入右侧日程看板。
- **每周零点周报**（[`weekly-automation.example.json`](./examples/automations/weekly-automation.example.json)）：每周一 `00:05` 自动汇总整周主线与每日速览，并对过去 7 天私聊约定查漏补缺。

---

## 提供的 MCP 工具一览

| 工具名 | 面向 | 作用 |
| --- | --- | --- |
| `open_newsstand` | 常驻入口 / Model | 打开左侧栏 / 右侧分屏「微信日报与日程」交互面板 |
| `sync_reports_and_schedules` | Model | 扫描新生成的 `report.json` 并自动去重入库日程与 `schedules.md` |
| `manage_schedule` | Model | 增删改查或勾选完成看板中的日程与 Deadline |
| `get_private_chats` | Model | 只读扫描指定时间窗内的 1 对 1 私聊（自动区分我/对方及小程序/引用卡片） |
| `ui_*` | App 内部 | 面板内无刷新切期、勾选完成、增删改日程、导出 `.ics` 日历 |

---

## 隐私与合规声明

- 本项目**严格定位为本地只读阅读器、日程管理器与 MCP App 界面层**，不包含任何微信协议模拟、客户端注入、自动发消息或密钥提取/破解代码。
- 所有日报与日程数据仅保存在你的本机目录中，除在线加载开源中文字体（`cdn.jsdelivr.net`，离线时自动降级为系统楷体/无衬线字体）外不向任何第三方发送你的数据。
- 请务必仅在本人拥有合法权限的个人设备上使用，切勿用于读取他人聊天记录或任何违反法律法规与平台条款的用途。

---

## 致谢 & 开源协议

- 手写风轻盈美学灵感致敬 Lauren Tan ([`@poteto`](https://github.com/poteto))
- 开源字体：`Shantell Sans`、`Xiaolai`（小赖字体）、`LXGW WenKai`（霞鹜文楷）—— 均采用 SIL OFL 1.1 协议，详见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)
- 上游生态与协议支持：[`modelcontextprotocol/ext-apps`](https://github.com/modelcontextprotocol/ext-apps)、[`Andrew-liu/wechat-summary`](https://github.com/Andrew-liu/wechat-summary)、[`WeinanHu/wechat-decrypt`](https://github.com/WeinanHu/wechat-decrypt)

本项目采用 **[MIT License](./LICENSE)** 开源 · Author: [@guaibei](https://github.com/guaibei)
