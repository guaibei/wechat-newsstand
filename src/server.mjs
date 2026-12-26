import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps";
import { z } from "zod";
import { createHubRuntime, resolveDefaultDataDir } from "./hub-core.mjs";
import { getPublicMailConfig, loadMailConfig, saveMailConfig } from "./mail.mjs";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, "..");
const PRIVATE_CHAT_SCRIPT = path.join(PLUGIN_ROOT, "scripts", "read_private_chats.py");
const DECRYPT_DIR =
  process.env.WECHAT_DECRYPT_DIR ||
  path.join(os.homedir(), ".wechat-report", "wechat-decrypt");

function resolvePythonBin() {
  if (process.env.WECHAT_DECRYPT_PYTHON && fs.existsSync(process.env.WECHAT_DECRYPT_PYTHON)) {
    return process.env.WECHAT_DECRYPT_PYTHON;
  }
  const winVenv = path.join(DECRYPT_DIR, ".venv", "Scripts", "python.exe");
  if (fs.existsSync(winVenv)) return winVenv;
  const unixVenv = path.join(DECRYPT_DIR, ".venv", "bin", "python");
  if (fs.existsSync(unixVenv)) return unixVenv;
  return process.platform === "win32" ? "python" : "python3";
}

function loadLogoDataUri() {
  try {
    const candidates = [
      path.join(PLUGIN_ROOT, "assets", "logo.svg"),
      path.join(PLUGIN_ROOT, "icon.svg"),
    ];
    for (const logoPath of candidates) {
      if (fs.existsSync(logoPath)) {
        const buf = fs.readFileSync(logoPath);
        if (buf.length > 0) {
          return `data:image/svg+xml;base64,${buf.toString("base64")}`;
        }
      }
    }
  } catch {
    // non-fatal fallback
  }
  return null;
}

const APP_URI = "ui://wechat-newsstand/app.html";
const APP_HTML_PATH =
  process.env.WECHAT_NEWSSTAND_APP_HTML ||
  path.join(PLUGIN_ROOT, "dist", "app.html");

const LOGO_DATA_URI = loadLogoDataUri();
const TOOL_ICONS = LOGO_DATA_URI
  ? [{ src: LOGO_DATA_URI, mimeType: "image/svg+xml", sizes: ["any"] }]
  : undefined;

const DATA_DIR = resolveDefaultDataDir(process.argv);
const runtime = createHubRuntime({ dataDir: DATA_DIR });
const {
  store,
  getFullPayload,
  performMailCheck,
  persistIgnoredRulesToConfig,
  dispatchUiTool,
  close: closeRuntime,
} = runtime;

const server = new McpServer(
  {
    name: "wechat-newsstand-hub",
    version: "1.4.0",
    ...(TOOL_ICONS ? { icons: TOOL_ICONS } : {}),
  },
  { capabilities: { resources: {}, tools: {} } }
);

const RESOURCE_META = {
  ui: {
    prefersBorder: false,
    csp: {
      resourceDomains: ["https://cdn.jsdelivr.net"],
    },
  },
  "openai/ui": {
    availableDisplayModes: ["fullscreen", "inline"],
    preferredDisplayMode: "fullscreen",
  },
};

server.registerResource(
  "海马体居委会",
  APP_URI,
  {
    title: "海马体居委会",
    description: "极简手写风微信日报/周报、招聘邮件中转台、可视化邮箱绑定与统一日程看板",
    mimeType: RESOURCE_MIME_TYPE,
    ...(TOOL_ICONS ? { icons: TOOL_ICONS } : {}),
    _meta: RESOURCE_META,
  },
  async (uri) => {
    const html = fs.readFileSync(APP_HTML_PATH, "utf8");
    return {
      contents: [
        {
          uri: uri.href,
          mimeType: RESOURCE_MIME_TYPE,
          text: html,
          _meta: RESOURCE_META,
        },
      ],
    };
  }
);

// Primary Entrypoint Tool: persistent sidebar in Antigravity (global + aux_pane) & OpenAI Codex Desktop (global + thread)
server.registerTool(
  "open_newsstand",
  {
    title: "海马体居委会",
    description:
      "打开常驻「海马体居委会」统一 AI 助手看板：阅读极简手写风微信日报/周报、查看并处理实时监测到的重要邮件、可视化绑定邮箱与管理屏蔽规则，并在同屏管理群聊/私聊/邮件三源日程 Deadline。",
    inputSchema: {
      report_id: z.string().optional().describe("可选：指定打开某一期报告 ID"),
    },
    ...(TOOL_ICONS ? { icons: TOOL_ICONS } : {}),
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      "com.google.antigravity/ui": {
        entrypoints: [
          { type: "global", title: "海马体居委会" },
          { type: "aux_pane", title: "海马体居委会" },
        ],
      },
      "openai/ui": {
        entrypoints: [
          { type: "global", header: { enabled: true } },
          { type: "thread" },
        ],
      },
    },
  },
  async (args = {}) => {
    const payload = getFullPayload(args?.report_id || null);
    const active = payload.activeReport;
    const fresh = payload.freshness;
    const lines = [
      "已打开「海马体居委会」常驻看板。",
      `- 已收录报告：${payload.stats.reportCount} 期（日报 ${payload.stats.dailyCount} / 周报 ${payload.stats.weeklyCount}）`,
      `- 当前展示：${active ? `${active.title}（${active.rangeText}）` : "暂无报告"}`,
      `- 待处理邮件：${payload.stats.pendingMails} 封（已绑邮箱 ${payload.mail.config.mailboxes.length} 个）`,
      `- 进行中日程/DDL：${payload.stats.pendingSchedules} 项`,
    ];
    if (fresh?.missingDailyDate) {
      lines.push(
        `- ⏰ 漏跑提示：昨日（${fresh.missingDailyDate} ${fresh.yesterdayWeekday}）日报尚未生成，可直接补跑 --date ${fresh.missingDailyDate}。`
      );
    } else if (fresh?.yesterdayInFlight) {
      lines.push(`- ⏳ 昨日（${fresh.yesterday} ${fresh.yesterdayWeekday}）日报正在生成中。`);
    }
    return {
      content: [{ type: "text", text: lines.join("\n") }],
      structuredContent: payload,
    };
  }
);

// Model Tool: sync newly generated wechat-summary reports & ingest schedules
server.registerTool(
  "sync_reports_and_schedules",
  {
    title: "同步新报告并更新日程看板",
    description:
      "扫描本地 wechat-summary 归档目录中最新生成的日报/周报 report.json，自动把「值得跟进」与「与我相关」日程写入持久化日程库并同步 schedules.md。",
    inputSchema: {},
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async () => {
    const payload = getFullPayload(null);
    const summary = {
      synced_reports: payload.syncInfo.syncedReports,
      new_schedules: payload.syncInfo.newSchedules,
      total_reports: payload.stats.reportCount,
      pending_schedules: payload.schedules.filter((s) => s.status === "pending"),
      schedules_md: payload.stats.schedulesMdPath,
      freshness: payload.freshness,
    };
    const textLines = [
      `同步完成：新收录报告 ${summary.synced_reports} 份，新增日程 ${summary.new_schedules} 项。`,
      `当前进行中日程共 ${summary.pending_schedules.length} 项（已同步至 ${summary.schedules_md}）。`,
    ];
    if (payload.freshness?.missingDailyDate) {
      textLines.push(
        `⏰ 提示：昨日（${payload.freshness.missingDailyDate} ${payload.freshness.yesterdayWeekday}）日报尚未生成，可直接补跑 --date ${payload.freshness.missingDailyDate}。`
      );
    }
    return {
      content: [{ type: "text", text: textLines.join("\n") }],
      structuredContent: summary,
    };
  }
);

// Model Tool: read-only email watch check
server.registerTool(
  "check_mail_watch",
  {
    title: "只读巡检已绑定邮箱（同步招聘/重要邮件与日程）",
    description:
      "执行本地只读 IMAP 邮件巡检（不会标记已读、不会发送或删除任何邮件，绝不返回授权码），自动过滤推广广告与已拉黑发件人，将命中邮件写入看板并在面试/笔试/Offer 时自动生成日程提醒。",
    inputSchema: {
      mailbox_id: z.string().optional().describe("可选：仅巡检指定邮箱 ID"),
      days: z.number().optional().describe("可选：回看天数（1–60）"),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  async (args = {}) => {
    const result = await performMailCheck({
      mailboxId: args.mailbox_id || "",
      days: args.days,
    });
    const textLines = [
      `[${result.checked_at || ""}] 邮件巡检状态：${result.status}`,
      ...(result.message ? [result.message] : []),
      `- 新命中入库：${result.ingested_count || 0} 封`,
      `- 自动创建日程：${result.created_schedules || 0} 项`,
    ];
    if (result.ledger_updated) {
      textLines.push(`- 已同步本地台账：新增 ${result.ledger_added} 行`);
    }
    return {
      content: [{ type: "text", text: textLines.join("\n") }],
      structuredContent: result,
    };
  }
);

// Model Tool: manage mail hits and ignore rules (never exposes secrets)
server.registerTool(
  "manage_mail_hub",
  {
    title: "管理邮件命中记录与拉黑规则",
    description:
      "查询邮件中转台命中记录、标记已处理/已忽略、推送到日程看板，或维护永久拉黑发件人/域名（不涉及任何授权码）。",
    inputSchema: {
      action: z.enum([
        "status",
        "list_hits",
        "mark_handled",
        "mark_ignored",
        "promote_to_schedule",
        "ignore_sender",
        "add_rule",
        "remove_rule",
      ]),
      id: z.number().optional(),
      status: z.enum(["all", "new", "handled", "ignored"]).optional(),
      pattern: z.string().optional(),
      note: z.string().optional(),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
  },
  async (args) => {
    if (args.action === "status") {
      const bundle = { ...store.getMailBundle(), config: getPublicMailConfig() };
      return {
        content: [{ type: "text", text: JSON.stringify(bundle, null, 2) }],
        structuredContent: bundle,
      };
    }
    if (args.action === "list_hits") {
      const hits = store.listMailHits(args.status || "all");
      return {
        content: [{ type: "text", text: JSON.stringify(hits, null, 2) }],
        structuredContent: { hits },
      };
    }
    if (args.action === "mark_handled" || args.action === "mark_ignored") {
      const next = args.action === "mark_handled" ? "handled" : "ignored";
      const updated = store.updateMailStatus(args.id, next);
      return {
        content: [{ type: "text", text: updated ? `已标记邮件 #${args.id} 为 ${next}` : `未找到邮件 #${args.id}` }],
        structuredContent: { mail: updated },
      };
    }
    if (args.action === "promote_to_schedule") {
      const res = store.promoteMailToSchedule(args.id);
      return {
        content: [{ type: "text", text: res ? `已加入日程：${res.schedule.title}` : `未找到邮件 #${args.id}` }],
        structuredContent: res || {},
      };
    }
    if (args.action === "ignore_sender") {
      const res = store.ignoreSenderByMailId(args.id, args.pattern || "");
      if (res) persistIgnoredRulesToConfig();
      return {
        content: [
          {
            type: "text",
            text: res ? `已永久拉黑 ${res.pattern}，并忽略历史命中 ${res.ignoredCount} 封。` : `未找到邮件 #${args.id}`,
          },
        ],
        structuredContent: res || {},
      };
    }
    if (args.action === "add_rule") {
      const norm = store.addIgnoredRule(args.pattern, args.note || "");
      if (norm) persistIgnoredRulesToConfig();
      return {
        content: [{ type: "text", text: norm ? `已加入永久拉黑：${norm}` : "拉黑规则不能为空" }],
        structuredContent: { pattern: norm },
      };
    }
    const ok = store.removeIgnoredRule(args.pattern);
    if (ok) {
      const cfg = loadMailConfig();
      const target = String(args.pattern || "").trim().toLowerCase();
      cfg.ignored_senders = (cfg.ignored_senders || []).filter((x) => x !== target);
      saveMailConfig(cfg);
    }
    return {
      content: [{ type: "text", text: ok ? `已移除拉黑规则：${args.pattern}` : `未找到规则：${args.pattern}` }],
      structuredContent: { removed: ok },
    };
  }
);

// Model Tool: manage_schedule
server.registerTool(
  "manage_schedule",
  {
    title: "管理微信日程与 Deadline",
    description: "查询、添加、修改、勾选完成或删除「海马体居委会」看板中的日程与 Deadline。",
    inputSchema: {
      action: z.enum(["list", "add", "update", "toggle", "delete"]),
      id: z.number().optional(),
      status: z.enum(["all", "pending", "done", "cancelled"]).optional(),
      title: z.string().optional(),
      kind: z.enum(["deadline", "event", "todo"]).optional(),
      due_at: z.string().nullable().optional(),
      due_display: z.string().optional(),
      priority: z.enum(["high", "medium", "low"]).optional(),
      owner: z.string().optional(),
      source_group: z.string().optional(),
      notes: z.string().optional(),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
  },
  async (args) => {
    if (args.action === "list") {
      const list = store.listSchedules(args.status || "all");
      return {
        content: [{ type: "text", text: JSON.stringify(list, null, 2) }],
        structuredContent: { schedules: list },
      };
    }
    if (args.action === "delete") {
      const ok = store.deleteSchedule(args.id);
      return {
        content: [{ type: "text", text: ok ? `已删除日程 #${args.id}` : `未找到日程 #${args.id}` }],
        structuredContent: { deleted: ok, id: args.id },
      };
    }
    if (args.action === "toggle") {
      const target = args.status && args.status !== "all" ? args.status : null;
      const updated = store.toggleSchedule(args.id, target);
      return {
        content: [
          {
            type: "text",
            text: updated ? `已更新「${updated.title}」状态为 ${updated.status}` : `未找到日程 #${args.id}`,
          },
        ],
        structuredContent: { schedule: updated },
      };
    }
    const existing = args.id ? store.listSchedules("all").find((s) => s.id === args.id) : null;
    const merged = existing
      ? {
          id: existing.id,
          title: args.title ?? existing.title,
          kind: args.kind ?? existing.kind,
          due_at: args.due_at !== undefined ? args.due_at : existing.due_at,
          due_display: args.due_display ?? existing.due_display,
          priority: args.priority ?? existing.priority,
          status: args.status && args.status !== "all" ? args.status : existing.status,
          owner: args.owner ?? existing.owner,
          source_group: args.source_group ?? existing.source_group,
          notes: args.notes ?? existing.notes,
        }
      : args;
    const res = store.upsertSchedule(merged);
    return {
      content: [
        {
          type: "text",
          text: `${res.duplicate ? "已更新已有日程" : "已保存日程"}：${res.schedule.title}（#${res.schedule.id}）`,
        },
      ],
      structuredContent: res,
    };
  }
);

// Model Tool: get_private_chats (read-only 1-on-1 chat scan for appointments & deadlines)
server.registerTool(
  "get_private_chats",
  {
    title: "只读读取1对1私聊（用于提取日程约定）",
    description:
      "从本地已解密的只读微信库中读取指定时间窗内的 1 对 1 私聊对话（自动排除群聊和公众号），供 AI 识别与他人的日期约定、见面/会议安排和未完成承诺，并写入右侧日程看板。",
    inputSchema: {
      since: z.string().optional().describe("起始日期（含），如 2026-12-21"),
      until: z.string().optional().describe("截止日期（不含），如 2026-12-22"),
      days: z.number().optional().describe("未传 since 时回看天数（默认 1）"),
      max_chats: z.number().optional().describe("最多返回私聊人数（默认 40）"),
      max_msgs: z.number().optional().describe("每人最多返回消息条数（默认 80）"),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async (args = {}) => {
    const pyBin = resolvePythonBin();
    const cliArgs = [PRIVATE_CHAT_SCRIPT];
    if (args.since) cliArgs.push("--since", args.since);
    if (args.until) cliArgs.push("--until", args.until);
    if (args.days !== undefined) cliArgs.push("--days", String(args.days));
    if (args.max_chats !== undefined) cliArgs.push("--max-chats", String(args.max_chats));
    if (args.max_msgs !== undefined) cliArgs.push("--max-msgs", String(args.max_msgs));

    try {
      const { stdout } = await execFileAsync(pyBin, cliArgs, {
        maxBuffer: 8 * 1024 * 1024,
        windowsHide: true,
        env: {
          ...process.env,
          PYTHONIOENCODING: "utf-8",
          WECHAT_DECRYPT_DIR: DECRYPT_DIR,
        },
      });
      const data = JSON.parse(stdout);
      if (!data.ok) {
        return {
          isError: true,
          content: [{ type: "text", text: data.error || "无法读取本地私聊库" }],
          structuredContent: data,
        };
      }
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: `读取私聊失败：${err?.stderr || err?.message || err}` }],
      };
    }
  }
);

// ================= App-only tools (UI interactive RPCs — bypasses model!) =================
const APP_ONLY = { ui: { visibility: ["app"] } };

server.registerTool(
  "ui_load",
  {
    title: "加载看板状态",
    description: "App 内部切换报告或刷新状态",
    inputSchema: { report_id: z.string().optional() },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    _meta: APP_ONLY,
  },
  async (args = {}) => dispatchUiTool("ui_load", args)
);

server.registerTool(
  "ui_toggle_schedule",
  {
    title: "切换日程完成状态",
    description: "App 内部勾选日程",
    inputSchema: {
      id: z.number(),
      status: z.enum(["pending", "done", "cancelled"]).optional(),
      active_report_id: z.string().optional(),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    _meta: APP_ONLY,
  },
  async (args) => dispatchUiTool("ui_toggle_schedule", args)
);

server.registerTool(
  "ui_save_schedule",
  {
    title: "新增或保存日程",
    description: "App 内部新增或修改日程",
    inputSchema: {
      id: z.number().optional(),
      title: z.string(),
      kind: z.enum(["deadline", "event", "todo"]).optional(),
      due_at: z.string().nullable().optional(),
      due_display: z.string().optional(),
      priority: z.enum(["high", "medium", "low"]).optional(),
      owner: z.string().optional(),
      source_group: z.string().optional(),
      notes: z.string().optional(),
      active_report_id: z.string().optional(),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    _meta: APP_ONLY,
  },
  async (args) => dispatchUiTool("ui_save_schedule", args)
);

server.registerTool(
  "ui_delete_schedule",
  {
    title: "删除日程",
    description: "App 内部删除日程",
    inputSchema: {
      id: z.number(),
      active_report_id: z.string().optional(),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: false,
    },
    _meta: APP_ONLY,
  },
  async (args) => dispatchUiTool("ui_delete_schedule", args)
);

server.registerTool(
  "ui_export_ics",
  {
    title: "导出日历 ICS",
    description: "App 内部导出 .ics 文件",
    inputSchema: {},
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    _meta: APP_ONLY,
  },
  async (args = {}) => dispatchUiTool("ui_export_ics", args)
);

server.registerTool(
  "ui_check_mail",
  {
    title: "立即查邮件",
    description: "App 内部触发只读 IMAP 巡检",
    inputSchema: {
      mailbox_id: z.string().optional(),
      days: z.number().optional(),
      active_report_id: z.string().optional(),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    _meta: APP_ONLY,
  },
  async (args = {}) => dispatchUiTool("ui_check_mail", args)
);

server.registerTool(
  "ui_mail_action",
  {
    title: "操作邮件条目",
    description: "App 内部标记已处理/忽略、加入日程或拉黑发件人",
    inputSchema: {
      action: z.enum(["set_status", "promote", "ignore_sender"]),
      id: z.number(),
      status: z.enum(["new", "handled", "ignored"]).optional(),
      pattern: z.string().optional(),
      active_report_id: z.string().optional(),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    _meta: APP_ONLY,
  },
  async (args) => dispatchUiTool("ui_mail_action", args)
);

// App-only: secrets sent straight from UI -> stdin -> Windows DPAPI (model never sees them!)
server.registerTool(
  "ui_save_mailbox",
  {
    title: "绑定或更新邮箱",
    description: "App 内部直接加密保存邮箱配置与 IMAP 授权码",
    inputSchema: {
      id: z.string().optional(),
      label: z.string(),
      user: z.string(),
      host: z.string(),
      port: z.number().optional(),
      preset: z.string().optional(),
      imap_id: z.boolean().optional(),
      enabled: z.boolean().optional(),
      secret: z.string().optional(),
      test_after_save: z.boolean().optional(),
      active_report_id: z.string().optional(),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    _meta: APP_ONLY,
  },
  async (args) => dispatchUiTool("ui_save_mailbox", args)
);

server.registerTool(
  "ui_test_mailbox",
  {
    title: "测试邮箱连接",
    description: "App 内部只读测试 IMAP 连通性",
    inputSchema: {
      id: z.string(),
      active_report_id: z.string().optional(),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    _meta: APP_ONLY,
  },
  async (args) => dispatchUiTool("ui_test_mailbox", args)
);

server.registerTool(
  "ui_delete_mailbox",
  {
    title: "解绑邮箱",
    description: "App 内部移除邮箱配置（可选删除本地 DPAPI 授权码）",
    inputSchema: {
      id: z.string(),
      delete_secret: z.boolean().optional(),
      active_report_id: z.string().optional(),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: false,
    },
    _meta: APP_ONLY,
  },
  async (args) => dispatchUiTool("ui_delete_mailbox", args)
);

server.registerTool(
  "ui_save_mail_settings",
  {
    title: "保存邮件过滤与自动巡检设置",
    description: "App 内部更新过滤模式、垃圾箱开关、轮询间隔、回看天数、拉黑规则与可选台账路径",
    inputSchema: {
      mode: z.enum(["digest", "recruit_only"]).optional(),
      scan_junk: z.boolean().optional(),
      auto_poll_minutes: z.number().optional(),
      default_lookback_days: z.number().optional(),
      ledger_md_path: z.string().optional(),
      add_ignored: z.string().optional(),
      remove_ignored: z.string().optional(),
      extra_keywords: z.array(z.string()).optional(),
      active_report_id: z.string().optional(),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    _meta: APP_ONLY,
  },
  async (args) => dispatchUiTool("ui_save_mail_settings", args)
);

// Preserve `icons` on `open_newsstand` in `tools/list` (older McpServer.registerTool drops `icons`)
if (TOOL_ICONS && server.server?._requestHandlers?.has("tools/list")) {
  const origListTools = server.server._requestHandlers.get("tools/list");
  server.server._requestHandlers.set("tools/list", async (request, extra) => {
    const res = await origListTools(request, extra);
    if (res && Array.isArray(res.tools)) {
      res.tools = res.tools.map((tool) =>
        tool.name === "open_newsstand" && !tool.icons ? { ...tool, icons: TOOL_ICONS } : tool
      );
    }
    return res;
  });
}

function shutdown() {
  closeRuntime();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

const transport = new StdioServerTransport();
await server.connect(transport);
