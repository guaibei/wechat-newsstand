import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, "..");

export const CHECK_MAIL_SCRIPT = path.join(PLUGIN_ROOT, "scripts", "check_mail.py");
export const MAIL_CONFIG_PATH =
  process.env.WECHAT_NEWSSTAND_MAIL_CONFIG ||
  path.join(os.homedir(), ".intern-mail-watch", "mailboxes.json");
export const MAIL_CONFIG_DIR = path.dirname(MAIL_CONFIG_PATH);

export const MAIL_PRESETS = [
  {
    id: "qq",
    name: "QQ 邮箱",
    host: "imap.qq.com",
    port: 993,
    imap_id: false,
    hint: "登录 mail.qq.com → 设置 → 账号 → 开启 IMAP/SMTP 服务 → 生成 16 位授权码。",
  },
  {
    id: "qiye163",
    name: "网易企业邮 / 高校邮箱",
    host: "imaphz.qiye.163.com",
    port: 993,
    imap_id: true,
    hint: "登录网页版企业邮 → 设置 → 账号与安全 → 客户端 → 生成授权码（勿填网页登录密码）。",
  },
  {
    id: "163",
    name: "网易 163 邮箱",
    host: "imap.163.com",
    port: 993,
    imap_id: true,
    hint: "登录 mail.163.com → 设置 → POP3/SMTP/IMAP → 开启 IMAP → 新增授权密码。",
  },
  {
    id: "126",
    name: "网易 126 邮箱",
    host: "imap.126.com",
    port: 993,
    imap_id: true,
    hint: "登录 mail.126.com → 设置 → POP3/SMTP/IMAP → 开启 IMAP → 新增授权密码。",
  },
  {
    id: "gmail",
    name: "Gmail",
    host: "imap.gmail.com",
    port: 993,
    imap_id: false,
    hint: "开启 Google 两步验证 → 安全性 → 生成 16 位「应用专用密码」。",
  },
  {
    id: "outlook",
    name: "Outlook / Hotmail",
    host: "outlook.office365.com",
    port: 993,
    imap_id: false,
    hint: "确认账户已开启 IMAP 访问，若开启双重验证请使用应用专用密码。",
  },
  {
    id: "custom",
    name: "自定义 IMAP",
    host: "",
    port: 993,
    imap_id: false,
    hint: "填写邮箱服务商提供的 IMAP SSL 服务器地址、端口（通常 993）与授权码。",
  },
];

export const DEFAULT_IGNORED_SENDERS = [
  "noreply@github.com",
  "notifications@github.com",
  "no-reply@leetcode.com",
  "10000@qq.com",
];

const ID_RE = /^[a-z0-9_-]{1,24}$/;

export function sanitizeMailboxId(raw, fallback = "mail") {
  const cleaned = String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 24);
  if (cleaned && ID_RE.test(cleaned)) return cleaned;
  const fb = String(fallback || "mail")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "_")
    .slice(0, 20);
  return fb || `mail_${Date.now().toString(36).slice(-5)}`;
}

export function extractSenderDisplay(sender) {
  const s = String(sender || "").trim();
  if (!s) return "未知发件人";
  const m = s.match(/^\s*"?([^"<]+?)"?\s*<[^>]+>\s*$/);
  if (m && m[1].trim()) return m[1].trim();
  const em = s.match(/<([^>]+)>/);
  if (em) return em[1].trim();
  return s;
}

export function extractSenderDomainOrEmail(sender) {
  const s = String(sender || "").trim().toLowerCase();
  const emMatch = s.match(/<([^>\s]+@[^>\s]+)>/);
  const addr = emMatch ? emMatch[1] : s.match(/[^\s"'<>]+@[^\s"'<>]+/)?.[0] || "";
  if (!addr) return s.slice(0, 64);
  const [local, domain] = addr.split("@");
  if (!domain) return addr;
  // For shared free email providers, ignore the specific sender address rather than the whole domain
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
    "yahoo.com",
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
    ledger_md_path: "",
  };
}

export function loadMailConfig() {
  if (!fs.existsSync(MAIL_CONFIG_PATH)) {
    return defaultConfig();
  }
  try {
    const raw = JSON.parse(fs.readFileSync(MAIL_CONFIG_PATH, "utf8"));
    return {
      ...defaultConfig(),
      ...(raw && typeof raw === "object" ? raw : {}),
      mode: raw?.mode === "recruit_only" ? "recruit_only" : "digest",
      scan_junk: Boolean(raw?.scan_junk),
      mailboxes: Array.isArray(raw?.mailboxes) ? raw.mailboxes : [],
      ignored_senders: Array.isArray(raw?.ignored_senders)
        ? [...new Set(raw.ignored_senders.map((x) => String(x).trim().toLowerCase()).filter(Boolean))]
        : [...DEFAULT_IGNORED_SENDERS],
      extra_keywords: Array.isArray(raw?.extra_keywords)
        ? [...new Set(raw.extra_keywords.map((x) => String(x).trim()).filter(Boolean))]
        : [],
    };
  } catch {
    return defaultConfig();
  }
}

export function saveMailConfig(cfg) {
  fs.mkdirSync(MAIL_CONFIG_DIR, { recursive: true });
  const normalized = {
    mailboxes: Array.isArray(cfg.mailboxes) ? cfg.mailboxes : [],
    mode: cfg.mode === "recruit_only" ? "recruit_only" : "digest",
    scan_junk: Boolean(cfg.scan_junk),
    auto_poll_minutes: Math.max(0, Math.min(1440, Number(cfg.auto_poll_minutes ?? 30) || 0)),
    default_lookback_days: Math.max(1, Math.min(60, Number(cfg.default_lookback_days ?? 7) || 7)),
    ignored_senders: [
      ...new Set((cfg.ignored_senders || []).map((x) => String(x).trim().toLowerCase()).filter(Boolean)),
    ],
    extra_keywords: [
      ...new Set((cfg.extra_keywords || []).map((x) => String(x).trim()).filter(Boolean)),
    ],
    python_bin: String(cfg.python_bin || "").trim(),
    ledger_md_path: String(cfg.ledger_md_path || "").trim(),
  };
  const tmpPath = `${MAIL_CONFIG_PATH}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPath, JSON.stringify(normalized, null, 2) + "\n", "utf8");
  fs.renameSync(tmpPath, MAIL_CONFIG_PATH);
  return normalized;
}

export function resolveSecretFilePath(mb) {
  const raw = String(mb?.secret_file || "").trim();
  if (raw) {
    return path.isAbsolute(raw) ? raw : path.join(MAIL_CONFIG_DIR, raw);
  }
  return path.join(MAIL_CONFIG_DIR, `${sanitizeMailboxId(mb?.id)}_auth.dpapi`);
}

export function hasMailboxCredential(mb) {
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

export function getPublicMailConfig() {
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
      extra_folder_hints: Array.isArray(mb.extra_folder_hints) ? mb.extra_folder_hints : ["junk", "spam", "垃圾"],
      has_secret: hasMailboxCredential(mb),
      env_key: `MAIL_WATCH_SECRET_${String(mb.id || "").replace(/[^A-Za-z0-9]/g, "_").toUpperCase()}`,
    })),
  };
}

/**
 * Encrypts an IMAP auth code with Windows DPAPI via stdin so the secret never
 * appears in CLI arguments, process listings, environment variables, or logs.
 */
export function saveDpapiSecret(secretFile, plainSecret) {
  if (process.platform !== "win32") {
    throw new Error("非 Windows 环境请使用环境变量 MAIL_WATCH_SECRET_<ID> 提供授权码。");
  }
  const secret = String(plainSecret || "").trim();
  if (!secret) {
    throw new Error("授权码不能为空");
  }
  fs.mkdirSync(path.dirname(secretFile), { recursive: true });
  const escapedPath = secretFile.replace(/'/g, "''");
  const psScript = [
    "$ErrorActionPreference = 'Stop'",
    "$raw = [Console]::In.ReadToEnd().TrimEnd([char]13, [char]10)",
    "if ([string]::IsNullOrEmpty($raw)) { throw 'Empty secret' }",
    "$sec = ConvertTo-SecureString -String $raw -AsPlainText -Force",
    `$sec | ConvertFrom-SecureString | Set-Content -LiteralPath '${escapedPath}' -Encoding UTF8`,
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
        // ignore
      }
      reject(new Error("DPAPI 加密超时"));
    }, 15000);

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
        reject(new Error(`DPAPI 加密失败：${stderr.trim() || `exit ${code}`}`));
      } else {
        resolve(secretFile);
      }
    });
    child.stdin.write(secret, "utf8");
    child.stdin.end();
  });
}

export function deleteMailboxSecret(mb) {
  const sf = resolveSecretFilePath(mb);
  const rel = path.relative(MAIL_CONFIG_DIR, sf);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return false;
  try {
    if (fs.existsSync(sf)) {
      fs.unlinkSync(sf);
      return true;
    }
  } catch {
    // non-fatal
  }
  return false;
}

export async function resolveMailPython(cfg = null) {
  const conf = cfg || loadMailConfig();
  const candidates = [
    conf.python_bin,
    process.env.WECHAT_NEWSSTAND_PYTHON,
    process.env.WECHAT_DECRYPT_PYTHON,
  ].filter(Boolean);

  const decryptDir =
    process.env.WECHAT_DECRYPT_DIR ||
    path.join(os.homedir(), ".wechat-report", "wechat-decrypt");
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
        timeout: 5000,
      });
      const lines = stdout
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && fs.existsSync(l) && !/WindowsApps\\python\.exe$/i.test(l));
      if (lines.length > 0) return { bin: lines[0], argsPrefix: [] };
    } catch {
      // fall through
    }
    try {
      const { stdout } = await execFileAsync("where.exe", ["py"], {
        windowsHide: true,
        timeout: 5000,
      });
      const line = stdout.split(/\r?\n/).map((l) => l.trim()).find(Boolean);
      if (line) return { bin: line, argsPrefix: ["-3"] };
    } catch {
      // fall through
    }
  }
  return { bin: "python3", argsPrefix: [] };
}

export async function runCheckMail({
  mailboxId = "",
  testOnly = false,
  dryRun = false,
  days = undefined,
  mode = "",
  scanJunk = undefined,
  extraIgnored = [],
} = {}) {
  const cfg = loadMailConfig();
  const py = await resolveMailPython(cfg);
  const cliArgs = [...py.argsPrefix, CHECK_MAIL_SCRIPT, "--config", MAIL_CONFIG_PATH];
  if (mailboxId) cliArgs.push("--mailbox", String(mailboxId));
  if (testOnly) cliArgs.push("--test");
  if (dryRun) cliArgs.push("--dry-run");
  if (mode === "digest" || mode === "recruit_only") cliArgs.push("--mode", mode);
  if (scanJunk === true) cliArgs.push("--scan-junk");
  if (days !== undefined && Number.isFinite(Number(days))) {
    cliArgs.push("--days", String(Math.max(1, Math.min(60, Number(days)))));
  }
  for (const ig of extraIgnored || []) {
    const v = String(ig || "").trim();
    if (v) cliArgs.push("--ignore", v);
  }

  try {
    const { stdout } = await execFileAsync(py.bin, cliArgs, {
      maxBuffer: 8 * 1024 * 1024,
      timeout: 90000,
      windowsHide: true,
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
    });
    const parsed = JSON.parse(stdout);
    return parsed;
  } catch (err) {
    // check_mail.py returns exit code 1 for --test failures while still emitting valid JSON
    const maybeOut = String(err?.stdout || "").trim();
    if (maybeOut.startsWith("{")) {
      try {
        return JSON.parse(maybeOut);
      } catch {
        // fall through
      }
    }
    return {
      status: "partial_or_error",
      checked_at: new Date().toISOString().slice(0, 16).replace("T", " "),
      message: `邮件脚本运行失败：${String(err?.stderr || err?.message || err).slice(0, 260)}`,
      mailboxes: [],
      new_hits: [],
    };
  }
}

export function appendHitsToLedger(ledgerPath, hits) {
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

    const recruitCats = new Set(["面试", "笔试测评", "录用Offer", "进度通知", "感谢信拒信"]);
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
      const cat = escCell(h.category || "其他招聘");
      const hints = [];
      if (Array.isArray(h.time_hints) && h.time_hints.length) hints.push(h.time_hints.join(" / "));
      if (Array.isArray(h.meeting_links) && h.meeting_links.length) {
        hints.push(h.meeting_links.map((u) => `[链接](${u})`).join(" "));
      }
      const timeCol = hints.length ? escCell(hints.join(" · ")) : "—";
      nextRows.push(`| ${dateStr} | ${mbShort} | ${senderDisp} | ${cat} | ${subj} | ${timeCol} | 待处理 |`);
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
