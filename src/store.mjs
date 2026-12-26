import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { extractSenderDisplay, extractSenderDomainOrEmail } from "./mail.mjs";

export const REPORTS_ROOT =
  process.env.WECHAT_SUMMARY_ROOT ||
  path.join(os.homedir(), "Documents", "wechat-summary");

export const SCHEDULES_MD_PATH =
  process.env.WECHAT_NEWSSTAND_SCHEDULES_MD ||
  path.join(os.homedir(), ".wechat-report", "schedules.md");

export const DEFAULT_OWNER = (process.env.WECHAT_NEWSSTAND_OWNER || "我").trim();

export function localTzOffsetString(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const pad = (n) => String(n).padStart(2, "0");
  const tzOffsetMin = -d.getTimezoneOffset();
  const sign = tzOffsetMin >= 0 ? "+" : "-";
  const absMin = Math.abs(tzOffsetMin);
  return `${sign}${pad(Math.floor(absMin / 60))}:${pad(absMin % 60)}`;
}

export function formatLocalIso(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${localTzOffsetString(d)}`;
}

function formatYmdLocal(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function weekdayZhShort(dateInput) {
  return ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][dateInput.getDay()];
}

function isoWeekSlug(dateInput) {
  const d = new Date(Date.UTC(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function hasInflightRunDir(period, slug, maxAgeMs = 15 * 60 * 1000) {
  const periodDir = path.join(REPORTS_ROOT, period);
  if (!fs.existsSync(periodDir)) return false;
  const nowMs = Date.now();
  try {
    const entries = fs.readdirSync(periodDir, { withFileTypes: true });
    for (const ent of entries) {
      if (!ent.isDirectory() || !ent.name.startsWith(`${slug}_`)) continue;
      const runDir = path.join(periodDir, ent.name);
      const repJson = path.join(runDir, "report", "report.json");
      if (fs.existsSync(repJson)) continue;
      let mtimeMs = fs.statSync(runDir).mtimeMs;
      const repDir = path.join(runDir, "report");
      if (fs.existsSync(repDir)) {
        mtimeMs = Math.max(mtimeMs, fs.statSync(repDir).mtimeMs);
      }
      if (nowMs - mtimeMs < maxAgeMs) return true;
    }
  } catch {
    // ignore read errors
  }
  return false;
}

export function parseDueIso(dueText, fallbackYear = new Date().getFullYear()) {
  const s = String(dueText || "").trim();
  if (!s) return null;
  const tz = localTzOffsetString();
  // Match YYYY-MM-DD [HH:MM]
  let m = s.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2}))?/);
  if (m) {
    const pad = (n) => String(n).padStart(2, "0");
    const hh = m[4] ? pad(m[4]) : "18";
    const mm = m[5] ? pad(m[5]) : "00";
    return `${m[1]}-${pad(m[2])}-${pad(m[3])}T${hh}:${mm}:00${tz}`;
  }
  // Match M月D日 [HH:MM]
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
    const diffDays = (new Date(dueIso).getTime() - Date.now()) / 86400000;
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
  if (!fs.existsSync(rootDir)) return found;
  function walk(dir, depth = 0) {
    if (depth > 5) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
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

export class NewsstandStore {
  constructor(dataDir) {
    this.dataDir = dataDir;
    fs.mkdirSync(dataDir, { recursive: true });
    this.dbPath = path.join(dataDir, "newsstand.db");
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
        category TEXT NOT NULL DEFAULT '其他招聘',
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
        const stat = fs.statSync(filePath);
        const raw = fs.readFileSync(filePath, "utf8");
        const parsed = JSON.parse(raw);
        const rel = path.relative(REPORTS_ROOT, path.dirname(filePath)).replace(/\\/g, "/");
        const reportId = crypto.createHash("sha1").update(rel).digest("hex").slice(0, 12);
        const meta = parsed.meta || {};
        const win = meta.window || {};
        const stats = parsed.stats || {};
        const sem = parsed.semantic || {};
        const dir = path.dirname(filePath);
        const mdPath = path.join(dir, "report.md");
        const htmlPath = path.join(dir, "report.newspaper.html");
        reports.push({
          id: reportId,
          rel,
          filePath,
          mdPath: fs.existsSync(mdPath) ? mdPath : null,
          htmlPath: fs.existsSync(htmlPath) ? htmlPath : null,
          mtimeMs: Math.floor(stat.mtimeMs),
          title: meta.title || "微信群聊简报",
          period: win.period || "daily",
          periodLabel: win.label || "日报",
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
          _raw: parsed,
        });
      } catch {
        // skip unreadable or partial report.json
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
      const prev = this.db
        .prepare("SELECT mtime_ms FROM ingested_reports WHERE report_id = ?")
        .get(rep.id);
      if (prev && Number(prev.mtime_ms) === rep.mtimeMs) continue;

      syncedReports++;
      const sem = rep._raw?.semantic || {};
      const baseYear = Number((rep.rangeText || "").slice(0, 4)) || new Date().getFullYear();

      const candidates = [];
      const seenEvIds = new Set();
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
          report_id: rep.id,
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
          due_display: dueAt ? dueAt.slice(0, 10) : "待我跟进",
          priority: "high",
          owner: DEFAULT_OWNER,
          source_group: String(fm.chat_name || "").trim(),
          notes: String(fm.action || "").trim(),
          report_id: rep.id,
        });
      }

      for (const c of candidates) {
        const res = this.upsertSchedule(c, { fromReport: true });
        if (res.created) newSchedules++;
      }

      this.db
        .prepare(
          "INSERT INTO ingested_reports (report_id, file_path, mtime_ms, ingested_at) VALUES (?, ?, ?, ?) ON CONFLICT(report_id) DO UPDATE SET mtime_ms = excluded.mtime_ms, ingested_at = excluded.ingested_at"
        )
        .run(rep.id, rep.filePath, rep.mtimeMs, formatLocalIso());
    }

    if (newSchedules > 0 || !fs.existsSync(SCHEDULES_MD_PATH)) {
      this.writeSchedulesMarkdown();
    }

    return {
      reports: reports.map(({ _raw, ...meta }) => meta),
      rawMap: new Map(reports.map((r) => [r.id, r])),
      syncedReports,
      newSchedules,
    };
  }

  setMailMeta(key, value) {
    this.db
      .prepare(
        "INSERT INTO mail_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
      )
      .run(String(key), String(value ?? ""));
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
      lastMailboxes: mailboxes,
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
      updated_at: row.updated_at,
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
    const rows =
      status && status !== "all"
        ? this.db.prepare(sql).all(status)
        : this.db.prepare(sql).all();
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
      const keySrc = uid
        ? `${mbId}|${folder}|${uv}|${uid}`
        : `${mbId}|${h.date || ""}|${h.from || ""}|${h.subject || ""}`;
      const dedupeKey = crypto.createHash("sha1").update(keySrc).digest("hex");
      const senderShort = extractSenderDisplay(h.from || "");
      const links = Array.isArray(h.meeting_links) ? h.meeting_links : [];
      const times = Array.isArray(h.time_hints) ? h.time_hints : [];

      const existing = this.db.prepare("SELECT id FROM mail_hits WHERE dedupe_key = ?").get(dedupeKey);
      if (existing) continue;

      const info = this.db
        .prepare(`
          INSERT INTO mail_hits (
            dedupe_key, mailbox_id, mailbox_label, folder, uid, received_at,
            sender, sender_short, subject, category, snippet,
            meeting_links_json, time_hints_json, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)
        `)
        .run(
          dedupeKey,
          mbId,
          String(h.mailbox_label || mbId).trim(),
          folder,
          uid,
          String(h.date || "").trim(),
          String(h.from || "").trim(),
          senderShort,
          String(h.subject || "").trim(),
          String(h.category || "其他招聘").trim(),
          String(h.snippet || "").trim().slice(0, 600),
          JSON.stringify(links),
          JSON.stringify(times),
          now,
          now
        );

      const newId = Number(info.lastInsertRowid);
      const shouldAutoSchedule =
        ["面试", "笔试测评", "录用Offer"].includes(h.category) ||
        (["进度通知", "日程行程", "校务科研"].includes(h.category) && (links.length > 0 || times.length > 0));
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
    this.db
      .prepare("UPDATE mail_hits SET status = ?, updated_at = ? WHERE id = ?")
      .run(next, formatLocalIso(), Number(id));
    return this._hydrateMailRow(this.db.prepare("SELECT * FROM mail_hits WHERE id = ?").get(Number(id)));
  }

  promoteMailToSchedule(id, { fromAuto = false } = {}) {
    const row = this.db.prepare("SELECT * FROM mail_hits WHERE id = ?").get(Number(id));
    if (!row) return null;
    const hit = this._hydrateMailRow(row);
    const baseYear = Number((hit.received_at || "").slice(0, 4)) || new Date().getFullYear();
    const timeBlob = [...hit.time_hints, hit.subject].join(" ");
    const dueAt = parseDueIso(timeBlob, baseYear);
    const dueDisplay =
      hit.time_hints[0] ||
      (dueAt ? dueAt.slice(0, 10) : hit.category === "面试" ? "待确认时间" : "来自邮件");
    const kind =
      ["面试", "日程行程"].includes(hit.category)
        ? "event"
        : ["笔试测评", "录用Offer", "校务科研"].includes(hit.category)
          ? "deadline"
          : "todo";
    const priority = ["面试", "笔试测评", "录用Offer", "日程行程"].includes(hit.category) ? "high" : "medium";
    const notesParts = [
      hit.category ? `[${hit.category}]` : "",
      hit.meeting_links.length ? `链接：${hit.meeting_links.join(" / ")}` : "",
      hit.snippet ? hit.snippet.slice(0, 140) : "",
    ].filter(Boolean);
    const shortName = (hit.sender_short || hit.sender || "邮件").slice(0, 24);
    const res = this.upsertSchedule(
      {
        title: `[${hit.category}] ${hit.subject || shortName}`.slice(0, 120),
        kind,
        due_at: dueAt,
        due_display: dueDisplay,
        priority,
        owner: DEFAULT_OWNER,
        source_group: `邮件 · ${shortName}`,
        notes: notesParts.join(" · "),
      },
      { fromReport: fromAuto }
    );
    if (res?.schedule?.id) {
      this.db
        .prepare("UPDATE mail_hits SET schedule_id = ?, updated_at = ? WHERE id = ?")
        .run(res.schedule.id, formatLocalIso(), hit.id);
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
      this.db
        .prepare("INSERT OR IGNORE INTO mail_ignored_rules (pattern, note, created_at) VALUES (?, '', ?)")
        .run(norm, now);
    }
  }

  addIgnoredRule(pattern, note = "") {
    const norm = String(pattern || "").trim().toLowerCase();
    if (!norm) return null;
    this.db
      .prepare(
        "INSERT INTO mail_ignored_rules (pattern, note, created_at) VALUES (?, ?, ?) ON CONFLICT(pattern) DO UPDATE SET note = CASE WHEN excluded.note <> '' THEN excluded.note ELSE mail_ignored_rules.note END"
      )
      .run(norm, String(note || "").trim(), formatLocalIso());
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
    this.addIgnoredRule(pattern, `从邮件「${String(row.subject || "").slice(0, 30)}」拉黑`);
    // Mark all hits matching this pattern as ignored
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
      ignoredRules: this.listIgnoredRules(),
    };
  }

  getReportFreshness(reports = []) {
    const now = new Date();
    const today = formatYmdLocal(now);
    const yesterdayObj = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yesterday = formatYmdLocal(yesterdayObj);
    const yesterdayWeekday = weekdayZhShort(yesterdayObj);

    const hasYesterdayDaily = reports.some(
      (r) =>
        r.period === "daily" &&
        (r.slug === yesterday || String(r.rangeText || "").startsWith(yesterday))
    );
    const yesterdayInFlight = !hasYesterdayDaily && hasInflightRunDir("daily", yesterday);

    // Last completed Monday-Sunday natural week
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
      (r) =>
        r.period === "weekly" &&
        (r.slug === lastWeekSlug || String(r.rangeText || "").includes(lastWeekStart))
    );
    const lastWeekInFlight = !hasLastWeekly && hasInflightRunDir("weekly", lastWeekSlug);

    const hasWeChatSetup =
      reports.length > 0 || fs.existsSync(path.join(os.homedir(), ".wechat-report", "config.yaml"));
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
      missingWeekly:
        hasWeChatSetup && usesWeekly && !hasLastWeekly && !lastWeekInFlight
          ? { slug: lastWeekSlug, start: lastWeekStart, end: lastWeekEnd }
          : null,
      checkedAt: formatLocalIso(now),
    };
  }

  getReportDetail(reportId = null, extraMail = null) {
    const syncRes = this.syncReportsAndIngestSchedules();
    const target = reportId
      ? syncRes.rawMap.get(reportId) || (syncRes.reports[0] && syncRes.rawMap.get(syncRes.reports[0].id))
      : syncRes.reports[0] && syncRes.rawMap.get(syncRes.reports[0].id);
    const mail = this.getMailBundle();
    if (extraMail) mail.config = extraMail;
    const freshness = this.getReportFreshness(syncRes.reports);

    return {
      reports: syncRes.reports,
      activeReport: target ? { ...target, _raw: undefined, detail: target._raw } : null,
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
        schedulesMdPath: SCHEDULES_MD_PATH,
      },
      syncInfo: {
        syncedReports: syncRes.syncedReports,
        newSchedules: syncRes.newSchedules,
      },
    };
  }

  upsertSchedule(input, { fromReport = false } = {}) {
    const now = formatLocalIso();
    const title = String(input.title || "").trim();
    if (!title) throw new Error("日程标题不能为空");
    const kind = ["deadline", "event", "todo"].includes(input.kind) ? input.kind : "deadline";
    const priority = ["high", "medium", "low"].includes(input.priority) ? input.priority : "medium";
    const status = ["pending", "done", "cancelled"].includes(input.status) ? input.status : "pending";
    const dueDisplay = String(input.due_display || "").trim();
    const dueAt =
      input.due_at !== undefined
        ? input.due_at
          ? String(input.due_at).trim()
          : null
        : parseDueIso(dueDisplay || title);
    const owner = String(input.owner || "").trim();
    const sourceGroup = String(input.source_group || "").trim();
    const reportId = String(input.report_id || "").trim();
    const notes = String(input.notes || "").trim();

    if (input.id) {
      this.db
        .prepare(`
          UPDATE schedules
          SET title = ?, kind = ?, due_at = ?, due_display = ?, priority = ?,
              status = ?, owner = ?, source_group = ?, notes = ?, updated_at = ?
          WHERE id = ?
        `)
        .run(title, kind, dueAt, dueDisplay, priority, status, owner, sourceGroup, notes, now, Number(input.id));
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
      this.db
        .prepare(
          "UPDATE schedules SET due_at = ?, due_display = ?, priority = ?, notes = ?, updated_at = ? WHERE id = ?"
        )
        .run(dueAt || existing.due_at, dueDisplay || existing.due_display, priority, notes || existing.notes, now, existing.id);
      const updated = this.db.prepare("SELECT * FROM schedules WHERE id = ?").get(existing.id);
      this.writeSchedulesMarkdown();
      return { created: false, duplicate: true, schedule: updated };
    }

    const res = this.db
      .prepare(`
        INSERT INTO schedules (
          dedupe_key, title, kind, due_at, due_display, priority,
          status, owner, source_group, report_id, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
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
    this.db
      .prepare("UPDATE schedules SET status = ?, updated_at = ? WHERE id = ?")
      .run(next, formatLocalIso(), Number(id));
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
      fs.mkdirSync(path.dirname(SCHEDULES_MD_PATH), { recursive: true });
      const pending = this.listSchedules("pending");
      const done = this.listSchedules("done");
      const lines = [
        "# 海马体居委会｜待办与 Deadline 清单",
        "",
        `> 自动同步自每期微信日报/周报、私聊约定与招聘邮件，最近更新：${formatLocalIso()}`,
        "",
        `## 进行中（${pending.length}）`,
        "",
      ];
      if (pending.length === 0) {
        lines.push("暂无待处理日程。");
      } else {
        lines.push("| 状态 | 事项 | 时间 / DDL | 负责人 | 来源 | 备注 |");
        lines.push("| --- | --- | --- | --- | --- | --- |");
        for (const s of pending) {
          const esc = (v) => String(v || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
          const icon = s.priority === "high" ? "🔴" : "🟡";
          lines.push(
            `| ${icon} 待办 | ${esc(s.title)} | ${esc(s.due_display || s.due_at || "待定")} | ${esc(s.owner)} | ${esc(s.source_group)} | ${esc(s.notes)} |`
          );
        }
      }
      if (done.length > 0) {
        lines.push("", `## 已完成（${done.length}）`, "");
        for (const s of done.slice(0, 30)) {
          lines.push(
            `- [x] ~~${s.title}~~（${s.due_display || "无日期"}${s.source_group ? ` · ${s.source_group}` : ""}）`
          );
        }
      }
      fs.writeFileSync(SCHEDULES_MD_PATH, lines.join("\n") + "\n", "utf8");
    } catch {
      // non-fatal
    }
  }

  exportIcs() {
    const pending = this.listSchedules("pending");
    const esc = (s) =>
      String(s || "")
        .replace(/\\/g, "\\\\")
        .replace(/\r?\n/g, "\\n")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;");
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
      "METHOD:PUBLISH",
    ];
    const stamp = toUtc(new Date().toISOString());
    for (const s of pending) {
      if (!s.due_at) continue;
      const dtStart = toUtc(s.due_at);
      if (!dtStart) continue;
      const dtEnd = toUtc(new Date(new Date(s.due_at).getTime() + 30 * 60000).toISOString());
      const tag = s.kind === "deadline" ? "[DDL] " : s.kind === "event" ? "[日程] " : "[待办] ";
      lines.push("BEGIN:VEVENT");
      lines.push(`UID:wechat-newsstand-${s.id}@local`);
      lines.push(`DTSTAMP:${stamp}`);
      lines.push(`DTSTART:${dtStart}`);
      lines.push(`DTEND:${dtEnd}`);
      lines.push(`SUMMARY:${esc(tag + s.title)}`);
      const desc = [
        s.source_group ? `来源：${s.source_group}` : "",
        s.owner ? `相关人：${s.owner}` : "",
        s.notes,
      ]
        .filter(Boolean)
        .join("\n");
      if (desc) lines.push(`DESCRIPTION:${esc(desc)}`);
      lines.push("END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    const ics = lines.join("\r\n");
    const savedPath = path.join(this.dataDir, "wechat_schedules.ics");
    fs.writeFileSync(savedPath, ics, "utf8");
    return { ics, savedPath };
  }

  close() {
    this.db.close();
  }
}
