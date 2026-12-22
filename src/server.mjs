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
import { NewsstandStore } from "./store.mjs";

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

const APP_URI = "ui://wechat-newsstand/app.html";
const APP_HTML_PATH =
  process.env.WECHAT_NEWSSTAND_APP_HTML ||
  path.join(PLUGIN_ROOT, "dist", "app.html");

function parseDataDir() {
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg.startsWith("--data-dir=")) return arg.slice("--data-dir=".length);
    if (arg === "--data-dir" && process.argv[i + 1]) return process.argv[i + 1];
  }
  return path.join(PLUGIN_ROOT, "data");
}

const DATA_DIR = parseDataDir();
const store = new NewsstandStore(DATA_DIR);

try {
  store.syncReportsAndIngestSchedules();
} catch (err) {
  console.error("[wechat-newsstand] initial sync error:", err);
}

const server = new McpServer(
  { name: "wechat-newsstand-hub", version: "1.0.0" },
  { capabilities: { resources: {}, tools: {} } }
);

const RESOURCE_META = {
  ui: {
    prefersBorder: false,
    csp: {
      resourceDomains: ["https://cdn.jsdelivr.net"],
    },
  },
};

server.registerResource(
  "微信日报与日程报亭",
  APP_URI,
  {
    title: "微信日报与日程",
    description: "极简手写风微信日报/周报阅读器与日程 Deadline 看板",
    mimeType: RESOURCE_MIME_TYPE,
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

// Primary Entrypoint Tool: persistent left sidebar (global) + right side pane (aux_pane)
server.registerTool(
  "open_newsstand",
  {
    title: "微信日报与日程",
    description:
      "打开常驻「微信日报与日程」插件面板：以极简手写风阅读所有历史微信日报/周报，并在同屏管理自动抽取的群聊与私聊日程 Deadline。",
    inputSchema: {
      report_id: z.string().optional().describe("可选：指定打开某一期报告 ID"),
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      "com.google.antigravity/ui": {
        entrypoints: [
          { type: "global", title: "微信日报与日程" },
          { type: "aux_pane", title: "微信日报与日程" },
        ],
      },
    },
  },
  async (args = {}) => {
    const payload = store.getReportDetail(args?.report_id || null);
    const active = payload.activeReport;
    const lines = [
      "已打开「微信日报与日程」常驻看板。",
      `- 已收录报告：${payload.stats.reportCount} 期（日报 ${payload.stats.dailyCount} / 周报 ${payload.stats.weeklyCount}）`,
      `- 当前展示：${active ? `${active.title}（${active.rangeText}）` : "暂无报告"}`,
      `- 进行中日程/DDL：${payload.stats.pendingSchedules} 项`,
    ];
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
  },
  async () => {
    const payload = store.getReportDetail(null);
    const summary = {
      synced_reports: payload.syncInfo.syncedReports,
      new_schedules: payload.syncInfo.newSchedules,
      total_reports: payload.stats.reportCount,
      pending_schedules: payload.schedules.filter((s) => s.status === "pending"),
      schedules_md: payload.stats.schedulesMdPath,
    };
    return {
      content: [
        {
          type: "text",
          text: [
            `同步完成：新收录报告 ${summary.synced_reports} 份，新增日程 ${summary.new_schedules} 项。`,
            `当前进行中日程共 ${summary.pending_schedules.length} 项（已同步至 ${summary.schedules_md}）。`,
          ].join("\n"),
        },
      ],
      structuredContent: summary,
    };
  }
);

// Model Tool: manage_schedule
server.registerTool(
  "manage_schedule",
  {
    title: "管理微信日程与 Deadline",
    description: "查询、添加、修改、勾选完成或删除「微信日报与日程」看板中的日程与 Deadline。",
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

// ================= App-only tools (UI interactive RPCs) =================
const APP_ONLY = { ui: { visibility: ["app"] } };

server.registerTool(
  "ui_load",
  {
    title: "加载看板状态",
    description: "App 内部切换报告或刷新状态",
    inputSchema: { report_id: z.string().optional() },
    _meta: APP_ONLY,
  },
  async (args = {}) => {
    const payload = store.getReportDetail(args?.report_id || null);
    return {
      content: [{ type: "text", text: "ok" }],
      structuredContent: payload,
    };
  }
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
    _meta: APP_ONLY,
  },
  async (args) => {
    store.toggleSchedule(args.id, args.status || null);
    return {
      content: [{ type: "text", text: "ok" }],
      structuredContent: store.getReportDetail(args.active_report_id || null),
    };
  }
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
    _meta: APP_ONLY,
  },
  async (args) => {
    store.upsertSchedule(args);
    return {
      content: [{ type: "text", text: "ok" }],
      structuredContent: store.getReportDetail(args.active_report_id || null),
    };
  }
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
    _meta: APP_ONLY,
  },
  async (args) => {
    store.deleteSchedule(args.id);
    return {
      content: [{ type: "text", text: "ok" }],
      structuredContent: store.getReportDetail(args.active_report_id || null),
    };
  }
);

server.registerTool(
  "ui_export_ics",
  {
    title: "导出日历 ICS",
    description: "App 内部导出 .ics 文件",
    inputSchema: {},
    _meta: APP_ONLY,
  },
  async () => {
    const res = store.exportIcs();
    return {
      content: [{ type: "text", text: res.savedPath }],
      structuredContent: res,
    };
  }
);

function shutdown() {
  try {
    store.close();
  } catch {
    // ignore
  }
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

const transport = new StdioServerTransport();
await server.connect(transport);
