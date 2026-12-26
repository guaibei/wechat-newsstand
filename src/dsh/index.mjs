import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHubRuntime, resolveDefaultDataDir } from "../hub-core.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PARENT_DIR = path.resolve(__dirname, "..");
// When bundled into <pkg>/lib/index.js, __dirname is <pkg>/lib and ".." is <pkg>.
// When imported directly from <pkg>/src/dsh/index.mjs during development, resolve "<pkg>".
const PLUGIN_ROOT =
  path.basename(__dirname) === "dsh" && path.basename(PARENT_DIR) === "src"
    ? path.resolve(__dirname, "..", "..")
    : PARENT_DIR;

const APP_HTML_PATH =
  process.env.WECHAT_NEWSSTAND_APP_HTML || path.join(PLUGIN_ROOT, "dist", "app.html");

const APP_ROUTE_PATH = "/api/wechat-newsstand/app";
const RPC_ROUTE_PATH = "/api/wechat-newsstand/rpc";
const TRANSPORT_BOOTSTRAP =
  '<script>window.__NEWSSTAND_TRANSPORT__="http";window.__NEWSSTAND_RPC_URL__="/api/wechat-newsstand/rpc";</script>';

export const name = "wechat-newsstand";
export const inject = ["connection"];

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function injectTransportBootstrap(html) {
  const headMatch = html.match(/<head(?:\s[^>]*)?>/i);
  if (headMatch && headMatch.index !== undefined) {
    const insertAt = headMatch.index + headMatch[0].length;
    return `${html.slice(0, insertAt)}\n${TRANSPORT_BOOTSTRAP}${html.slice(insertAt)}`;
  }
  return `${TRANSPORT_BOOTSTRAP}\n${html}`;
}

function renderMissingBundleHtml() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>海马体居委会 · 未构建</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: #f8f9fb; color: #2c313a; padding: 32px; line-height: 1.65; }
    .card { max-width: 560px; margin: 40px auto; background: #ffffff; border: 1px solid #e5e8ef; border-radius: 16px; padding: 24px 28px; box-shadow: 0 4px 16px rgba(44, 49, 58, 0.04); }
    h1 { font-size: 18px; margin: 0 0 12px; color: #2c313a; }
    p { margin: 8px 0; color: #565e6d; font-size: 14px; }
    code { background: #f4f6f9; color: #2c313a; padding: 2px 6px; border-radius: 6px; font-size: 12.5px; word-break: break-all; }
  </style>
</head>
<body>
  <div class="card">
    <h1>海马体居委会前端资源尚未构建</h1>
    <p>未找到 <code>dist/app.html</code>（期望路径：<code>${escapeHtml(APP_HTML_PATH)}</code>）。</p>
    <p>请在插件根目录执行 <code>npm run build</code> 构建前端与插件产物后，重启或重载 DeepSeek Harness。</p>
  </div>
</body>
</html>`;
}

function registerFetchRoute(ctx, routeConfig, label) {
  ctx.effect(() => {
    const dispose = ctx.connection.fetch.register(routeConfig);
    return typeof dispose === "function" ? dispose : undefined;
  }, label);
}

export function apply(ctx, config = {}) {
  const dataDir = config?.dataDir || resolveDefaultDataDir([]);
  const hub = createHubRuntime({ dataDir });

  ctx.effect(() => () => {
    hub.close();
  }, "wechat-newsstand: runtime cleanup");

  registerFetchRoute(
    ctx,
    {
      path: APP_ROUTE_PATH,
      methods: ["GET", "HEAD"],
      requestBody: "buffered",
      fetch: async (request) => {
        const isHead = request?.method?.toUpperCase() === "HEAD";
        if (!fs.existsSync(APP_HTML_PATH)) {
          return new Response(isHead ? null : renderMissingBundleHtml(), {
            status: 503,
            headers: {
              "content-type": "text/html; charset=utf-8",
              "cache-control": "no-store",
            },
          });
        }
        try {
          const rawHtml = fs.readFileSync(APP_HTML_PATH, "utf8");
          const html = injectTransportBootstrap(rawHtml);
          return new Response(isHead ? null : html, {
            status: 200,
            headers: {
              "content-type": "text/html; charset=utf-8",
              "cache-control": "no-store",
            },
          });
        } catch (err) {
          return new Response(
            isHead ? null : `Failed to load wechat-newsstand UI: ${String(err?.message || err)}`,
            {
              status: 500,
              headers: {
                "content-type": "text/plain; charset=utf-8",
                "cache-control": "no-store",
              },
            }
          );
        }
      },
    },
    "wechat-newsstand: app route"
  );

  registerFetchRoute(
    ctx,
    {
      path: RPC_ROUTE_PATH,
      methods: ["POST"],
      requestBody: "buffered",
      fetch: async (request) => {
        try {
          const payload = await request.json();
          const toolName = typeof payload?.name === "string" ? payload.name.trim() : "";
          const args =
            payload?.arguments &&
            typeof payload.arguments === "object" &&
            !Array.isArray(payload.arguments)
              ? payload.arguments
              : {};

          if (!toolName) {
            return Response.json(
              {
                isError: true,
                content: [{ type: "text", text: "Missing RPC tool name" }],
              },
              {
                status: 200,
                headers: { "cache-control": "no-store" },
              }
            );
          }

          const result = await hub.dispatchUiTool(toolName, args);
          return Response.json(result, {
            status: 200,
            headers: { "cache-control": "no-store" },
          });
        } catch (err) {
          return Response.json(
            {
              isError: true,
              content: [{ type: "text", text: String(err?.message || err) }],
            },
            {
              status: 200,
              headers: { "cache-control": "no-store" },
            }
          );
        }
      },
    },
    "wechat-newsstand: rpc route"
  );
}
