import { createRequire as __dshCreateRequire } from "node:module"; const require = __dshCreateRequire(import.meta.url);

// src/dsh/index.mjs
import fs3 from "node:fs";
import path4 from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";

// src/hub-core.mjs
import os3 from "node:os";
import path3 from "node:path";

// src/store.mjs
import fs2 from "node:fs";
import os2 from "node:os";
import path2 from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";

// src/mail.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
var execFileAsync = promisify(execFile);
var __dirname = path.dirname(fileURLToPath(import.meta.url));
var PLUGIN_ROOT = path.resolve(__dirname, "..");
var CHECK_MAIL_SCRIPT = path.join(PLUGIN_ROOT, "scripts", "check_mail.py");
var MAIL_CONFIG_PATH = process.env.WECHAT_NEWSSTAND_MAIL_CONFIG || path.join(os.homedir(), ".intern-mail-watch", "mailboxes.json");
var MAIL_CONFIG_DIR = path.dirname(MAIL_CONFIG_PATH);
var MAIL_PRESETS = [
  {
    id: "qq",
    name: "QQ \u90AE\u7BB1",
    host: "imap.qq.com",
    port: 993,
    imap_id: false,
    hint: "\u767B\u5F55 mail.qq.com \u2192 \u8BBE\u7F6E \u2192 \u8D26\u53F7 \u2192 \u5F00\u542F IMAP/SMTP \u670D\u52A1 \u2192 \u751F\u6210 16 \u4F4D\u6388\u6743\u7801\u3002"
  },
  {
    id: "qiye163",
    name: "\u7F51\u6613\u4F01\u4E1A\u90AE / \u9AD8\u6821\u90AE\u7BB1",
    host: "imaphz.qiye.163.com",
    port: 993,
    imap_id: true,
    hint: "\u767B\u5F55\u7F51\u9875\u7248\u4F01\u4E1A\u90AE \u2192 \u8BBE\u7F6E \u2192 \u8D26\u53F7\u4E0E\u5B89\u5168 \u2192 \u5BA2\u6237\u7AEF \u2192 \u751F\u6210\u6388\u6743\u7801\uFF08\u52FF\u586B\u7F51\u9875\u767B\u5F55\u5BC6\u7801\uFF09\u3002"
  },
  {
    id: "163",
    name: "\u7F51\u6613 163 \u90AE\u7BB1",
    host: "imap.163.com",
    port: 993,
    imap_id: true,
    hint: "\u767B\u5F55 mail.163.com \u2192 \u8BBE\u7F6E \u2192 POP3/SMTP/IMAP \u2192 \u5F00\u542F IMAP \u2192 \u65B0\u589E\u6388\u6743\u5BC6\u7801\u3002"
  },
  {
    id: "126",
    name: "\u7F51\u6613 126 \u90AE\u7BB1",
    host: "imap.126.com",
    port: 993,
    imap_id: true,
    hint: "\u767B\u5F55 mail.126.com \u2192 \u8BBE\u7F6E \u2192 POP3/SMTP/IMAP \u2192 \u5F00\u542F IMAP \u2192 \u65B0\u589E\u6388\u6743\u5BC6\u7801\u3002"
  },
  {
    id: "gmail",
    name: "Gmail",
    host: "imap.gmail.com",
    port: 993,
    imap_id: false,
    hint: "\u5F00\u542F Google \u4E24\u6B65\u9A8C\u8BC1 \u2192 \u5B89\u5168\u6027 \u2192 \u751F\u6210 16 \u4F4D\u300C\u5E94\u7528\u4E13\u7528\u5BC6\u7801\u300D\u3002"
  },
  {
    id: "outlook",
    name: "Outlook / Hotmail",
    host: "outlook.office365.com",
    port: 993,
    imap_id: false,
    hint: "\u786E\u8BA4\u8D26\u6237\u5DF2\u5F00\u542F IMAP \u8BBF\u95EE\uFF0C\u82E5\u5F00\u542F\u53CC\u91CD\u9A8C\u8BC1\u8BF7\u4F7F\u7528\u5E94\u7528\u4E13\u7528\u5BC6\u7801\u3002"
  },
  {
    id: "custom",
    name: "\u81EA\u5B9A\u4E49 IMAP",
    host: "",
    port: 993,
    imap_id: false,
    hint: "\u586B\u5199\u90AE\u7BB1\u670D\u52A1\u5546\u63D0\u4F9B\u7684 IMAP SSL \u670D\u52A1\u5668\u5730\u5740\u3001\u7AEF\u53E3\uFF08\u901A\u5E38 993\uFF09\u4E0E\u6388\u6743\u7801\u3002"
  }
];
var DEFAULT_IGNORED_SENDERS = [
  "noreply@github.com",
  "notifications@github.com",
  "no-reply@leetcode.com",
  "10000@qq.com"
];
var ID_RE = /^[a-z0-9_-]{1,24}$/;
function sanitizeMailboxId(raw, fallback = "mail") {
  const cleaned = String(raw || "").toLowerCase().replace(/[^a-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 24);
  if (cleaned && ID_RE.test(cleaned)) return cleaned;
  const fb = String(fallback || "mail").toLowerCase().replace(/[^a-z0-9_-]+/g, "_").slice(0, 20);
  return fb || `mail_${Date.now().toString(36).slice(-5)}`;
}
function extractSenderDisplay(sender) {
  const s = String(sender || "").trim();
  if (!s) return "\u672A\u77E5\u53D1\u4EF6\u4EBA";
  const m = s.match(/^\s*"?([^"<]+?)"?\s*<[^>]+>\s*$/);
  if (m && m[1].trim()) return m[1].trim();
  const em = s.match(/<([^>]+)>/);
  if (em) return em[1].trim();
  return s;
}
function extractSenderDomainOrEmail(sender) {
  const s = String(sender || "").trim().toLowerCase();
  const emMatch = s.match(/<([^>\s]+@[^>\s]+)>/);
  const addr = emMatch ? emMatch[1] : s.match(/[^\s"'<>]+@[^\s"'<>]+/)?.[0] || "";
  if (!addr) return s.slice(0, 64);
  const [local, domain] = addr.split("@");
  if (!domain) return addr;
  const shared = [
    "qq.com",
    "163.com",
    "126.com",
    "gmail.com",
    "outlook.com",
    "hotmail.com",
    "foxmail.com",
    "sina.com",
    "sohu.com",
    "icloud.com",
    "yahoo.com"
  ];
  if (shared.some((d) => domain === d || domain.endsWith(`.${d}`))) {
    return `${local}@${domain}`;
  }
  return domain;
}
function defaultConfig() {
  return {
    mailboxes: [],
    mode: "digest",
    scan_junk: false,
    auto_poll_minutes: 30,
    default_lookback_days: 7,
    ignored_senders: [...DEFAULT_IGNORED_SENDERS],
    extra_keywords: [],
    python_bin: "",
    ledger_md_path: ""
  };
}
function loadMailConfig() {
  if (!fs.existsSync(MAIL_CONFIG_PATH)) {
    return defaultConfig();
  }
  try {
    const raw = JSON.parse(fs.readFileSync(MAIL_CONFIG_PATH, "utf8"));
    return {
      ...defaultConfig(),
      ...raw && typeof raw === "object" ? raw : {},
      mode: raw?.mode === "recruit_only" ? "recruit_only" : "digest",
      scan_junk: Boolean(raw?.scan_junk),
      mailboxes: Array.isArray(raw?.mailboxes) ? raw.mailboxes : [],
      ignored_senders: Array.isArray(raw?.ignored_senders) ? [...new Set(raw.ignored_senders.map((x) => String(x).trim().toLowerCase()).filter(Boolean))] : [...DEFAULT_IGNORED_SENDERS],
      extra_keywords: Array.isArray(raw?.extra_keywords) ? [...new Set(raw.extra_keywords.map((x) => String(x).trim()).filter(Boolean))] : []
    };
  } catch {
    return defaultConfig();
  }
}
function saveMailConfig(cfg) {
  fs.mkdirSync(MAIL_CONFIG_DIR, { recursive: true });
  const normalized = {
    mailboxes: Array.isArray(cfg.mailboxes) ? cfg.mailboxes : [],
    mode: cfg.mode === "recruit_only" ? "recruit_only" : "digest",
    scan_junk: Boolean(cfg.scan_junk),
    auto_poll_minutes: Math.max(0, Math.min(1440, Number(cfg.auto_poll_minutes ?? 30) || 0)),
    default_lookback_days: Math.max(1, Math.min(60, Number(cfg.default_lookback_days ?? 7) || 7)),
    ignored_senders: [
      ...new Set((cfg.ignored_senders || []).map((x) => String(x).trim().toLowerCase()).filter(Boolean))
    ],
    extra_keywords: [
      ...new Set((cfg.extra_keywords || []).map((x) => String(x).trim()).filter(Boolean))
    ],
    python_bin: String(cfg.python_bin || "").trim(),
    ledger_md_path: String(cfg.ledger_md_path || "").trim()
  };
  const tmpPath = `${MAIL_CONFIG_PATH}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPath, JSON.stringify(normalized, null, 2) + "\n", "utf8");
  fs.renameSync(tmpPath, MAIL_CONFIG_PATH);
  return normalized;
}
function resolveSecretFilePath(mb) {
  const raw = String(mb?.secret_file || "").trim();
  if (raw) {
    return path.isAbsolute(raw) ? raw : path.join(MAIL_CONFIG_DIR, raw);
  }
  return path.join(MAIL_CONFIG_DIR, `${sanitizeMailboxId(mb?.id)}_auth.dpapi`);
}
function hasMailboxCredential(mb) {
  const envKey = `MAIL_WATCH_SECRET_${String(mb?.id || "").replace(/[^A-Za-z0-9]/g, "_").toUpperCase()}`;
  if (process.env[envKey] && process.env[envKey].trim()) return true;
  if (process.platform === "win32") {
    const sf = resolveSecretFilePath(mb);
    try {
      const st = fs.statSync(sf);
      return st.isFile() && st.size > 0;
    } catch {
      return false;
    }
  }
  return false;
}
function getPublicMailConfig() {
  const cfg = loadMailConfig();
  return {
    configPath: MAIL_CONFIG_PATH,
    platform: process.platform,
    supportsDpapi: process.platform === "win32",
    presets: MAIL_PRESETS,
    mode: cfg.mode,
    scan_junk: cfg.scan_junk,
    auto_poll_minutes: cfg.auto_poll_minutes,
    default_lookback_days: cfg.default_lookback_days,
    ignored_senders: cfg.ignored_senders,
    extra_keywords: cfg.extra_keywords,
    ledger_md_path: cfg.ledger_md_path,
    mailboxes: cfg.mailboxes.map((mb) => ({
      id: mb.id,
      label: mb.label || mb.user || mb.id,
      user: mb.user || "",
      host: mb.host || "",
      port: Number(mb.port || 993),
      preset: mb.preset || "custom",
      imap_id: Boolean(mb.imap_id),
      enabled: mb.enabled !== false,
      extra_folder_hints: Array.isArray(mb.extra_folder_hints) ? mb.extra_folder_hints : ["junk", "spam", "\u5783\u573E"],
      has_secret: hasMailboxCredential(mb),
      env_key: `MAIL_WATCH_SECRET_${String(mb.id || "").replace(/[^A-Za-z0-9]/g, "_").toUpperCase()}`
    }))
  };
}
function saveDpapiSecret(secretFile, plainSecret) {
  if (process.platform !== "win32") {
    throw new Error("\u975E Windows \u73AF\u5883\u8BF7\u4F7F\u7528\u73AF\u5883\u53D8\u91CF MAIL_WATCH_SECRET_<ID> \u63D0\u4F9B\u6388\u6743\u7801\u3002");
  }
  const secret = String(plainSecret || "").trim();
  if (!secret) {
    throw new Error("\u6388\u6743\u7801\u4E0D\u80FD\u4E3A\u7A7A");
  }
  fs.mkdirSync(path.dirname(secretFile), { recursive: true });
  const escapedPath = secretFile.replace(/'/g, "''");
  const psScript = [
    "$ErrorActionPreference = 'Stop'",
    "$raw = [Console]::In.ReadToEnd().TrimEnd([char]13, [char]10)",
    "if ([string]::IsNullOrEmpty($raw)) { throw 'Empty secret' }",
    "$sec = ConvertTo-SecureString -String $raw -AsPlainText -Force",
    `$sec | ConvertFrom-SecureString | Set-Content -LiteralPath '${escapedPath}' -Encoding UTF8`
  ].join("; ");
  return new Promise((resolve, reject) => {
    const child = spawn(
      "powershell",
      ["-NoProfile", "-NonInteractive", "-Command", psScript],
      { windowsHide: true, stdio: ["pipe", "pipe", "pipe"] }
    );
    let stderr = "";
    const timer = setTimeout(() => {
      try {
        child.kill();
      } catch {
      }
      reject(new Error("DPAPI \u52A0\u5BC6\u8D85\u65F6"));
    }, 15e3);
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(`DPAPI \u52A0\u5BC6\u5931\u8D25\uFF1A${stderr.trim() || `exit ${code}`}`));
      } else {
        resolve(secretFile);
      }
    });
    child.stdin.write(secret, "utf8");
    child.stdin.end();
  });
}
function deleteMailboxSecret(mb) {
  const sf = resolveSecretFilePath(mb);
  const rel = path.relative(MAIL_CONFIG_DIR, sf);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return false;
  try {
    if (fs.existsSync(sf)) {
      fs.unlinkSync(sf);
      return true;
    }
  } catch {
  }
  return false;
}
async function resolveMailPython(cfg = null) {
  const conf = cfg || loadMailConfig();
  const candidates = [
    conf.python_bin,
    process.env.WECHAT_NEWSSTAND_PYTHON,
    process.env.WECHAT_DECRYPT_PYTHON
  ].filter(Boolean);
  const decryptDir = process.env.WECHAT_DECRYPT_DIR || path.join(os.homedir(), ".wechat-report", "wechat-decrypt");
  if (process.platform === "win32") {
    candidates.push(path.join(decryptDir, ".venv", "Scripts", "python.exe"));
  } else {
    candidates.push(path.join(decryptDir, ".venv", "bin", "python"));
  }
  for (const cand of candidates) {
    if (cand && fs.existsSync(cand) && !/WindowsApps\\python\.exe$/i.test(cand)) {
      return { bin: cand, argsPrefix: [] };
    }
  }
  if (process.platform === "win32") {
    try {
      const { stdout } = await execFileAsync("where.exe", ["python"], {
        windowsHide: true,
        timeout: 5e3
      });
      const lines = stdout.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && fs.existsSync(l) && !/WindowsApps\\python\.exe$/i.test(l));
      if (lines.length > 0) return { bin: lines[0], argsPrefix: [] };
    } catch {
    }
    try {
      const { stdout } = await execFileAsync("where.exe", ["py"], {
        windowsHide: true,
        timeout: 5e3
      });
      const line = stdout.split(/\r?\n/).map((l) => l.trim()).find(Boolean);
      if (line) return { bin: line, argsPrefix: ["-3"] };
    } catch {
    }
  }
  return { bin: "python3", argsPrefix: [] };
}
async function runCheckMail({
  mailboxId = "",
  testOnly = false,
  dryRun = false,
  days = void 0,
  mode = "",
  scanJunk = void 0,
  extraIgnored = []
} = {}) {
  const cfg = loadMailConfig();
  const py = await resolveMailPython(cfg);
  const cliArgs = [...py.argsPrefix, CHECK_MAIL_SCRIPT, "--config", MAIL_CONFIG_PATH];
  if (mailboxId) cliArgs.push("--mailbox", String(mailboxId));
  if (testOnly) cliArgs.push("--test");
  if (dryRun) cliArgs.push("--dry-run");
  if (mode === "digest" || mode === "recruit_only") cliArgs.push("--mode", mode);
  if (scanJunk === true) cliArgs.push("--scan-junk");
  if (days !== void 0 && Number.isFinite(Number(days))) {
    cliArgs.push("--days", String(Math.max(1, Math.min(60, Number(days)))));
  }
  for (const ig of extraIgnored || []) {
    const v = String(ig || "").trim();
    if (v) cliArgs.push("--ignore", v);
  }
  try {
    const { stdout } = await execFileAsync(py.bin, cliArgs, {
      maxBuffer: 8 * 1024 * 1024,
      timeout: 9e4,
      windowsHide: true,
      env: { ...process.env, PYTHONIOENCODING: "utf-8" }
    });
    const parsed = JSON.parse(stdout);
    return parsed;
  } catch (err) {
    const maybeOut = String(err?.stdout || "").trim();
    if (maybeOut.startsWith("{")) {
      try {
        return JSON.parse(maybeOut);
      } catch {
      }
    }
    return {
      status: "partial_or_error",
      checked_at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 16).replace("T", " "),
      message: `\u90AE\u4EF6\u811A\u672C\u8FD0\u884C\u5931\u8D25\uFF1A${String(err?.stderr || err?.message || err).slice(0, 260)}`,
      mailboxes: [],
      new_hits: []
    };
  }
}
function appendHitsToLedger(ledgerPath, hits) {
  const target = String(ledgerPath || "").trim();
  if (!target || !Array.isArray(hits) || hits.length === 0) return { updated: false, added: 0 };
  if (!fs.existsSync(target)) return { updated: false, added: 0 };
  try {
    const text = fs.readFileSync(target, "utf8");
    const sectionMatch = text.match(/(##\s*三、邮件监测命中记录[^\n]*\n)/);
    if (!sectionMatch) return { updated: false, added: 0 };
    const lines = text.split(/\r?\n/);
    const eol = text.includes("\r\n") ? "\r\n" : "\n";
    const secIdx = lines.findIndex((l) => /^##\s*三、邮件监测命中记录/.test(l));
    if (secIdx < 0) return { updated: false, added: 0 };
    let headerIdx = -1;
    let sepIdx = -1;
    for (let i = secIdx + 1; i < lines.length; i++) {
      if (lines[i].startsWith("## ")) break;
      if (lines[i].trim().startsWith("|") && headerIdx < 0) {
        headerIdx = i;
      } else if (headerIdx >= 0 && /^\|\s*:?-/.test(lines[i].trim())) {
        sepIdx = i;
        break;
      }
    }
    if (headerIdx < 0 || sepIdx < 0) return { updated: false, added: 0 };
    let endIdx = sepIdx + 1;
    const existingRows = [];
    while (endIdx < lines.length && lines[endIdx].trim().startsWith("|")) {
      const rowLine = lines[endIdx];
      if (!/暂无|等待|占位/.test(rowLine)) {
        existingRows.push(rowLine);
      }
      endIdx++;
    }
    const escCell = (v) => String(v || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
    const parseDateKey = (row) => {
      const m = row.match(/^\|\s*([^|]+?)\s*\|/);
      return m ? m[1].trim() : "";
    };
    const recruitCats = /* @__PURE__ */ new Set(["\u9762\u8BD5", "\u7B14\u8BD5\u6D4B\u8BC4", "\u5F55\u7528Offer", "\u8FDB\u5EA6\u901A\u77E5", "\u611F\u8C22\u4FE1\u62D2\u4FE1"]);
    const existingBlob = existingRows.join("\n").toLowerCase();
    let added = 0;
    const nextRows = [...existingRows];
    for (const h of hits) {
      if (!recruitCats.has(String(h.category || ""))) continue;
      const subj = escCell(h.subject || "");
      const dateStr = escCell(h.date || "");
      if (subj && existingBlob.includes(subj.toLowerCase()) && existingBlob.includes(dateStr.toLowerCase())) {
        continue;
      }
      const mbShort = escCell(String(h.mailbox_label || h.mailbox || "").split("(")[0].trim());
      const senderDisp = escCell(h.from || "");
      const cat = escCell(h.category || "\u5176\u4ED6\u62DB\u8058");
      const hints = [];
      if (Array.isArray(h.time_hints) && h.time_hints.length) hints.push(h.time_hints.join(" / "));
      if (Array.isArray(h.meeting_links) && h.meeting_links.length) {
        hints.push(h.meeting_links.map((u) => `[\u94FE\u63A5](${u})`).join(" "));
      }
      const timeCol = hints.length ? escCell(hints.join(" \xB7 ")) : "\u2014";
      nextRows.push(`| ${dateStr} | ${mbShort} | ${senderDisp} | ${cat} | ${subj} | ${timeCol} | \u5F85\u5904\u7406 |`);
      added++;
    }
    if (added === 0) return { updated: false, added: 0 };
    nextRows.sort((a, b) => parseDateKey(b).localeCompare(parseDateKey(a)));
    const updatedLines = [...lines.slice(0, sepIdx + 1), ...nextRows, ...lines.slice(endIdx)];
    fs.writeFileSync(target, updatedLines.join(eol), "utf8");
    return { updated: true, added };
  } catch {
    return { updated: false, added: 0 };
  }
}

// src/store.mjs
var REPORTS_ROOT = process.env.WECHAT_SUMMARY_ROOT || path2.join(os2.homedir(), "Documents", "wechat-summary");
var SCHEDULES_MD_PATH = process.env.WECHAT_NEWSSTAND_SCHEDULES_MD || path2.join(os2.homedir(), ".wechat-report", "schedules.md");
var DEFAULT_OWNER = (process.env.WECHAT_NEWSSTAND_OWNER || "\u6211").trim();
function localTzOffsetString(dateInput = /* @__PURE__ */ new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const pad = (n) => String(n).padStart(2, "0");
  const tzOffsetMin = -d.getTimezoneOffset();
  const sign = tzOffsetMin >= 0 ? "+" : "-";
  const absMin = Math.abs(tzOffsetMin);
  return `${sign}${pad(Math.floor(absMin / 60))}:${pad(absMin % 60)}`;
}
function formatLocalIso(dateInput = /* @__PURE__ */ new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return (/* @__PURE__ */ new Date()).toISOString();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${localTzOffsetString(d)}`;
}
function formatYmdLocal(dateInput = /* @__PURE__ */ new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function weekdayZhShort(dateInput) {
  return ["\u5468\u65E5", "\u5468\u4E00", "\u5468\u4E8C", "\u5468\u4E09", "\u5468\u56DB", "\u5468\u4E94", "\u5468\u516D"][dateInput.getDay()];
}
function isoWeekSlug(dateInput) {
  const d = new Date(Date.UTC(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 864e5 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}
function hasInflightRunDir(period, slug, maxAgeMs = 15 * 60 * 1e3) {
  const periodDir = path2.join(REPORTS_ROOT, period);
  if (!fs2.existsSync(periodDir)) return false;
  const nowMs = Date.now();
  try {
    const entries = fs2.readdirSync(periodDir, { withFileTypes: true });
    for (const ent of entries) {
      if (!ent.isDirectory() || !ent.name.startsWith(`${slug}_`)) continue;
      const runDir = path2.join(periodDir, ent.name);
      const repJson = path2.join(runDir, "report", "report.json");
      if (fs2.existsSync(repJson)) continue;
      let mtimeMs = fs2.statSync(runDir).mtimeMs;
      const repDir = path2.join(runDir, "report");
      if (fs2.existsSync(repDir)) {
        mtimeMs = Math.max(mtimeMs, fs2.statSync(repDir).mtimeMs);
      }
      if (nowMs - mtimeMs < maxAgeMs) return true;
    }
  } catch {
  }
  return false;
}
function parseDueIso(dueText, fallbackYear = (/* @__PURE__ */ new Date()).getFullYear()) {
  const s = String(dueText || "").trim();
  if (!s) return null;
  const tz = localTzOffsetString();
  let m = s.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2}))?/);
  if (m) {
    const pad = (n) => String(n).padStart(2, "0");
    const hh = m[4] ? pad(m[4]) : "18";
    const mm = m[5] ? pad(m[5]) : "00";
    return `${m[1]}-${pad(m[2])}-${pad(m[3])}T${hh}:${mm}:00${tz}`;
  }
  m = s.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*日?(?:\s*(\d{1,2}):(\d{2}))?/);
  if (m) {
    const pad = (n) => String(n).padStart(2, "0");
    const hh = m[3] ? pad(m[3]) : "18";
    const mm = m[4] ? pad(m[4]) : "00";
    return `${fallbackYear}-${pad(m[1])}-${pad(m[2])}T${hh}:${mm}:00${tz}`;
  }
  return null;
}
function inferPriority(text, dueIso) {
  const s = String(text || "");
  if (/截止|DDL|考试|紧急|审核|今日|今天|明天|报名|问卷|答辩|汇报/i.test(s)) return "high";
  if (dueIso) {
    const diffDays = (new Date(dueIso).getTime() - Date.now()) / 864e5;
    if (diffDays <= 5) return "high";
  }
  return "medium";
}
function inferKind(text) {
  const s = String(text || "");
  if (/截止|DDL|前|报名|提交|审核|备案|报销/i.test(s)) return "deadline";
  if (/考试|聚会|聚餐|会议|约|分享会|讲座|出发|集合|活动|面试|答辩/i.test(s)) return "event";
  return "todo";
}
function walkReportJsonFiles(rootDir) {
  const found = [];
  if (!fs2.existsSync(rootDir)) return found;
  function walk(dir, depth = 0) {
    if (depth > 5) return;
    let entries;
    try {
      entries = fs2.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      const full = path2.join(dir, ent.name);
      if (ent.isDirectory()) {
        walk(full, depth + 1);
      } else if (ent.isFile() && ent.name === "report.json") {
        found.push(full);
      }
    }
  }
  walk(rootDir, 0);
  return found;
}
var NewsstandStore = class {
  constructor(dataDir) {
    this.dataDir = dataDir;
    fs2.mkdirSync(dataDir, { recursive: true });
    this.dbPath = path2.join(dataDir, "newsstand.db");
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec("PRAGMA journal_mode = WAL;");
    this.db.exec("PRAGMA busy_timeout = 5000;");
    this._initSchema();
  }
  _initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dedupe_key TEXT UNIQUE,
        title TEXT NOT NULL,
        kind TEXT NOT NULL DEFAULT 'deadline',
        due_at TEXT,
        due_display TEXT NOT NULL DEFAULT '',
        priority TEXT NOT NULL DEFAULT 'medium',
        status TEXT NOT NULL DEFAULT 'pending',
        owner TEXT NOT NULL DEFAULT '',
        source_group TEXT NOT NULL DEFAULT '',
        report_id TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_sched_status ON schedules(status, due_at ASC);

      CREATE TABLE IF NOT EXISTS ingested_reports (
        report_id TEXT PRIMARY KEY,
        file_path TEXT NOT NULL,
        mtime_ms INTEGER NOT NULL,
        ingested_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS mail_hits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dedupe_key TEXT UNIQUE,
        mailbox_id TEXT NOT NULL DEFAULT '',
        mailbox_label TEXT NOT NULL DEFAULT '',
        folder TEXT NOT NULL DEFAULT '',
        uid TEXT NOT NULL DEFAULT '',
        received_at TEXT NOT NULL DEFAULT '',
        sender TEXT NOT NULL DEFAULT '',
        sender_short TEXT NOT NULL DEFAULT '',
        subject TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT '\u5176\u4ED6\u62DB\u8058',
        snippet TEXT NOT NULL DEFAULT '',
        meeting_links_json TEXT NOT NULL DEFAULT '[]',
        time_hints_json TEXT NOT NULL DEFAULT '[]',
        status TEXT NOT NULL DEFAULT 'new',
        schedule_id INTEGER,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_mail_status ON mail_hits(status, received_at DESC);

      CREATE TABLE IF NOT EXISTS mail_ignored_rules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pattern TEXT UNIQUE NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS mail_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  }
  scanReports() {
    const files = walkReportJsonFiles(REPORTS_ROOT);
    const reports = [];
    for (const filePath of files) {
      try {
        const stat = fs2.statSync(filePath);
        const raw = fs2.readFileSync(filePath, "utf8");
        const parsed = JSON.parse(raw);
        const rel = path2.relative(REPORTS_ROOT, path2.dirname(filePath)).replace(/\\/g, "/");
        const reportId = crypto.createHash("sha1").update(rel).digest("hex").slice(0, 12);
        const meta = parsed.meta || {};
        const win = meta.window || {};
        const stats = parsed.stats || {};
        const sem = parsed.semantic || {};
        const dir = path2.dirname(filePath);
        const mdPath = path2.join(dir, "report.md");
        const htmlPath = path2.join(dir, "report.newspaper.html");
        reports.push({
          id: reportId,
          rel,
          filePath,
          mdPath: fs2.existsSync(mdPath) ? mdPath : null,
          htmlPath: fs2.existsSync(htmlPath) ? htmlPath : null,
          mtimeMs: Math.floor(stat.mtimeMs),
          title: meta.title || "\u5FAE\u4FE1\u7FA4\u804A\u7B80\u62A5",
          period: win.period || "daily",
          periodLabel: win.label || "\u65E5\u62A5",
          rangeText: win.range_text || "",
          slug: win.slug || "",
          since: win.since || "",
          until: win.until || "",
          generatedAt: meta.generated_at || formatLocalIso(new Date(stat.mtimeMs)),
          messageCount: Number(stats.message_count || 0),
          speechCount: Number(stats.speech_count || 0),
          senderCount: Number(stats.sender_count || 0),
          chatCount: (meta.chats || []).length,
          chats: meta.chats || [],
          oneLiner: sem.one_liner || "",
          mood: sem.mood || "",
          followUpCount: (sem.follow_ups || []).length,
          forMeCount: (sem.for_me || []).length,
          topicCount: (sem.topics || []).length,
          _raw: parsed
        });
      } catch {
      }
    }
    reports.sort((a, b) => {
      const ka = `${a.until || a.rangeText}|${a.generatedAt}`;
      const kb = `${b.until || b.rangeText}|${b.generatedAt}`;
      return kb.localeCompare(ka);
    });
    return reports;
  }
  syncReportsAndIngestSchedules() {
    const reports = this.scanReports();
    let newSchedules = 0;
    let syncedReports = 0;
    for (const rep of reports) {
      const prev = this.db.prepare("SELECT mtime_ms FROM ingested_reports WHERE report_id = ?").get(rep.id);
      if (prev && Number(prev.mtime_ms) === rep.mtimeMs) continue;
      syncedReports++;
      const sem = rep._raw?.semantic || {};
      const baseYear = Number((rep.rangeText || "").slice(0, 4)) || (/* @__PURE__ */ new Date()).getFullYear();
      const candidates = [];
      const seenEvIds = /* @__PURE__ */ new Set();
      for (const fu of sem.follow_ups || []) {
        if (!fu?.title) continue;
        for (const eid of fu.evidence || []) seenEvIds.add(eid);
        const dueDisplay = String(fu.due || "").trim();
        const dueAt = parseDueIso(dueDisplay || fu.title, baseYear);
        candidates.push({
          title: String(fu.title).trim(),
          kind: inferKind(`${fu.title} ${dueDisplay}`),
          due_at: dueAt,
          due_display: dueDisplay,
          priority: inferPriority(`${fu.title} ${dueDisplay} ${fu.why || ""}`, dueAt),
          owner: String(fu.owner || "").trim(),
          source_group: String(fu.chat_name || "").trim(),
          notes: String(fu.why || "").trim(),
          report_id: rep.id
        });
      }
      for (const fm of sem.for_me || []) {
        if (!fm?.title) continue;
        const fmText = `${fm.title} ${fm.action || ""}`;
        if (/已办结|已扫码完成|无需再跟进|已回复解决|已完成|有空时可/.test(fmText)) continue;
        const evOverlap = (fm.evidence || []).some((eid) => seenEvIds.has(eid));
        if (evOverlap) continue;
        const dueAt = parseDueIso(fmText, baseYear);
        if (!dueAt && !/需要|确认|跟进|提交|回复|参加|报名|截止|约定/.test(fmText)) continue;
        candidates.push({
          title: String(fm.title).trim(),
          kind: inferKind(fmText),
          due_at: dueAt,
          due_display: dueAt ? dueAt.slice(0, 10) : "\u5F85\u6211\u8DDF\u8FDB",
          priority: "high",
          owner: DEFAULT_OWNER,
          source_group: String(fm.chat_name || "").trim(),
          notes: String(fm.action || "").trim(),
          report_id: rep.id
        });
      }
      for (const c of candidates) {
        const res = this.upsertSchedule(c, { fromReport: true });
        if (res.created) newSchedules++;
      }
      this.db.prepare(
        "INSERT INTO ingested_reports (report_id, file_path, mtime_ms, ingested_at) VALUES (?, ?, ?, ?) ON CONFLICT(report_id) DO UPDATE SET mtime_ms = excluded.mtime_ms, ingested_at = excluded.ingested_at"
      ).run(rep.id, rep.filePath, rep.mtimeMs, formatLocalIso());
    }
    if (newSchedules > 0 || !fs2.existsSync(SCHEDULES_MD_PATH)) {
      this.writeSchedulesMarkdown();
    }
    return {
      reports: reports.map(({ _raw, ...meta }) => meta),
      rawMap: new Map(reports.map((r) => [r.id, r])),
      syncedReports,
      newSchedules
    };
  }
  setMailMeta(key, value) {
    this.db.prepare(
      "INSERT INTO mail_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
    ).run(String(key), String(value ?? ""));
  }
  getMailMeta(key, fallback = "") {
    const row = this.db.prepare("SELECT value FROM mail_meta WHERE key = ?").get(String(key));
    return row ? row.value : fallback;
  }
  getMailMetaAll() {
    const rows = this.db.prepare("SELECT key, value FROM mail_meta").all();
    const map = {};
    for (const r of rows) map[r.key] = r.value;
    let mailboxes = [];
    try {
      mailboxes = JSON.parse(map.last_mailboxes_json || "[]");
    } catch {
      mailboxes = [];
    }
    return {
      lastCheckAt: map.last_check_at || "",
      lastStatus: map.last_status || "idle",
      lastMessage: map.last_message || "",
      lastMailboxes: mailboxes
    };
  }
  _hydrateMailRow(row) {
    if (!row) return null;
    let meetingLinks = [];
    let timeHints = [];
    try {
      meetingLinks = JSON.parse(row.meeting_links_json || "[]");
    } catch {
      meetingLinks = [];
    }
    try {
      timeHints = JSON.parse(row.time_hints_json || "[]");
    } catch {
      timeHints = [];
    }
    return {
      id: row.id,
      mailbox_id: row.mailbox_id,
      mailbox_label: row.mailbox_label,
      folder: row.folder,
      uid: row.uid,
      received_at: row.received_at,
      sender: row.sender,
      sender_short: row.sender_short || extractSenderDisplay(row.sender),
      subject: row.subject,
      category: row.category,
      snippet: row.snippet,
      meeting_links: meetingLinks,
      time_hints: timeHints,
      status: row.status,
      schedule_id: row.schedule_id || null,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  }
  listMailHits(status = "all") {
    const where = status && status !== "all" ? "WHERE status = ?" : "";
    const sql = `
      SELECT * FROM mail_hits
      ${where}
      ORDER BY received_at DESC, id DESC
      LIMIT 200
    `;
    const rows = status && status !== "all" ? this.db.prepare(sql).all(status) : this.db.prepare(sql).all();
    return rows.map((r) => this._hydrateMailRow(r));
  }
  ingestMailResult(result) {
    const now = formatLocalIso();
    this.setMailMeta("last_check_at", result?.checked_at || now.slice(0, 16).replace("T", " "));
    this.setMailMeta("last_status", result?.status || "ok");
    this.setMailMeta("last_message", result?.message || "");
    this.setMailMeta("last_mailboxes_json", JSON.stringify(result?.mailboxes || []));
    const hits = Array.isArray(result?.new_hits) ? result.new_hits : [];
    const insertedHits = [];
    let createdSchedules = 0;
    for (const h of hits) {
      const mbId = String(h.mailbox || "").trim();
      const folder = String(h.folder || "INBOX").trim();
      const uid = String(h.uid || "").trim();
      const uv = String(h.uidvalidity || "").trim();
      const keySrc = uid ? `${mbId}|${folder}|${uv}|${uid}` : `${mbId}|${h.date || ""}|${h.from || ""}|${h.subject || ""}`;
      const dedupeKey = crypto.createHash("sha1").update(keySrc).digest("hex");
      const senderShort = extractSenderDisplay(h.from || "");
      const links = Array.isArray(h.meeting_links) ? h.meeting_links : [];
      const times = Array.isArray(h.time_hints) ? h.time_hints : [];
      const existing = this.db.prepare("SELECT id FROM mail_hits WHERE dedupe_key = ?").get(dedupeKey);
      if (existing) continue;
      const info = this.db.prepare(`
          INSERT INTO mail_hits (
            dedupe_key, mailbox_id, mailbox_label, folder, uid, received_at,
            sender, sender_short, subject, category, snippet,
            meeting_links_json, time_hints_json, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)
        `).run(
        dedupeKey,
        mbId,
        String(h.mailbox_label || mbId).trim(),
        folder,
        uid,
        String(h.date || "").trim(),
        String(h.from || "").trim(),
        senderShort,
        String(h.subject || "").trim(),
        String(h.category || "\u5176\u4ED6\u62DB\u8058").trim(),
        String(h.snippet || "").trim().slice(0, 600),
        JSON.stringify(links),
        JSON.stringify(times),
        now,
        now
      );
      const newId = Number(info.lastInsertRowid);
      const shouldAutoSchedule = ["\u9762\u8BD5", "\u7B14\u8BD5\u6D4B\u8BC4", "\u5F55\u7528Offer"].includes(h.category) || ["\u8FDB\u5EA6\u901A\u77E5", "\u65E5\u7A0B\u884C\u7A0B", "\u6821\u52A1\u79D1\u7814"].includes(h.category) && (links.length > 0 || times.length > 0);
      if (shouldAutoSchedule) {
        const res = this.promoteMailToSchedule(newId, { fromAuto: true });
        if (res?.created) createdSchedules++;
      }
      insertedHits.push(this._hydrateMailRow(this.db.prepare("SELECT * FROM mail_hits WHERE id = ?").get(newId)));
    }
    if (createdSchedules > 0) {
      this.writeSchedulesMarkdown();
    }
    return { insertedHits, createdSchedules };
  }
  updateMailStatus(id, status) {
    const allowed = ["new", "handled", "ignored"];
    const next = allowed.includes(status) ? status : "handled";
    const cur = this.db.prepare("SELECT * FROM mail_hits WHERE id = ?").get(Number(id));
    if (!cur) return null;
    this.db.prepare("UPDATE mail_hits SET status = ?, updated_at = ? WHERE id = ?").run(next, formatLocalIso(), Number(id));
    return this._hydrateMailRow(this.db.prepare("SELECT * FROM mail_hits WHERE id = ?").get(Number(id)));
  }
  promoteMailToSchedule(id, { fromAuto = false } = {}) {
    const row = this.db.prepare("SELECT * FROM mail_hits WHERE id = ?").get(Number(id));
    if (!row) return null;
    const hit = this._hydrateMailRow(row);
    const baseYear = Number((hit.received_at || "").slice(0, 4)) || (/* @__PURE__ */ new Date()).getFullYear();
    const timeBlob = [...hit.time_hints, hit.subject].join(" ");
    const dueAt = parseDueIso(timeBlob, baseYear);
    const dueDisplay = hit.time_hints[0] || (dueAt ? dueAt.slice(0, 10) : hit.category === "\u9762\u8BD5" ? "\u5F85\u786E\u8BA4\u65F6\u95F4" : "\u6765\u81EA\u90AE\u4EF6");
    const kind = ["\u9762\u8BD5", "\u65E5\u7A0B\u884C\u7A0B"].includes(hit.category) ? "event" : ["\u7B14\u8BD5\u6D4B\u8BC4", "\u5F55\u7528Offer", "\u6821\u52A1\u79D1\u7814"].includes(hit.category) ? "deadline" : "todo";
    const priority = ["\u9762\u8BD5", "\u7B14\u8BD5\u6D4B\u8BC4", "\u5F55\u7528Offer", "\u65E5\u7A0B\u884C\u7A0B"].includes(hit.category) ? "high" : "medium";
    const notesParts = [
      hit.category ? `[${hit.category}]` : "",
      hit.meeting_links.length ? `\u94FE\u63A5\uFF1A${hit.meeting_links.join(" / ")}` : "",
      hit.snippet ? hit.snippet.slice(0, 140) : ""
    ].filter(Boolean);
    const shortName = (hit.sender_short || hit.sender || "\u90AE\u4EF6").slice(0, 24);
    const res = this.upsertSchedule(
      {
        title: `[${hit.category}] ${hit.subject || shortName}`.slice(0, 120),
        kind,
        due_at: dueAt,
        due_display: dueDisplay,
        priority,
        owner: DEFAULT_OWNER,
        source_group: `\u90AE\u4EF6 \xB7 ${shortName}`,
        notes: notesParts.join(" \xB7 ")
      },
      { fromReport: fromAuto }
    );
    if (res?.schedule?.id) {
      this.db.prepare("UPDATE mail_hits SET schedule_id = ?, updated_at = ? WHERE id = ?").run(res.schedule.id, formatLocalIso(), hit.id);
    }
    return { ...res, mail: this._hydrateMailRow(this.db.prepare("SELECT * FROM mail_hits WHERE id = ?").get(hit.id)) };
  }
  listIgnoredRules() {
    return this.db.prepare("SELECT * FROM mail_ignored_rules ORDER BY pattern ASC").all();
  }
  syncIgnoredRulesFromList(patterns) {
    const now = formatLocalIso();
    for (const p of patterns || []) {
      const norm = String(p || "").trim().toLowerCase();
      if (!norm) continue;
      this.db.prepare("INSERT OR IGNORE INTO mail_ignored_rules (pattern, note, created_at) VALUES (?, '', ?)").run(norm, now);
    }
  }
  addIgnoredRule(pattern, note = "") {
    const norm = String(pattern || "").trim().toLowerCase();
    if (!norm) return null;
    this.db.prepare(
      "INSERT INTO mail_ignored_rules (pattern, note, created_at) VALUES (?, ?, ?) ON CONFLICT(pattern) DO UPDATE SET note = CASE WHEN excluded.note <> '' THEN excluded.note ELSE mail_ignored_rules.note END"
    ).run(norm, String(note || "").trim(), formatLocalIso());
    return norm;
  }
  removeIgnoredRule(pattern) {
    const norm = String(pattern || "").trim().toLowerCase();
    if (!norm) return false;
    const res = this.db.prepare("DELETE FROM mail_ignored_rules WHERE pattern = ?").run(norm);
    return Number(res.changes) > 0;
  }
  ignoreSenderByMailId(id, customPattern = "") {
    const row = this.db.prepare("SELECT * FROM mail_hits WHERE id = ?").get(Number(id));
    if (!row) return null;
    const pattern = String(customPattern || extractSenderDomainOrEmail(row.sender)).trim().toLowerCase();
    if (!pattern) return null;
    this.addIgnoredRule(pattern, `\u4ECE\u90AE\u4EF6\u300C${String(row.subject || "").slice(0, 30)}\u300D\u62C9\u9ED1`);
    const now = formatLocalIso();
    const allNew = this.db.prepare("SELECT id, sender FROM mail_hits WHERE status <> 'ignored'").all();
    let ignoredCount = 0;
    for (const item of allNew) {
      if (String(item.sender || "").toLowerCase().includes(pattern)) {
        this.db.prepare("UPDATE mail_hits SET status = 'ignored', updated_at = ? WHERE id = ?").run(now, item.id);
        ignoredCount++;
      }
    }
    return { pattern, ignoredCount };
  }
  getMailBundle() {
    const hits = this.listMailHits("all");
    const pendingCount = hits.filter((h) => h.status === "new").length;
    return {
      hits,
      pendingCount,
      meta: this.getMailMetaAll(),
      ignoredRules: this.listIgnoredRules()
    };
  }
  getReportFreshness(reports = []) {
    const now = /* @__PURE__ */ new Date();
    const today = formatYmdLocal(now);
    const yesterdayObj = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yesterday = formatYmdLocal(yesterdayObj);
    const yesterdayWeekday = weekdayZhShort(yesterdayObj);
    const hasYesterdayDaily = reports.some(
      (r) => r.period === "daily" && (r.slug === yesterday || String(r.rangeText || "").startsWith(yesterday))
    );
    const yesterdayInFlight = !hasYesterdayDaily && hasInflightRunDir("daily", yesterday);
    const dayOfWeekMon0 = (now.getDay() + 6) % 7;
    const lastMondayObj = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeekMon0 - 7);
    const lastSundayObj = new Date(
      lastMondayObj.getFullYear(),
      lastMondayObj.getMonth(),
      lastMondayObj.getDate() + 6
    );
    const lastWeekStart = formatYmdLocal(lastMondayObj);
    const lastWeekEnd = formatYmdLocal(lastSundayObj);
    const lastWeekSlug = isoWeekSlug(lastMondayObj);
    const hasLastWeekly = reports.some(
      (r) => r.period === "weekly" && (r.slug === lastWeekSlug || String(r.rangeText || "").includes(lastWeekStart))
    );
    const lastWeekInFlight = !hasLastWeekly && hasInflightRunDir("weekly", lastWeekSlug);
    const hasWeChatSetup = reports.length > 0 || fs2.existsSync(path2.join(os2.homedir(), ".wechat-report", "config.yaml"));
    const usesWeekly = reports.some((r) => r.period === "weekly");
    return {
      today,
      yesterday,
      yesterdayWeekday,
      hasYesterdayDaily,
      yesterdayInFlight,
      missingDailyDate: hasWeChatSetup && !hasYesterdayDaily && !yesterdayInFlight ? yesterday : null,
      lastWeekSlug,
      lastWeekStart,
      lastWeekEnd,
      hasLastWeekly,
      lastWeekInFlight,
      missingWeekly: hasWeChatSetup && usesWeekly && !hasLastWeekly && !lastWeekInFlight ? { slug: lastWeekSlug, start: lastWeekStart, end: lastWeekEnd } : null,
      checkedAt: formatLocalIso(now)
    };
  }
  getReportDetail(reportId = null, extraMail = null) {
    const syncRes = this.syncReportsAndIngestSchedules();
    const target = reportId ? syncRes.rawMap.get(reportId) || syncRes.reports[0] && syncRes.rawMap.get(syncRes.reports[0].id) : syncRes.reports[0] && syncRes.rawMap.get(syncRes.reports[0].id);
    const mail = this.getMailBundle();
    if (extraMail) mail.config = extraMail;
    const freshness = this.getReportFreshness(syncRes.reports);
    return {
      reports: syncRes.reports,
      activeReport: target ? { ...target, _raw: void 0, detail: target._raw } : null,
      schedules: this.listSchedules("all"),
      mail,
      freshness,
      stats: {
        reportCount: syncRes.reports.length,
        dailyCount: syncRes.reports.filter((r) => r.period === "daily").length,
        weeklyCount: syncRes.reports.filter((r) => r.period === "weekly").length,
        pendingSchedules: this.listSchedules("pending").length,
        pendingMails: mail.pendingCount,
        reportsRoot: REPORTS_ROOT,
        schedulesMdPath: SCHEDULES_MD_PATH
      },
      syncInfo: {
        syncedReports: syncRes.syncedReports,
        newSchedules: syncRes.newSchedules
      }
    };
  }
  upsertSchedule(input, { fromReport = false } = {}) {
    const now = formatLocalIso();
    const title = String(input.title || "").trim();
    if (!title) throw new Error("\u65E5\u7A0B\u6807\u9898\u4E0D\u80FD\u4E3A\u7A7A");
    const kind = ["deadline", "event", "todo"].includes(input.kind) ? input.kind : "deadline";
    const priority = ["high", "medium", "low"].includes(input.priority) ? input.priority : "medium";
    const status = ["pending", "done", "cancelled"].includes(input.status) ? input.status : "pending";
    const dueDisplay = String(input.due_display || "").trim();
    const dueAt = input.due_at !== void 0 ? input.due_at ? String(input.due_at).trim() : null : parseDueIso(dueDisplay || title);
    const owner = String(input.owner || "").trim();
    const sourceGroup = String(input.source_group || "").trim();
    const reportId = String(input.report_id || "").trim();
    const notes = String(input.notes || "").trim();
    if (input.id) {
      this.db.prepare(`
          UPDATE schedules
          SET title = ?, kind = ?, due_at = ?, due_display = ?, priority = ?,
              status = ?, owner = ?, source_group = ?, notes = ?, updated_at = ?
          WHERE id = ?
        `).run(title, kind, dueAt, dueDisplay, priority, status, owner, sourceGroup, notes, now, Number(input.id));
      const row = this.db.prepare("SELECT * FROM schedules WHERE id = ?").get(Number(input.id));
      this.writeSchedulesMarkdown();
      return { created: false, duplicate: false, schedule: row };
    }
    const normKey = `${title.toLowerCase().replace(/[\s，。、：:（）()]/g, "")}|${dueAt ? dueAt.slice(0, 10) : ""}`;
    const dedupeKey = crypto.createHash("sha1").update(normKey).digest("hex");
    const existing = this.db.prepare("SELECT * FROM schedules WHERE dedupe_key = ?").get(dedupeKey);
    if (existing) {
      if (fromReport) {
        return { created: false, duplicate: true, schedule: existing };
      }
      this.db.prepare(
        "UPDATE schedules SET due_at = ?, due_display = ?, priority = ?, notes = ?, updated_at = ? WHERE id = ?"
      ).run(dueAt || existing.due_at, dueDisplay || existing.due_display, priority, notes || existing.notes, now, existing.id);
      const updated = this.db.prepare("SELECT * FROM schedules WHERE id = ?").get(existing.id);
      this.writeSchedulesMarkdown();
      return { created: false, duplicate: true, schedule: updated };
    }
    const res = this.db.prepare(`
        INSERT INTO schedules (
          dedupe_key, title, kind, due_at, due_display, priority,
          status, owner, source_group, report_id, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
      dedupeKey,
      title,
      kind,
      dueAt,
      dueDisplay || (dueAt ? dueAt.slice(0, 10) : ""),
      priority,
      status,
      owner,
      sourceGroup,
      reportId,
      notes,
      now,
      now
    );
    const createdRow = this.db.prepare("SELECT * FROM schedules WHERE id = ?").get(Number(res.lastInsertRowid));
    if (!fromReport) this.writeSchedulesMarkdown();
    return { created: true, duplicate: false, schedule: createdRow };
  }
  listSchedules(status = "all") {
    const where = status && status !== "all" ? "WHERE status = ?" : "";
    const sql = `
      SELECT * FROM schedules
      ${where}
      ORDER BY
        CASE status WHEN 'pending' THEN 0 WHEN 'done' THEN 1 ELSE 2 END,
        CASE WHEN due_at IS NULL OR due_at = '' THEN 1 ELSE 0 END,
        due_at ASC,
        CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,
        id DESC
      LIMIT 300
    `;
    return status && status !== "all" ? this.db.prepare(sql).all(status) : this.db.prepare(sql).all();
  }
  toggleSchedule(id, targetStatus = null) {
    const cur = this.db.prepare("SELECT * FROM schedules WHERE id = ?").get(Number(id));
    if (!cur) return null;
    const next = targetStatus || (cur.status === "done" ? "pending" : "done");
    this.db.prepare("UPDATE schedules SET status = ?, updated_at = ? WHERE id = ?").run(next, formatLocalIso(), Number(id));
    this.writeSchedulesMarkdown();
    return this.db.prepare("SELECT * FROM schedules WHERE id = ?").get(Number(id));
  }
  deleteSchedule(id) {
    const res = this.db.prepare("DELETE FROM schedules WHERE id = ?").run(Number(id));
    this.writeSchedulesMarkdown();
    return Number(res.changes) > 0;
  }
  writeSchedulesMarkdown() {
    try {
      fs2.mkdirSync(path2.dirname(SCHEDULES_MD_PATH), { recursive: true });
      const pending = this.listSchedules("pending");
      const done = this.listSchedules("done");
      const lines = [
        "# \u6D77\u9A6C\u4F53\u5C45\u59D4\u4F1A\uFF5C\u5F85\u529E\u4E0E Deadline \u6E05\u5355",
        "",
        `> \u81EA\u52A8\u540C\u6B65\u81EA\u6BCF\u671F\u5FAE\u4FE1\u65E5\u62A5/\u5468\u62A5\u3001\u79C1\u804A\u7EA6\u5B9A\u4E0E\u62DB\u8058\u90AE\u4EF6\uFF0C\u6700\u8FD1\u66F4\u65B0\uFF1A${formatLocalIso()}`,
        "",
        `## \u8FDB\u884C\u4E2D\uFF08${pending.length}\uFF09`,
        ""
      ];
      if (pending.length === 0) {
        lines.push("\u6682\u65E0\u5F85\u5904\u7406\u65E5\u7A0B\u3002");
      } else {
        lines.push("| \u72B6\u6001 | \u4E8B\u9879 | \u65F6\u95F4 / DDL | \u8D1F\u8D23\u4EBA | \u6765\u6E90 | \u5907\u6CE8 |");
        lines.push("| --- | --- | --- | --- | --- | --- |");
        for (const s of pending) {
          const esc = (v) => String(v || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
          const icon = s.priority === "high" ? "\u{1F534}" : "\u{1F7E1}";
          lines.push(
            `| ${icon} \u5F85\u529E | ${esc(s.title)} | ${esc(s.due_display || s.due_at || "\u5F85\u5B9A")} | ${esc(s.owner)} | ${esc(s.source_group)} | ${esc(s.notes)} |`
          );
        }
      }
      if (done.length > 0) {
        lines.push("", `## \u5DF2\u5B8C\u6210\uFF08${done.length}\uFF09`, "");
        for (const s of done.slice(0, 30)) {
          lines.push(
            `- [x] ~~${s.title}~~\uFF08${s.due_display || "\u65E0\u65E5\u671F"}${s.source_group ? ` \xB7 ${s.source_group}` : ""}\uFF09`
          );
        }
      }
      fs2.writeFileSync(SCHEDULES_MD_PATH, lines.join("\n") + "\n", "utf8");
    } catch {
    }
  }
  exportIcs() {
    const pending = this.listSchedules("pending");
    const esc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
    const toUtc = (iso) => {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return null;
      const p = (n) => String(n).padStart(2, "0");
      return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
    };
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//guaibei//WeChat Newsstand MCP App//ZH",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH"
    ];
    const stamp = toUtc((/* @__PURE__ */ new Date()).toISOString());
    for (const s of pending) {
      if (!s.due_at) continue;
      const dtStart = toUtc(s.due_at);
      if (!dtStart) continue;
      const dtEnd = toUtc(new Date(new Date(s.due_at).getTime() + 30 * 6e4).toISOString());
      const tag = s.kind === "deadline" ? "[DDL] " : s.kind === "event" ? "[\u65E5\u7A0B] " : "[\u5F85\u529E] ";
      lines.push("BEGIN:VEVENT");
      lines.push(`UID:wechat-newsstand-${s.id}@local`);
      lines.push(`DTSTAMP:${stamp}`);
      lines.push(`DTSTART:${dtStart}`);
      lines.push(`DTEND:${dtEnd}`);
      lines.push(`SUMMARY:${esc(tag + s.title)}`);
      const desc = [
        s.source_group ? `\u6765\u6E90\uFF1A${s.source_group}` : "",
        s.owner ? `\u76F8\u5173\u4EBA\uFF1A${s.owner}` : "",
        s.notes
      ].filter(Boolean).join("\n");
      if (desc) lines.push(`DESCRIPTION:${esc(desc)}`);
      lines.push("END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    const ics = lines.join("\r\n");
    const savedPath = path2.join(this.dataDir, "wechat_schedules.ics");
    fs2.writeFileSync(savedPath, ics, "utf8");
    return { ics, savedPath };
  }
  close() {
    this.db.close();
  }
};

// src/hub-core.mjs
function resolveDefaultDataDir(argv = process.argv) {
  if (Array.isArray(argv)) {
    for (let i = 0; i < argv.length; i++) {
      const arg = String(argv[i] ?? "");
      if (arg.startsWith("--data-dir=")) {
        const val = arg.slice("--data-dir=".length).trim();
        if (val) return path3.resolve(val);
      }
      if (arg === "--data-dir" && argv[i + 1]) {
        const val = String(argv[i + 1]).trim();
        if (val) return path3.resolve(val);
      }
    }
  }
  const envDir = String(process.env.WECHAT_NEWSSTAND_DATA_DIR || "").trim();
  if (envDir) return path3.resolve(envDir);
  return path3.join(os3.homedir(), ".wechat-newsstand", "data");
}
function createHubRuntime({ dataDir } = {}) {
  const resolvedDataDir = dataDir ? path3.resolve(String(dataDir)) : resolveDefaultDataDir();
  const store = new NewsstandStore(resolvedDataDir);
  try {
    store.syncReportsAndIngestSchedules();
    const cfg = loadMailConfig();
    store.syncIgnoredRulesFromList(cfg.ignored_senders);
  } catch (err) {
    console.error("[wechat-newsstand] initial sync error:", err);
  }
  function getFullPayload(reportId = null) {
    return store.getReportDetail(reportId, getPublicMailConfig());
  }
  function persistIgnoredRulesToConfig() {
    const cfg = loadMailConfig();
    const dbRules = store.listIgnoredRules().map((r) => r.pattern);
    cfg.ignored_senders = [.../* @__PURE__ */ new Set([...cfg.ignored_senders || [], ...dbRules])];
    saveMailConfig(cfg);
    return cfg;
  }
  let mailCheckRunning = false;
  let autoPollTimer = null;
  async function performMailCheck({ mailboxId = "", days = void 0 } = {}) {
    if (mailCheckRunning) {
      return { status: "busy", message: "\u6B63\u5728\u5DE1\u68C0\u90AE\u4EF6\uFF0C\u8BF7\u7A0D\u5019\u2026", mailboxes: [], new_hits: [] };
    }
    mailCheckRunning = true;
    try {
      const cfg = loadMailConfig();
      const dbRules = store.listIgnoredRules().map((r) => r.pattern);
      const mergedIgnore = [.../* @__PURE__ */ new Set([...cfg.ignored_senders || [], ...dbRules])];
      const result = await runCheckMail({
        mailboxId,
        days,
        mode: cfg.mode,
        scanJunk: cfg.scan_junk,
        extraIgnored: mergedIgnore
      });
      const ingested = store.ingestMailResult(result);
      let ledgerResult = { updated: false, added: 0 };
      if (cfg.ledger_md_path && ingested.insertedHits.length > 0) {
        ledgerResult = appendHitsToLedger(cfg.ledger_md_path, result.new_hits || []);
      }
      return {
        ...result,
        ingested_count: ingested.insertedHits.length,
        created_schedules: ingested.createdSchedules,
        ledger_updated: ledgerResult.updated,
        ledger_added: ledgerResult.added
      };
    } finally {
      mailCheckRunning = false;
    }
  }
  function restartAutoPoll() {
    if (autoPollTimer) {
      clearInterval(autoPollTimer);
      autoPollTimer = null;
    }
    const cfg = loadMailConfig();
    const mins = Number(cfg.auto_poll_minutes || 0);
    const hasEnabled = (cfg.mailboxes || []).some((m) => m.enabled !== false);
    if (!hasEnabled || mins <= 0) return;
    const intervalMs = Math.max(5, mins) * 60 * 1e3;
    autoPollTimer = setInterval(() => {
      performMailCheck().catch((err) => {
        console.error("[wechat-newsstand] auto mail poll error:", err?.message || err);
      });
    }, intervalMs);
    if (typeof autoPollTimer.unref === "function") autoPollTimer.unref();
  }
  restartAutoPoll();
  let bootCheckTimer = setTimeout(() => {
    try {
      const cfg = loadMailConfig();
      const mins = Number(cfg.auto_poll_minutes || 0);
      const hasEnabled = (cfg.mailboxes || []).some((m) => m.enabled !== false);
      if (!hasEnabled || mins <= 0) return;
      const lastAt = store.getMailMeta("last_check_at", "");
      const lastMs = lastAt ? Date.parse(lastAt.replace(" ", "T") + "+08:00") : 0;
      if (!lastMs || Date.now() - lastMs > mins * 60 * 1e3) {
        performMailCheck().catch(() => {
        });
      }
    } catch {
    }
  }, 15e3);
  if (typeof bootCheckTimer.unref === "function") bootCheckTimer.unref();
  async function dispatchUiTool(toolName, rawArgs = {}) {
    const args = rawArgs && typeof rawArgs === "object" ? rawArgs : {};
    switch (toolName) {
      case "ui_load": {
        const payload = getFullPayload(args.report_id || null);
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: payload
        };
      }
      case "ui_toggle_schedule": {
        store.toggleSchedule(args.id, args.status || null);
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: getFullPayload(args.active_report_id || null)
        };
      }
      case "ui_save_schedule": {
        store.upsertSchedule(args);
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: getFullPayload(args.active_report_id || null)
        };
      }
      case "ui_delete_schedule": {
        store.deleteSchedule(args.id);
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: getFullPayload(args.active_report_id || null)
        };
      }
      case "ui_export_ics": {
        const res = store.exportIcs();
        return {
          content: [{ type: "text", text: res.savedPath }],
          structuredContent: res
        };
      }
      case "ui_check_mail": {
        const mailCheckResult = await performMailCheck({
          mailboxId: args.mailbox_id || "",
          days: args.days
        });
        return {
          content: [{ type: "text", text: mailCheckResult.status || "ok" }],
          structuredContent: {
            ...getFullPayload(args.active_report_id || null),
            mailCheckResult
          }
        };
      }
      case "ui_mail_action": {
        let info = null;
        if (args.action === "set_status") {
          info = store.updateMailStatus(args.id, args.status || "handled");
        } else if (args.action === "promote") {
          info = store.promoteMailToSchedule(args.id);
        } else if (args.action === "ignore_sender") {
          info = store.ignoreSenderByMailId(args.id, args.pattern || "");
          if (info) persistIgnoredRulesToConfig();
        }
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: {
            ...getFullPayload(args.active_report_id || null),
            mailActionResult: info
          }
        };
      }
      case "ui_save_mailbox": {
        const cfg = loadMailConfig();
        const user = String(args.user || "").trim();
        const presetObj = MAIL_PRESETS.find((p) => p.id === args.preset);
        const host = String(args.host || presetObj?.host || "").trim();
        const port = Math.max(1, Math.min(65535, Number(args.port || presetObj?.port || 993)));
        if (!user || !user.includes("@")) {
          return { isError: true, content: [{ type: "text", text: "\u8BF7\u8F93\u5165\u6709\u6548\u7684\u90AE\u7BB1\u5730\u5740" }] };
        }
        if (!host) {
          return { isError: true, content: [{ type: "text", text: "\u8BF7\u586B\u5199 IMAP \u670D\u52A1\u5668\u5730\u5740" }] };
        }
        const rawId = args.id || `${args.preset || "mail"}_${user.split("@")[0]}`;
        const mbId = sanitizeMailboxId(rawId);
        const idx = cfg.mailboxes.findIndex((m) => m.id === mbId);
        const existing = idx >= 0 ? cfg.mailboxes[idx] : null;
        const secretFileRel = existing?.secret_file || `${mbId}_auth.dpapi`;
        const mbObj = {
          id: mbId,
          label: String(args.label || presetObj?.name || user).trim(),
          user,
          host,
          port,
          preset: args.preset || existing?.preset || "custom",
          imap_id: args.imap_id !== void 0 ? Boolean(args.imap_id) : Boolean(presetObj?.imap_id ?? existing?.imap_id),
          secret_file: secretFileRel,
          extra_folder_hints: existing?.extra_folder_hints || ["junk", "spam", "\u5783\u573E"],
          enabled: args.enabled !== void 0 ? Boolean(args.enabled) : true
        };
        if (args.secret && String(args.secret).trim()) {
          try {
            const fullSecretPath = resolveSecretFilePath(mbObj);
            await saveDpapiSecret(fullSecretPath, args.secret);
          } catch (err) {
            return { isError: true, content: [{ type: "text", text: String(err?.message || err) }] };
          }
        }
        if (idx >= 0) {
          cfg.mailboxes[idx] = mbObj;
        } else {
          cfg.mailboxes.push(mbObj);
        }
        saveMailConfig(cfg);
        restartAutoPoll();
        let testResult = null;
        if (args.test_after_save) {
          testResult = await runCheckMail({ mailboxId: mbId, testOnly: true });
        }
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: {
            ...getFullPayload(args.active_report_id || null),
            savedMailboxId: mbId,
            testResult
          }
        };
      }
      case "ui_test_mailbox": {
        const testResult = await runCheckMail({ mailboxId: args.id, testOnly: true });
        return {
          content: [{ type: "text", text: testResult.status || "ok" }],
          structuredContent: {
            ...getFullPayload(args.active_report_id || null),
            testResult
          }
        };
      }
      case "ui_delete_mailbox": {
        const cfg = loadMailConfig();
        const target = cfg.mailboxes.find((m) => m.id === args.id);
        if (target && args.delete_secret !== false) {
          deleteMailboxSecret(target);
        }
        cfg.mailboxes = cfg.mailboxes.filter((m) => m.id !== args.id);
        saveMailConfig(cfg);
        restartAutoPoll();
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: getFullPayload(args.active_report_id || null)
        };
      }
      case "ui_save_mail_settings": {
        const cfg = loadMailConfig();
        if (args.mode === "digest" || args.mode === "recruit_only") cfg.mode = args.mode;
        if (args.scan_junk !== void 0) cfg.scan_junk = Boolean(args.scan_junk);
        if (args.auto_poll_minutes !== void 0) cfg.auto_poll_minutes = args.auto_poll_minutes;
        if (args.default_lookback_days !== void 0) cfg.default_lookback_days = args.default_lookback_days;
        if (args.ledger_md_path !== void 0) cfg.ledger_md_path = String(args.ledger_md_path || "").trim();
        if (Array.isArray(args.extra_keywords)) cfg.extra_keywords = args.extra_keywords;
        if (args.add_ignored && String(args.add_ignored).trim()) {
          const norm = store.addIgnoredRule(args.add_ignored, "\u5728\u90AE\u7BB1\u8BBE\u7F6E\u4E2D\u624B\u52A8\u62C9\u9ED1");
          if (norm && !cfg.ignored_senders.includes(norm)) cfg.ignored_senders.push(norm);
        }
        if (args.remove_ignored && String(args.remove_ignored).trim()) {
          const norm = String(args.remove_ignored).trim().toLowerCase();
          store.removeIgnoredRule(norm);
          cfg.ignored_senders = (cfg.ignored_senders || []).filter((x) => x !== norm);
        }
        saveMailConfig(cfg);
        restartAutoPoll();
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: getFullPayload(args.active_report_id || null)
        };
      }
      default:
        return {
          isError: true,
          content: [{ type: "text", text: `Unknown UI tool: ${toolName}` }]
        };
    }
  }
  function close() {
    if (autoPollTimer) {
      clearInterval(autoPollTimer);
      autoPollTimer = null;
    }
    if (bootCheckTimer) {
      clearTimeout(bootCheckTimer);
      bootCheckTimer = null;
    }
    try {
      store.close();
    } catch {
    }
  }
  return {
    store,
    dataDir: resolvedDataDir,
    getFullPayload,
    performMailCheck,
    persistIgnoredRulesToConfig,
    restartAutoPoll,
    dispatchUiTool,
    close
  };
}

// src/dsh/index.mjs
var __dirname2 = path4.dirname(fileURLToPath2(import.meta.url));
var PARENT_DIR = path4.resolve(__dirname2, "..");
var PLUGIN_ROOT2 = path4.basename(__dirname2) === "dsh" && path4.basename(PARENT_DIR) === "src" ? path4.resolve(__dirname2, "..", "..") : PARENT_DIR;
var APP_HTML_PATH = process.env.WECHAT_NEWSSTAND_APP_HTML || path4.join(PLUGIN_ROOT2, "dist", "app.html");
var APP_ROUTE_PATH = "/api/wechat-newsstand/app";
var RPC_ROUTE_PATH = "/api/wechat-newsstand/rpc";
var TRANSPORT_BOOTSTRAP = '<script>window.__NEWSSTAND_TRANSPORT__="http";window.__NEWSSTAND_RPC_URL__="/api/wechat-newsstand/rpc";</script>';
var name = "wechat-newsstand";
var inject = ["connection"];
function escapeHtml(text) {
  return String(text ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function injectTransportBootstrap(html) {
  const headMatch = html.match(/<head(?:\s[^>]*)?>/i);
  if (headMatch && headMatch.index !== void 0) {
    const insertAt = headMatch.index + headMatch[0].length;
    return `${html.slice(0, insertAt)}
${TRANSPORT_BOOTSTRAP}${html.slice(insertAt)}`;
  }
  return `${TRANSPORT_BOOTSTRAP}
${html}`;
}
function renderMissingBundleHtml() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>\u6D77\u9A6C\u4F53\u5C45\u59D4\u4F1A \xB7 \u672A\u6784\u5EFA</title>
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
    <h1>\u6D77\u9A6C\u4F53\u5C45\u59D4\u4F1A\u524D\u7AEF\u8D44\u6E90\u5C1A\u672A\u6784\u5EFA</h1>
    <p>\u672A\u627E\u5230 <code>dist/app.html</code>\uFF08\u671F\u671B\u8DEF\u5F84\uFF1A<code>${escapeHtml(APP_HTML_PATH)}</code>\uFF09\u3002</p>
    <p>\u8BF7\u5728\u63D2\u4EF6\u6839\u76EE\u5F55\u6267\u884C <code>npm run build</code> \u6784\u5EFA\u524D\u7AEF\u4E0E\u63D2\u4EF6\u4EA7\u7269\u540E\uFF0C\u91CD\u542F\u6216\u91CD\u8F7D DeepSeek Harness\u3002</p>
  </div>
</body>
</html>`;
}
function registerFetchRoute(ctx, routeConfig, label) {
  ctx.effect(() => {
    const dispose = ctx.connection.fetch.register(routeConfig);
    return typeof dispose === "function" ? dispose : void 0;
  }, label);
}
function apply(ctx, config = {}) {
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
        if (!fs3.existsSync(APP_HTML_PATH)) {
          return new Response(isHead ? null : renderMissingBundleHtml(), {
            status: 503,
            headers: {
              "content-type": "text/html; charset=utf-8",
              "cache-control": "no-store"
            }
          });
        }
        try {
          const rawHtml = fs3.readFileSync(APP_HTML_PATH, "utf8");
          const html = injectTransportBootstrap(rawHtml);
          return new Response(isHead ? null : html, {
            status: 200,
            headers: {
              "content-type": "text/html; charset=utf-8",
              "cache-control": "no-store"
            }
          });
        } catch (err) {
          return new Response(
            isHead ? null : `Failed to load wechat-newsstand UI: ${String(err?.message || err)}`,
            {
              status: 500,
              headers: {
                "content-type": "text/plain; charset=utf-8",
                "cache-control": "no-store"
              }
            }
          );
        }
      }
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
          const args = payload?.arguments && typeof payload.arguments === "object" && !Array.isArray(payload.arguments) ? payload.arguments : {};
          if (!toolName) {
            return Response.json(
              {
                isError: true,
                content: [{ type: "text", text: "Missing RPC tool name" }]
              },
              {
                status: 200,
                headers: { "cache-control": "no-store" }
              }
            );
          }
          const result = await hub.dispatchUiTool(toolName, args);
          return Response.json(result, {
            status: 200,
            headers: { "cache-control": "no-store" }
          });
        } catch (err) {
          return Response.json(
            {
              isError: true,
              content: [{ type: "text", text: String(err?.message || err) }]
            },
            {
              status: 200,
              headers: { "cache-control": "no-store" }
            }
          );
        }
      }
    },
    "wechat-newsstand: rpc route"
  );
}
export {
  apply,
  inject,
  name
};
