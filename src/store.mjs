import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";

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

  getReportDetail(reportId = null) {
    const syncRes = this.syncReportsAndIngestSchedules();
    const target = reportId
      ? syncRes.rawMap.get(reportId) || (syncRes.reports[0] && syncRes.rawMap.get(syncRes.reports[0].id))
      : syncRes.reports[0] && syncRes.rawMap.get(syncRes.reports[0].id);

    return {
      reports: syncRes.reports,
      activeReport: target ? { ...target, _raw: undefined, detail: target._raw } : null,
      schedules: this.listSchedules("all"),
      stats: {
        reportCount: syncRes.reports.length,
        dailyCount: syncRes.reports.filter((r) => r.period === "daily").length,
        weeklyCount: syncRes.reports.filter((r) => r.period === "weekly").length,
        pendingSchedules: this.listSchedules("pending").length,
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
        "# 微信日报与日程｜待办与 Deadline 清单",
        "",
        `> 自动同步自每期微信日报/周报与私聊约定，最近更新：${formatLocalIso()}`,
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
