<div align="center">
  <img src="./assets/logo.svg" width="84" height="84" alt="WeChat Newsstand Logo" />
  <h1>海马体居委会 · WeChat Newsstand</h1>
  <p>
    <strong>基于 <a href="https://github.com/Andrew-liu/wechat-summary">Andrew-liu/wechat-summary</a> 生态深度优化改良的常驻侧栏前端与日程工作流（MCP App）</strong>
  </p>
  <p>
    把 999+ 微信群消息与 1 对 1 私聊约定，折叠成一张 5 分钟读完的极简手写风早报与日程看板 · 零黑底护眼 · 群聊 &amp; 私聊双源抓日程 · 一键导出 <code>.ics</code>
  </p>
  <p>
    <a href="https://guaibei.github.io/wechat-newsstand/"><strong>✨ 在线交互体验 Demo</strong></a>
    &nbsp;·&nbsp;
    <a href="./README_EN.md">English</a>
    &nbsp;·&nbsp;
    <a href="#快速安装">快速安装</a>
    &nbsp;·&nbsp;
    <a href="#使用说明书从零跑通">使用说明书</a>
    &nbsp;·&nbsp;
    <a href="#常见问题-faq">常见问题 FAQ</a>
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

> 🤝 **项目定位与致谢说明**：本项目是站在优秀开源项目 **[`Andrew-liu/wechat-summary`](https://github.com/Andrew-liu/wechat-summary)**（本地只读微信日报生成底座）与 **[`WeinanHu/wechat-decrypt`](https://github.com/WeinanHu/wechat-decrypt)**（本地只读库生态）肩膀上的**体验优化改良版 / 伴生常驻侧栏前端**，视觉手写风格灵感致敬 Lauren Tan ([`@poteto`](https://github.com/poteto))。底层数据提取完全复用上游，本仓库聚焦于**常驻 AI 侧栏阅读体验、5 分钟信息减法与群/私聊统一日程闭环**。

## 相比上游原版，做了哪些优化改良？

在使用 `wechat-summary` 跑通本地只读微信总结后，日常高频阅读时仍有几个痛点：**本地 HTML 无法在 AI 侧栏直接打开、超长 PNG 缩成细条看不清、暗黑配色和原话抽屉阅读负担重、以及 1 对 1 私聊里约好的见面/DDL 没有统一收口。**

因此本项目在保留上游零封号、纯本地只读底座的前提下，做了以下 4 项定向优化改良：

| 维度 | 传统静态日报输出 | 本改良版（WeChat Newsstand） |
| --- | --- | --- |
| **阅读入口** | 需切外部浏览器看本地 HTML，或看超长竖图 | **原生常驻 Antigravity 左侧栏 / 右侧分屏（MCP App, SEP-1865）**，历期日报/周报一键切换 |
| **视觉审美** | 偏传统长报或跟随暗黑主题 | **全站零黑底温和手写风**（`#F8F9FB` 浅白画布 + 莫兰迪语义色 + 内联 `Shantell Sans` 与 `Xiaolai`/`LXGW WenKai` 中文手写体，灵感致敬 `@poteto`） |
| **信息密度** | 含原话证据抽屉、发言统计、已处理事项，易读累 | **严格 5 分钟读完**：砍掉原话抽屉与水群统计，**自动过滤本人已回复/已办结项**，只留核心进展与真正待办 |
| **日程与私聊** | 仅总结群聊文本，缺少独立日程闭环 | **新增右侧「日程 & 约定」SQLite 看板**：合并群 DDL + **1 对 1 私聊约定**（淡紫 `私聊` 标签区分，私聊不进日报正文），支持临期倒计时、勾选归档、同步 `schedules.md` 与一键导出 `.ics` |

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

> [!IMPORTANT]
> **普通用户使用前必读｜请先完成以下预设置（否则装完侧栏为空或不会自动抓约定）**
>
> 本插件是**阅读器 + 日程看板界面层**，不含微信解密或采集代码。想完整跑通「每日自动总结 + 私聊约定识别 + 打开即更新」，请按顺序完成预设置：
> - [ ] **1. 安装运行环境**：`Node.js >= 22.5`（终端运行 `node -v` 确认）+ **Antigravity** 桌面端（或其他支持 MCP Apps `SEP-1865` 的宿主）
> - [ ] **2. 配置上游微信只读底座（必需，接真实群日报）**：先按 [`Andrew-liu/wechat-summary`](https://github.com/Andrew-liu/wechat-summary) 文档完成本地只读环境预设置（含 Python 依赖、配置你的**常用关注群名单**；仅在首次初始化、微信大版本升级或切换账号时，可能需要按上游指引重启/重登一次 PC 微信）
> - [ ] **3. 跑通首份 `report.json`**：先用上游工具生成至少 1 份日报，确认 `~/Documents/wechat-summary/`（或自定义 `WECHAT_SUMMARY_ROOT`）下已出现 `report.json`
> - [ ] **4. 配置「1 对 1 约定识别」（强烈推荐）**：如需自动抓取私聊里的约饭/开会/提 PR 等日期约定，请配置本地只读库目录 `WECHAT_DECRYPT_DIR`（默认 `~/.wechat-report/wechat-decrypt`）及对应 Python 环境（详见下方使用说明书；不配也能正常看群日报与手动记日程）
> - [ ] **5. 配置「定时任务」（强烈推荐）**：安装完成后，在 Antigravity 中参考 [`examples/automations/`](./examples/automations/) 或用 `/schedule` 配好每日/每周定时任务，并改成自己的群名与时区，实现无人值守自动更新
> - [ ] **6. 了解「打开即更新 / 即时更新」机制**：**每次打开面板时会自动同步一次**本地新生成的 `report.json` 与日程（无需手动导库）；如果想立刻抓取**刚刚收到的新微信消息**并重扫私聊约定，打开面板后点右上角 **`出日报`** / **`出周报`** 即可即时更新一次！
>
> *只想先体验界面颜值和交互？直接点开上方 **[在线交互 Demo](https://guaibei.github.io/wechat-newsstand/)**，无需任何预设置。*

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

安装完成后，打开 Antigravity 的 **Plugins** 页面启用 **`wechat-newsstand`（海马体居委会）**，即可在左侧栏或右侧分屏 `+` 菜单中直接点开常驻看板！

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
| `WECHAT_NEWSSTAND_MAIL_CONFIG` | `~/.intern-mail-watch/mailboxes.json` | （可选）本地邮箱绑定、巡检频率与屏蔽规则配置文件（纯本地，不入库） |
| `WECHAT_NEWSSTAND_PYTHON` | 自动探测真实 Python（跳过 WindowsApps 桩） | （可选）运行 `check_mail.py` 的 Python 解释器 |

### v1.2.0 → v1.2.1 默认设置教程（3 分钟从零配通）

首次打开插件可随时点击顶栏 **`指引`** 打开交互式默认设置教程（未绑定邮箱或未接入报告时，首页也会自动提示「首次使用？3 分钟完成默认设置」）。

#### ① 默认参数一览（开箱即用，无需手动改配置文件）

配置文件路径为 `~/.intern-mail-watch/mailboxes.json`（纯本地保存，已加入 `.gitignore`，参考模板：[`examples/mailboxes.example.json`](./examples/mailboxes.example.json)）：

| 配置项 | 出厂默认值 | 说明 |
| --- | --- | --- |
| `mode` | `"digest"` | **全量去广告模式**：过滤垃圾邮件（`X-Spam`）、中/英/日折扣促销与黑五/演出预售/普通 Webinar/年度回顾、营销群发（`List-Unsubscribe`）及日常登录验证码；保留校务科研、会议行程、账务订单、求职面试与个人往来，并**直接归并展示在「今日简报」**。如需只收求职邮件，可在设置里切为 `"recruit_only"` |
| `auto_poll_minutes` | `30` | 看板运行期间每 **30 分钟**在后台并发只读巡检一次（支持 `0 关闭 / 15 / 30 / 60 / 120`）；随时可点顶栏 **`查邮件`** 秒级巡检 |
| `default_lookback_days` | `7` | 单次巡检回看最近 **7 天**，并在客户端严格按日期截断（解决 QQ 邮箱忽略 IMAP `SINCE` 导致的慢速回扫） |
| `scan_junk` | `false` | 默认**跳过垃圾箱**（更快、更少广告误入）；如需排查误判可随时在「邮箱设置」勾选 |
| `ignored_senders` | GitHub/LeetCode/QQ 系统号 | 永久拉黑的发件人或域名；在邮件卡片点 **「永远拉黑此发件人」** 会同时写入 SQLite 与 `mailboxes.json` |
| `ledger_md_path` | `""`（留空） | 可选：填写本地求职台账 Markdown 路径后，仅会将**求职类邮件**（面试/笔试/Offer/进度/感谢信）追加到对应表格，避免校务与账单污染实习表 |

#### ② 免终端绑定邮箱步骤 + 各大邮箱授权码速查

1. 打开 **`海马体居委会`** → 点击顶栏 **`邮箱设置`** → **`+ 绑定新邮箱`**。
2. 选择服务商预设（自动填好 IMAP 服务器、端口与网易 `IMAP ID` 握手开关），填写备注名、邮箱地址与 **IMAP 授权码（不是网页登录密码）**。
3. 点击 **`保存并测试连接`**：
   - **Windows**：授权码由 UI 经私有 RPC（`visibility: ["app"]`）直传本机 PowerShell `stdin`，用 **Windows DPAPI** 加密保存为本地 `.dpapi` 文件——**绝不经过 AI 对话、命令行参数或 Git**。
   - **macOS / Linux**：请设置环境变量 `MAIL_WATCH_SECRET_<UPPER_ID>` 提供授权码。
   - 看到绿色 **`✓ 连接正常`** 徽标即绑定成功！

| 邮箱类型 | 默认 IMAP（SSL `993`） | 需开 IMAP ID | 授权码获取路径 |
| --- | --- | :---: | --- |
| **QQ 邮箱** | `imap.qq.com` | 否 | 登录 `mail.qq.com` → 设置 → 账号 → 开启 IMAP/SMTP 服务 → 生成 16 位授权码 |
| **网易企业邮 / 高校邮箱** | `imaphz.qiye.163.com` | **是** | 登录网页版企业邮 → 设置 → 账号与安全 → 客户端 → 生成授权码 |
| **网易 163 邮箱** | `imap.163.com` | **是** | 设置 → POP3/SMTP/IMAP → 开启 IMAP → 新增授权密码 |
| **网易 126 邮箱** | `imap.126.com` | **是** | 设置 → POP3/SMTP/IMAP → 开启 IMAP → 新增授权密码 |
| **Gmail** | `imap.gmail.com` | 否 | 开启 Google 两步验证 → 安全性 → 生成 16 位「应用专用密码」 |
| **Outlook / Hotmail** | `outlook.office365.com` | 否 | 确认账户允许 IMAP 访问（若开启 2FA 请用应用专用密码） |
| **自定义 IMAP** | 自填 | 按需 | 向邮箱服务商查询 IMAP SSL 主机与端口（通常为 `993`） |

#### ③ 常见默认设置坑位速查

- **多邮箱提速**：底层使用 `ThreadPoolExecutor` 并发连接 + 单次 PowerShell 批量解密 DPAPI + 批量拉取邮件头（每批 30 封），仅对新鲜非广告候选邮件拉取正文。
- **不想看某类推广？**：直接在 **`邮件`** 标签页点卡片上的 **「永远拉黑此发件人」**（对 `qq.com` 等公共邮箱只会屏蔽该发件地址，不会误杀整个域名）。
- **重装 / 升级会丢配置或日程吗？**：**不会**。插件代码在 `~/.gemini/config/plugins/wechat-newsstand`，邮箱配置与 `.dpapi` 在 `~/.intern-mail-watch/`，日程与邮件数据库 `newsstand.db` 在 `${PLUGIN_DATA}`。
- **Windows 下找不到 Python？**：插件会自动跳过 Windows Store 的 `WindowsApps\python.exe` 占位桩，也支持通过环境变量 `WECHAT_NEWSSTAND_PYTHON`（或在 `mailboxes.json` 中写 `python_bin`）显式指定真实 Python 路径。

---

## 使用说明书（从零跑通）

### 1. 先分清「两层」关系（决定你要配哪些东西）

| 组件 | 作用 | 是否必需 | 备注 |
| --- | --- | :---: | --- |
| **WeChat Newsstand**（本仓库） | Antigravity 常驻侧栏阅读器 + SQLite 日程看板 + 极简日报写作规范（`SKILL.md`） | **必需** | 纯只读，不接触微信进程，不含任何解密或协议代码 |
| **`Andrew-liu/wechat-summary`**（上游） | 把本机微信群消息总结并产出 `report.json` 到 `~/Documents/wechat-summary/` | **接真实群日报时必需** | 若只想体验界面，可直接打开在线 Demo |
| **本地只读库目录**（`WECHAT_DECRYPT_DIR`） | 供 `read_private_chats.py` 只读扫描 1 对 1 私聊约定 | **可选** | 不配置也能正常看群日报、手动记日程与导出 `.ics` |

### 2. 安装并启用 Antigravity 插件

按上方「快速安装」运行 `install.ps1`（Windows）或 `install.sh`（macOS / Linux），脚本会把插件安装到 `~/.gemini/config/plugins/wechat-newsstand` 并自动安装生产依赖。

1. 打开 Antigravity → **Plugins** 页面，找到并启用 **`wechat-newsstand`（海马体居委会）**。
2. **是否需要重启？**
   - **微信**：日常安装和使用本插件**不需要重启微信**（微信正常挂后台或关到托盘即可）。**仅当你在上游 `wechat-summary` / `wechat-decrypt` 首次初始化、升级微信版本或切换登录账号时**，才可能需要按上游说明重启/重新登录一次 PC 微信。
   - **Antigravity**：如果启用后左侧栏或右侧分屏 `+` 菜单**没有立刻刷出「海马体居委会」**，请**刷新窗口或重启一次 Antigravity 桌面端**；以后一般只需在更新插件代码后切换页面再重开面板即可。

### 3. 首次接入数据（避免打开侧栏空白）

1. 先按上游 `wechat-summary` 文档跑通本地只读配置，并确认至少生成了一份 `report.json`（默认存放路径为 `~/Documents/wechat-summary/`，目录嵌套深度不超过 5 层）。
   - 如果你把 `report.json` 放在别的位置，在 `mcp_config.json` 中设置环境变量 `WECHAT_SUMMARY_ROOT` 指向新目录即可。
   - 注意：仓库里的 `examples/demo-data.json` 是在线 Demo 页专用的打包数据，格式与 `report.json` 不同，不要直接放进 `WECHAT_SUMMARY_ROOT` 当日报读入。
2. 回到 Antigravity 对话中，直接点开插件预置的快捷指令（`suggestedPrompts`），或发一句话让 AI 调用 **`sync_reports_and_schedules`** 同步报告与日程：
   - *“打开海马体居委会看板，看看最新简报和即将到期的安排”*
   - *“按 5 分钟极简标准生成昨日常用群日报，并扫描 1 对 1 私聊约定同步到右侧日程看板”*
   - *“生成本周常用群周报并汇总所有未完成的群聊与私聊 Deadline”*

### 4. 日常使用：三栏看板与「打开即更新」说明

- **打开即自动同步（零 token 消耗）**：每次打开「海马体居委会」面板时，后端都会**自动扫描一次** `WECHAT_SUMMARY_ROOT` 下新增或修改过的 `report.json`，自动去重写入新日程并同步 `~/.wechat-report/schedules.md`；也可以随时点右上角 **`刷新`** 按钮手动触发一次同步。
- **右上角高频按钮**：
  - **`指引`** — 随时重开「默认设置教程」与实时就绪检查清单；
  - **`邮箱设置`** — 可视化绑定/编辑/测试邮箱、切换过滤模式（全量去广告 / 仅招聘）、设置巡检间隔与永久黑名单；
  - **`查邮件`** — 立即触发并行只读 IMAP 巡检，并弹出耗时与新增数提示；
  - **`出日报` / `出周报`** — 刷新本地微信库 → 生成最新极简群报 → 扫描 1 对 1 私聊约定 → 同步看板；
  - **`字号 中 / 大 / 特大`** — 循环切换正文字号。
- **左栏「历期速览」**：支持按 `全部 / 日报 / 周报` 筛选，点击任意期次无缝切换。
- **中栏「今日简报 / 邮件」一键切换**：
  - **`今日简报`**：**一句话看懂本期 → 待我跟进（未办结）→ 邮件要点（已过滤垃圾与广告，自动归并）→ 本期核心重点**（周报额外含 **每日一句话回顾** 表格），支持关键词即时搜索与按群筛选；
  - **`邮件`**：按状态（`待处理 / 全部 / 已处理 / 已忽略`）与分类（面试/笔试测评/录用Offer/校务科研/日程行程/进度通知/账务订单/感谢信拒信/重要邮件）整理，支持一键 **`+ 加入日程`**、**`标为已处理`** 与 **`永远拉黑此发件人`**。
- **右栏「日程 & 约定」**：
  - **蓝色标签** = 微信群聊，**淡紫色 `私聊 · 对方`** = 1 对 1 私聊约定（私聊正文不混入群日报），**薄荷绿 `邮件 · 发件人`** = 邮件自动/手动入库事项；
  - 临近截止日期自动高亮倒计时；
  - 勾选框可标记完成 / 恢复待办；点 **`+ 新增`** 或卡片编辑/删除按钮可手动维护，改动持久化到本地 `newsstand.db` 并实时同步 `~/.wechat-report/schedules.md`；
  - 点右上角 **`导出日历`** 可生成 `wechat_schedules.ics`（支持导入 Apple 日历、Google Calendar 或 Outlook）。

### 5. 配置「每天零点日报 / 每周一零点周报」自动运行

仓库 [`examples/automations/`](./examples/automations/) 下提供了两份现成的 Antigravity 定时任务模板：

- **每日零点日报**：[`daily-automation.example.json`](./examples/automations/daily-automation.example.json)（默认 `CRON_TZ=Asia/Shanghai 0 0 * * *`）
- **每周一零点周报**：[`weekly-automation.example.json`](./examples/automations/weekly-automation.example.json)（默认 `CRON_TZ=Asia/Shanghai 5 0 * * 1`）

使用步骤：
1. 你可以在 Antigravity 中直接用 `/schedule` 创建定时任务，或参考上述 JSON 模板导入自动化配置；
2. **创建后务必点击启用（Enable）**：Antigravity 新建的自动化默认处于关闭状态，需要在 **Automations** 面板或对话卡片里手动启用才会按计划触发；
3. 根据自己的常用群组名、时区（`CRON_TZ=...`）和触发时间按需修改提示词；**Windows 用户请把命令里的 Python 写为真实绝对路径**（如 `D:\Anaconda\python.exe` 或 `%USERPROFILE%\.wechat-report\wechat-decrypt\.venv\Scripts\python.exe`），避免使用裸 `python` 命中 Microsoft Store 占位符；
4. 如果电脑在零点通常处于**关机或休眠状态**，零点任务会被跳过——建议改到白天稳定开机时段（例如 **每天 `09:00`** / 周报 **`周一 09:05`**），或次日唤醒后在对话里说一句 *“补跑昨日微信日报并同步看板”*。

### 6. 在其他支持 MCP Apps 的客户端中使用

如果你不是在 Antigravity 里用，可以把下面这段配置加入宿主的 MCP 配置（将路径替换为本仓库实际绝对路径）：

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

### 7. 更新与卸载

- **更新插件**：在仓库目录执行 `git pull`，然后重新运行 `install.ps1`（Win）或 `install.sh`（macOS / Linux）。重装只会覆盖代码文件，**不会清空**已有的日程数据库 `newsstand.db` 和 `schedules.md`。
- **卸载插件**：在 Antigravity **Plugins** 中禁用并移除 **`wechat-newsstand`**，再按需删除 `~/.gemini/config/plugins/wechat-newsstand`；如需彻底清除历史日程数据，一并删除插件数据目录与 `~/.wechat-report/schedules.md`。

---

## 常见问题 FAQ

**Q1：需要重启微信吗？微信可以关到托盘吗？**
日常使用**完全不需要重启微信**，微信挂后台或关到托盘、不开启系统弹窗通知、不连接手机都正常运行。本插件本身不接触微信进程；只有在配置上游 `wechat-summary` / `wechat-decrypt`（首次初始化、升级微信版本或切换微信账号）时，才可能需要按上游文档重启或重新登录一次 PC 微信。

**Q2：装完插件后，Antigravity 左侧栏 / 右侧分屏 `+` 菜单看不到「海马体居委会」怎么办？**
按顺序检查：① 是否已在 **Plugins** 页面开启 `wechat-newsstand`；② 开启后**刷新或重启一次 Antigravity 桌面端**；③ 确认 `~/.gemini/config/plugins/wechat-newsstand/` 下存在 `plugin.json`、`mcp_config.json` 与 `dist/app.html`。

**Q3：点开「海马体居委会」一直卡在加载中 / 白屏 / 加载不出来怎么办？**
1. 检查 `~/.gemini/config/plugins/wechat-newsstand/dist/app.html` 是否存在且非空，若缺失可在目录内执行 `npm install && npm run build:ui` 重建；
2. 确认宿主使用的 `node` 版本 `>= 22.5.0`；
3. 如果你刚修改过 `src/ui/*` 并重新打包，通常不需要重启 Antigravity，**切到其他页面再重新点开「海马体居委会」** 即可加载新版。

**Q4：启动报错 `Cannot find module 'node:sqlite'` 或语法错误怎么办？**
本项目直接使用 Node 内置的 `node:sqlite`，要求 **`Node.js >= 22.5.0`**。请运行 `node -v` 检查版本；如果使用了 `nvm` / `fnm` / `volta`，请确保 Antigravity 桌面端启动时读取到的默认 `node` 也是 `>= 22.5.0`。

**Q5：打开看板显示空空如也（`已存 0 期` / `暂无报告`），或者没有自动拉到刚刚的新消息怎么办？**
1. 面板打开时会自动同步一次本地已生成的 `report.json`——请先确认 `~/Documents/wechat-summary/`（或环境变量 `WECHAT_SUMMARY_ROOT` 指向的目录）下确实有合法的 `report.json` 文件，且相对于根目录的嵌套层级不超过 **5 层**；
2. 若想立刻抓取**刚刚收到的新微信消息**并重扫 1 对 1 私聊约定，直接点右上角 **`出日报`** / **`出周报`**（或先配好零点定时任务自动生成）。

**Q6：为什么右侧没有自动抓到 1 对 1 私聊约定？**
私聊识别是**可选功能**，需同时满足：
1. 本机已配置 `WECHAT_DECRYPT_DIR`（默认 `~/.wechat-report/wechat-decrypt`）且其中包含只读查询模块（`contacts` / `db` / `message` / `query`）；
2. Python 可用（插件会自动探测 `${WECHAT_DECRYPT_DIR}/.venv`，也可用 `WECHAT_DECRYPT_PYTHON` 手动指定）；
3. 已触发过 `get_private_chats`（或跑了每日/每周定时任务）让 AI 提取并写入日程。如果私聊里只有日常闲聊、已办结事项或过期事件，也会按规则自动跳过。

**Q7：为什么我已经在群里回复搞定的事，还出现在日报或待办里？**
遵循 [`skills/wechat-newsstand/SKILL.md`](./skills/wechat-newsstand/SKILL.md) 规范新生成的报告会自动过滤「已回复 / 已办结」事项；如果是早期旧报告或边界语义漏判的条目，直接在右侧看板打勾完成或点删除即可（手动改动会立即同步到 `schedules.md`）。

**Q8：断网 / 离线时字体变回普通字体了怎么办？**
英文/数字手写体 `Shantell Sans` 已内联在单文件包中，离线也能正常显示；中文字体 `Xiaolai` / `LXGW WenKai` 为控制包体积通过 `cdn.jsdelivr.net` 加载，离线或网络受限时会自动降级为系统楷体/无衬线字体，不影响任何阅读与日程功能。

**Q9：我的日程、报告和导出文件存在哪里？重装会丢吗？**
- 报告原文：仍保留在 `~/Documents/wechat-summary/`（或 `WECHAT_SUMMARY_ROOT`），本插件只读不改；
- 日程数据库 `newsstand.db`（WAL 模式）与导出的 `wechat_schedules.ics`：保存在 MCP 启动参数 `--data-dir` 指定的目录（Antigravity 默认 `${PLUGIN_DATA}`）；
- 可读 Markdown 日程账本：默认保存在 `~/.wechat-report/schedules.md`（可用 `WECHAT_NEWSSTAND_SCHEDULES_MD` 修改）。
重跑安装脚本升级插件代码**不会覆盖或删除**你的日程数据。

**Q10：为什么偶尔会出现重复日程或截止时间识别不准？**
内置去重键由「标准化标题 + `YYYY-MM-DD`」计算；如果不同群/私聊用完全不同的措辞提到同一件事，或其中一条没写具体日期，可能会被识别为两条。直接在右侧看板删掉多余条目、或点编辑补全精确日期即可。

**Q11：会封号吗？支持企业微信吗？**
`wechat-newsstand` **不注入微信客户端、不挂机非官方协议、不做 UI 自动化点击、也不包含任何解密代码**，只读本地报告文件与只读 SQLite 镜像。目前仅围绕个人微信本地只读生态设计，**暂不支持企业微信**。

**Q12：怎么自己改配色、版式或字体？**
改 `src/ui/template.html` 或 `src/ui/app.js` 后，在仓库根目录执行 `npm install && npm run build`（同时重建 `dist/app.html` 与 `docs/index.html`），再重新运行安装脚本复制到插件目录，切走重开面板即可生效。

**Q13：定时自动更新没触发，或者 Windows 下 `refresh` 无限卡死 / 私聊返回 `permission_denied`（0 条）怎么办？**
按以下 3 项逐一排查（最常见原因都在这里）：
1. **自动化还没点启用 / 半夜休眠**：打开 Antigravity 左侧 **Automations**，确认任务开关已打开；如果 `00:00` 电脑通常关机或休眠，建议改为 `09:00` / `09:30`；
2. **Windows 裸 `python` 路径问题**：在自动化提示词与命令权限里不要写裸 `python`，改成真实绝对路径（如 `D:\Anaconda\python.exe` 或 `wechat-decrypt\.venv\Scripts\python.exe`）；
3. **Windows 管理员权限锁死 `decrypted` 目录**：如果之前曾用**管理员身份**运行过 `wechat_summary.py refresh`，生成的 `~/.wechat-report/wechat-decrypt/decrypted` 会带高权限 ACL，导致普通后台进程访问被拒（`Access is denied`），进而引发 `refresh` 写临时文件卡死与 `get_private_chats` 报错 `permission_denied`。解决方法：先重命名或移走该 `decrypted` 目录，再在**普通权限终端**重新执行一次 `wechat_summary.py refresh --json` 重建即可。

---

## 提供的 MCP 工具一览

| 工具名 | 面向 | 作用 |
| --- | --- | --- |
| `open_newsstand` | 常驻入口 / Model | 打开左侧栏 / 右侧分屏「海马体居委会」交互面板 |
| `sync_reports_and_schedules` | Model | 扫描新生成的 `report.json` 并自动去重入库日程与 `schedules.md` |
| `manage_schedule` | Model | 增删改查或勾选完成看板中的日程与 Deadline |
| `get_private_chats` | Model | 只读扫描指定时间窗内的 1 对 1 私聊（自动区分我/对方及小程序/引用卡片） |
| `check_mail_watch` | Model | 只读巡检已绑定邮箱，过滤推广广告后将新命中写入看板与日程 |
| `manage_mail_hub` | Model | 查询/标记邮件命中记录、推送到日程、维护永久拉黑规则（不接触授权码） |
| `ui_*` | App 内部 | 面板内无刷新切期、勾选完成、增删改日程、邮件处理、可视化邮箱绑定（DPAPI via stdin）、导出 `.ics` |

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
