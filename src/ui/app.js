import { App } from "@modelcontextprotocol/ext-apps";

const IS_DEMO = Boolean(typeof window !== "undefined" && window.__NEWSSTAND_DEMO__);
const app = IS_DEMO ? null : new App({ name: "微信日报与日程", version: "1.0.0" }, {});

const FONT_SIZES = [14, 15.5, 17.5];
const state = {
  data: null,
  loading: true,
  busy: false,
  error: null,
  fontIdx: 1,
  periodFilter: "all",
  groupFilter: "all",
  search: "",
  narrowTab: "paper",
  showAddForm: false,
  editingSched: null,
  showDone: false,
  icsModal: null,
  toast: "",
  hostCaps: {},
};

let demoStore = null;

function formatDateYmd(dateObj) {
  const p = (n) => String(n).padStart(2, "0");
  return `${dateObj.getFullYear()}-${p(dateObj.getMonth() + 1)}-${p(dateObj.getDate())}`;
}

function addDays(baseDate, offsetDays) {
  const d = new Date(baseDate.getTime());
  d.setDate(d.getDate() + offsetDays);
  return d;
}

function weekdayZh(dateObj) {
  return ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][dateObj.getDay()];
}

function hydrateDemoStore(rawDemo) {
  const now = new Date();
  const yesterday = addDays(now, -1);
  const weekStart = addDays(now, -7);
  const weekEnd = addDays(now, -1);

  const reports = (rawDemo.reports || []).map((r) => {
    const clone = JSON.parse(JSON.stringify(r));
    if (clone.period === "daily") {
      const ymd = formatDateYmd(yesterday);
      clone.rangeText = ymd;
      clone.detail.meta.window.range_text = `${ymd}（${weekdayZh(yesterday)}）`;
    } else if (clone.period === "weekly") {
      const range = `${formatDateYmd(weekStart)} ~ ${formatDateYmd(weekEnd)}`;
      clone.rangeText = range;
      clone.detail.meta.window.range_text = range;
      if (Array.isArray(clone.detail.semantic.daily)) {
        clone.detail.semantic.daily = clone.detail.semantic.daily.map((row, idx) => {
          const d = addDays(weekStart, idx + 1);
          return { ...row, date: `${formatDateYmd(d).slice(5)} ${weekdayZh(d)}` };
        });
      }
    }
    return clone;
  });

  const schedules = (rawDemo.schedules || []).map((s, idx) => {
    const item = { ...s, id: s.id || idx + 1 };
    if (typeof item.relative_days === "number") {
      const target = addDays(now, item.relative_days);
      target.setHours(item.due_hour ?? 18, item.due_minute ?? 0, 0, 0);
      item.due_at = target.toISOString();
      const hh = String(target.getHours()).padStart(2, "0");
      const mm = String(target.getMinutes()).padStart(2, "0");
      const timeSuffix = item.show_time ? ` ${hh}:${mm}` : "";
      item.due_display = `${formatDateYmd(target)}（${weekdayZh(target)}）${timeSuffix}`;
    }
    return item;
  });

  return {
    reports,
    schedules,
    nextId: schedules.reduce((m, s) => Math.max(m, s.id), 0) + 1,
    repoUrl: rawDemo.repoUrl || "https://github.com/guaibei/wechat-newsstand",
  };
}

function demoBuildPayload(reportId = null) {
  const reports = demoStore.reports.map(({ detail, ...meta }) => meta);
  const target =
    (reportId && demoStore.reports.find((r) => r.id === reportId)) || demoStore.reports[0] || null;
  const sortedSchedules = [...demoStore.schedules].sort((a, b) => {
    if (a.status !== b.status) return a.status === "pending" ? -1 : 1;
    const ad = a.due_at ? new Date(a.due_at).getTime() : Number.MAX_SAFE_INTEGER;
    const bd = b.due_at ? new Date(b.due_at).getTime() : Number.MAX_SAFE_INTEGER;
    return ad - bd;
  });
  return {
    reports,
    activeReport: target,
    schedules: sortedSchedules,
    stats: {
      reportCount: reports.length,
      dailyCount: reports.filter((r) => r.period === "daily").length,
      weeklyCount: reports.filter((r) => r.period === "weekly").length,
      pendingSchedules: sortedSchedules.filter((s) => s.status === "pending").length,
    },
    syncInfo: { syncedReports: 0, newSchedules: 0 },
  };
}

function demoBuildIcs() {
  const escIcs = (s) =>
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
    "PRODID:-//guaibei//WeChat Newsstand Demo//ZH",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  const stamp = toUtc(new Date().toISOString());
  for (const s of demoStore.schedules.filter((x) => x.status === "pending" && x.due_at)) {
    const dtStart = toUtc(s.due_at);
    if (!dtStart) continue;
    const dtEnd = toUtc(new Date(new Date(s.due_at).getTime() + 30 * 60000).toISOString());
    const tag = s.kind === "deadline" ? "[DDL] " : s.kind === "event" ? "[日程] " : "[待办] ";
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:wechat-newsstand-demo-${s.id}@local`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART:${dtStart}`);
    lines.push(`DTEND:${dtEnd}`);
    lines.push(`SUMMARY:${escIcs(tag + s.title)}`);
    const desc = [s.source_group ? `来源：${s.source_group}` : "", s.notes].filter(Boolean).join("\n");
    if (desc) lines.push(`DESCRIPTION:${escIcs(desc)}`);
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return { ics: lines.join("\r\n"), savedPath: "wechat-schedules.ics（浏览器直接下载）" };
}

let toastTimer = null;
function showToast(msg) {
  state.toast = msg;
  render();
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    state.toast = "";
    render();
  }, 2400);
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function applyFontSize() {
  document.documentElement.style.setProperty("--base-size", `${FONT_SIZES[state.fontIdx]}px`);
}

function dueBadge(sched) {
  if (!sched.due_at) {
    return { text: sched.due_display || "待定", cls: "" };
  }
  const due = new Date(sched.due_at);
  if (Number.isNaN(due.getTime())) {
    return { text: sched.due_display || sched.due_at, cls: "" };
  }
  const label = sched.due_display || sched.due_at.slice(0, 10);
  if (sched.status === "done") return { text: label, cls: "" };
  const diffMs = due.getTime() - Date.now();
  const diffDays = Math.ceil(diffMs / 86400000);
  if (diffMs < 0) {
    const ago = Math.abs(Math.floor(diffMs / 86400000));
    return { text: `${label} · 已过 ${ago > 0 ? ago + "天" : "截止"}`, cls: "rose", level: "urgent" };
  }
  if (diffDays <= 3) {
    const hrs = Math.max(1, Math.ceil(diffMs / 3600000));
    return { text: `${label} · 剩 ${hrs <= 36 ? hrs + "h" : diffDays + "天"}`, cls: "rose", level: "urgent" };
  }
  if (diffDays <= 7) {
    return { text: `${label} · 剩 ${diffDays}天`, cls: "amber", level: "soon" };
  }
  return { text: `${label} · 剩 ${diffDays}天`, cls: "group", level: "normal" };
}

function toDatetimeLocal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

async function callServer(name, args = {}) {
  if (IS_DEMO) {
    if (name === "ui_load") {
      state.data = demoBuildPayload(args.report_id || null);
      render();
      return state.data;
    }
    if (name === "ui_toggle_schedule") {
      const target = demoStore.schedules.find((s) => s.id === args.id);
      if (target) target.status = args.status || (target.status === "done" ? "pending" : "done");
      state.data = demoBuildPayload(args.active_report_id || null);
      render();
      return state.data;
    }
    if (name === "ui_save_schedule") {
      if (args.id) {
        const idx = demoStore.schedules.findIndex((s) => s.id === args.id);
        if (idx >= 0) demoStore.schedules[idx] = { ...demoStore.schedules[idx], ...args };
      } else {
        demoStore.schedules.push({
          id: demoStore.nextId++,
          status: "pending",
          source_group: args.source_group || "手动新增",
          ...args,
        });
      }
      state.data = demoBuildPayload(args.active_report_id || null);
      render();
      return state.data;
    }
    if (name === "ui_delete_schedule") {
      demoStore.schedules = demoStore.schedules.filter((s) => s.id !== args.id);
      state.data = demoBuildPayload(args.active_report_id || null);
      render();
      return state.data;
    }
    if (name === "ui_export_ics") {
      return demoBuildIcs();
    }
    return null;
  }

  state.busy = true;
  render();
  try {
    const res = await app.callServerTool({ name, arguments: args });
    if (res?.isError) {
      showToast(res?.content?.[0]?.text || "操作失败");
      return null;
    }
    if (res?.structuredContent?.reports !== undefined) {
      state.data = res.structuredContent;
    }
    return res?.structuredContent || res;
  } catch (err) {
    showToast(`调用失败：${err?.message || err}`);
    return null;
  } finally {
    state.busy = false;
    render();
  }
}

function renderArchive(data) {
  const reports = (data.reports || []).filter((r) =>
    state.periodFilter === "all" ? true : r.period === state.periodFilter
  );
  const activeId = data.activeReport?.id;
  return `
    <aside class="archive-col ${state.narrowTab !== "archive" ? "col-hidden-narrow" : ""}">
      <div class="col-heading">
        <span>历期速览</span>
        <span style="font-size:12px; color:var(--ink-muted);">${reports.length} 期</span>
      </div>
      <div class="filter-row">
        ${[
          ["all", "全部"],
          ["daily", "日报"],
          ["weekly", "周报"],
        ]
          .map(
            ([k, lbl]) =>
              `<button class="chip ${state.periodFilter === k ? "active" : ""}" data-action="period-filter" data-val="${k}">${lbl}</button>`
          )
          .join("")}
      </div>
      ${
        reports.length
          ? reports
              .map(
                (r) => `
              <button class="archive-item ${r.id === activeId ? "active" : ""}" data-action="select-report" data-id="${esc(r.id)}">
                <div class="archive-date">
                  <span>${esc(r.rangeText || r.slug)}</span>
                  <span class="archive-badge ${r.period === "weekly" ? "weekly" : ""}">${esc(r.periodLabel)}</span>
                </div>
                <div class="archive-snippet">${esc(r.oneLiner || r.title)}</div>
              </button>`
              )
              .join("")
          : `<div class="empty">暂无期数</div>`
      }
    </aside>
  `;
}

function matchesFilter(text, chatName) {
  if (state.groupFilter !== "all" && chatName && chatName !== state.groupFilter) {
    return false;
  }
  const q = state.search.trim().toLowerCase();
  if (!q) return true;
  return String(text || "").toLowerCase().includes(q);
}

function isResolvedNoise(text) {
  return /已办结|已扫码完成|无需再跟进|已回复解决|已完成/.test(String(text || ""));
}

function renderPaper(data) {
  const active = data.activeReport;
  if (!active || !active.detail) {
    return `
      <main class="paper ${state.narrowTab !== "paper" ? "col-hidden-narrow" : ""}">
        <div class="empty">
          <div style="font-weight:700; margin-bottom:4px;">暂无已生成的微信日报 / 周报</div>
          <div style="font-size:13px;">点击右上角「刷新」或在对话里说“出今天的日报”。</div>
        </div>
      </main>
    `;
  }

  const raw = active.detail;
  const meta = raw.meta || {};
  const win = meta.window || {};
  const sem = raw.semantic || {};
  const chats = meta.chats || [];

  const topics = (sem.topics || []).filter((t) =>
    matchesFilter(`${t.title} ${t.summary} ${(t.points || []).join(" ")} ${t.chat_name || ""}`, t.chat_name || "")
  );

  // 自动过滤掉“已办结/已回复”的无效条目
  const forMe = (sem.for_me || []).filter((f) => {
    const combined = `${f.title} ${f.action || ""}`;
    if (isResolvedNoise(combined)) return false;
    return matchesFilter(`${combined} ${f.chat_name || ""}`, f.chat_name || "");
  });

  const dailyList = sem.daily || [];
  const links = (sem.links || []).filter((l) =>
    matchesFilter(`${l.title || ""} ${l.note || ""}`, "")
  );

  let sec = 1;
  const nextNo = () => `0${sec++}`;

  return `
    <main class="paper ${state.narrowTab !== "paper" ? "col-hidden-narrow" : ""}">
      <header class="masthead">
        <div class="masthead-kicker">5 分钟速览 · ${esc(win.label || active.periodLabel)}</div>
        <h1 class="masthead-title">${esc(meta.title || active.title)}</h1>
        <div class="masthead-sub">
          <span>📅 ${esc(win.range_text || active.rangeText)}</span>
          <span>·</span>
          <span>覆盖 ${chats.length} 个关注群</span>
        </div>
      </header>

      <section class="lead-box">
        <div class="lead-label">一句话看懂本期</div>
        <p class="lead-text">${esc(sem.one_liner || "")}</p>
      </section>

      <div class="search-bar">
        <input id="paper-search" type="text" placeholder="快速搜索关键词..." value="${esc(state.search)}" style="flex:1; min-width:160px;" />
        <select id="group-filter" style="max-width:210px;">
          <option value="all" ${state.groupFilter === "all" ? "selected" : ""}>全部群（${chats.length}）</option>
          ${chats
            .map(
              (c) =>
                `<option value="${esc(c.name)}" ${state.groupFilter === c.name ? "selected" : ""}>${esc(c.name)}</option>`
            )
            .join("")}
        </select>
      </div>

      ${
        forMe.length
          ? `
        <div class="sec-head">
          <span class="sec-pill">${nextNo()}</span>
          <h2 class="sec-title">待我跟进（未办结）</h2>
        </div>
        <div class="forme-list">
          ${forMe
            .map(
              (f) => `
            <div class="forme-card">
              ${f.chat_name ? `<div style="margin-bottom:4px;"><span class="tag group">${esc(f.chat_name)}</span></div>` : ""}
              <div class="forme-title">${esc(f.title)}</div>
              ${f.action ? `<div class="forme-action">→ ${esc(f.action)}</div>` : ""}
            </div>`
            )
            .join("")}
        </div>`
          : ""
      }

      ${
        dailyList.length
          ? `
        <div class="sec-head">
          <span class="sec-pill green">${nextNo()}</span>
          <h2 class="sec-title">每日一句话回顾</h2>
        </div>
        <table class="news-table">
          <thead><tr><th style="width:120px;">日期</th><th>要点</th></tr></thead>
          <tbody>
            ${dailyList
              .map(
                (d) => `
              <tr>
                <td><strong>${esc(d.date)}</strong></td>
                <td>${esc(d.headline)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>`
          : ""
      }

      <div class="sec-head">
        <span class="sec-pill blue">${nextNo()}</span>
        <h2 class="sec-title">本期核心重点（${topics.length}）</h2>
      </div>
      ${
        topics.length
          ? topics
              .map(
                (t) => `
            <article class="story">
              <div class="story-meta">
                ${t.chat_name ? `<span class="tag group">${esc(t.chat_name)}</span>` : ""}
                ${(t.tags || []).slice(0, 2).map((tg) => `<span class="tag">${esc(tg)}</span>`).join("")}
              </div>
              <h3 class="story-title">${esc(t.title)}</h3>
              ${t.summary ? `<p class="story-summary">${esc(t.summary)}</p>` : ""}
              ${
                (t.points || []).length
                  ? `<ul class="story-points">${t.points.slice(0, 3).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`
                  : ""
              }
            </article>`
              )
              .join("")
          : `<div class="empty">当前筛选下暂无重点事项</div>`
      }

      ${
        links.length
          ? `
        <div class="sec-head">
          <span class="sec-pill green">${nextNo()}</span>
          <h2 class="sec-title">重要链接</h2>
        </div>
        ${links
          .map(
            (l) => `
          <div class="link-item">
            <div style="min-width:0;">
              <div style="font-weight:700; font-family:var(--font-hand);">${esc(l.title || l.url)}</div>
              ${l.note ? `<div style="font-size:12.5px; color:var(--ink-muted);">${esc(l.note)}</div>` : ""}
            </div>
            <button data-action="open-url" data-url="${esc(l.url)}" style="flex-shrink:0;">打开 ↗</button>
          </div>`
          )
          .join("")}`
          : ""
      }
    </main>
  `;
}

function renderScheduleCard(s) {
  const b = dueBadge(s);
  const cls = s.status === "done" ? "done" : b.level === "urgent" ? "urgent" : b.level === "soon" ? "soon" : "";
  return `
    <div class="sched-card ${cls}">
      <input type="checkbox" class="sched-check" data-action="toggle-sched" data-id="${s.id}" ${s.status === "done" ? "checked" : ""} />
      <div class="sched-body">
        <div class="sched-title">${esc(s.title)}</div>
        <div class="sched-meta">
          <span class="tag ${b.cls}">${esc(b.text)}</span>
          ${s.source_group ? `<span class="tag ${s.source_group.startsWith("私聊") ? "private" : "group"}">${esc(s.source_group)}</span>` : ""}
        </div>
        ${s.notes ? `<div class="sched-notes">${esc(s.notes)}</div>` : ""}
      </div>
      <div class="sched-btns">
        <button class="ghost" data-action="edit-sched" data-id="${s.id}" title="编辑">✏️</button>
        <button class="ghost" data-action="del-sched" data-id="${s.id}" title="删除">🗑️</button>
      </div>
    </div>
  `;
}

function renderScheduleForm() {
  const ed = state.editingSched;
  return `
    <form class="sched-form" id="sched-form">
      <div style="font-family:var(--font-hand); font-weight:700; font-size:13.5px;">${ed ? "编辑日程 / 约定" : "新增日程 / Deadline"}</div>
      <input type="text" name="title" placeholder="事项标题" value="${esc(ed?.title || "")}" required />
      <div class="sched-form-row">
        <select name="kind">
          <option value="deadline" ${(ed?.kind || "deadline") === "deadline" ? "selected" : ""}>DDL 截止</option>
          <option value="event" ${ed?.kind === "event" ? "selected" : ""}>日程 / 约定</option>
          <option value="todo" ${ed?.kind === "todo" ? "selected" : ""}>待办</option>
        </select>
        <select name="priority">
          <option value="high" ${(ed?.priority || "high") === "high" ? "selected" : ""}>高优</option>
          <option value="medium" ${ed?.priority === "medium" ? "selected" : ""}>中等</option>
          <option value="low" ${ed?.priority === "low" ? "selected" : ""}>低优</option>
        </select>
      </div>
      <div class="sched-form-row">
        <input type="datetime-local" name="due_local" value="${esc(toDatetimeLocal(ed?.due_at))}" />
        <input type="text" name="due_display" placeholder="显示时间（如 12-29 周二）" value="${esc(ed?.due_display || "")}" />
      </div>
      <textarea name="notes" rows="2" placeholder="简短备注（可选）">${esc(ed?.notes || "")}</textarea>
      <div style="display:flex; justify-content:flex-end; gap:6px;">
        <button type="button" data-action="cancel-form">取消</button>
        <button type="submit" class="primary">保存</button>
      </div>
    </form>
  `;
}

function renderSchedulesCol(data) {
  const all = data.schedules || [];
  const pending = all.filter((s) => s.status === "pending");
  const done = all.filter((s) => s.status === "done");
  const dated = pending.filter((s) => s.due_at);
  const undated = pending.filter((s) => !s.due_at);

  return `
    <aside class="sched-col ${state.narrowTab !== "schedules" ? "col-hidden-narrow" : ""}">
      <div class="col-heading">
        <span>日程 &amp; 约定（${pending.length}）</span>
        <div style="display:flex; gap:5px; align-items:center;">
          <button class="ghost" data-action="export-ics" title="导出 .ics 日历" style="font-size:12px;">导出日历</button>
          <button class="primary" data-action="toggle-add-form" style="font-size:12px; padding:3px 10px;">+ 新增</button>
        </div>
      </div>

      ${state.showAddForm || state.editingSched ? renderScheduleForm() : ""}

      ${
        !pending.length && !done.length
          ? `<div class="empty">暂无待办日程，一切清清爽爽。</div>`
          : ""
      }

      ${
        dated.length
          ? `<div class="sched-group-lbl"><span>有明确日期 / DDL</span><span>${dated.length}</span></div>
             ${dated.map(renderScheduleCard).join("")}`
          : ""
      }

      ${
        undated.length
          ? `<div class="sched-group-lbl"><span>待跟进事项</span><span>${undated.length}</span></div>
             ${undated.map(renderScheduleCard).join("")}`
          : ""
      }

      ${
        done.length
          ? `<button class="ghost" style="align-self:flex-start; font-size:12px;" data-action="toggle-done">
               ${state.showDone ? "▾" : "▸"} 已完成 (${done.length})
             </button>
             ${state.showDone ? done.map(renderScheduleCard).join("") : ""}`
          : ""
      }
    </aside>
  `;
}

function renderIcsModal() {
  if (!state.icsModal) return "";
  return `
    <div class="modal-bg" id="ics-bg">
      <div class="modal">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-family:var(--font-hand);">日历文件 (.ics) 已导出</strong>
          <button class="ghost" data-action="close-ics">✕</button>
        </div>
        <div style="font-size:12.5px; color:var(--ink-secondary);">保存位置：<code>${esc(state.icsModal.savedPath || "")}</code></div>
        <textarea rows="7" readonly style="font-family:monospace; font-size:11.5px;">${esc(state.icsModal.ics || "")}</textarea>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button data-action="copy-ics">复制内容</button>
          <button class="primary" data-action="download-ics">下载 .ics</button>
        </div>
      </div>
    </div>
  `;
}

function render() {
  applyFontSize();
  const root = document.getElementById("app");
  if (state.error && !state.data) {
    root.innerHTML = `<div class="empty" style="margin:40px auto; max-width:440px;"><strong>加载失败</strong><div style="margin-top:6px;">${esc(state.error)}</div><button style="margin-top:10px;" data-action="refresh">重试</button></div>`;
    return;
  }
  if (state.loading && !state.data) {
    root.innerHTML = `<div class="empty" style="margin:40px auto; max-width:380px;">正在加载微信日报与日程...</div>`;
    return;
  }
  const data = state.data || { reports: [], activeReport: null, schedules: [], stats: {} };
  const pendingCount = (data.schedules || []).filter((s) => s.status === "pending").length;
  const chatCount = data.activeReport?.detail?.meta?.chats?.length || data.activeReport?.chatCount || 0;
  const scopeLabel = chatCount > 0 ? `${chatCount} 个关注群 + 私聊` : "群聊与私聊";
  const canMsg = !IS_DEMO && Boolean(state.hostCaps?.message);

  root.innerHTML = `
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark">简</div>
        <div>
          <h1 class="brand-title">
            <span>微信日报与日程</span>
            ${IS_DEMO ? `<span class="demo-pill">在线互动 Demo</span>` : ""}
          </h1>
          <div class="brand-meta">${scopeLabel} · 已存 ${data.stats?.reportCount || 0} 期 · 待跟进 ${pendingCount} 项</div>
        </div>
      </div>
      <div class="top-actions">
        <button data-action="font-cycle" title="切换正文字号">字号 ${["中", "大", "特大"][state.fontIdx]}</button>
        ${
          IS_DEMO
            ? `<a class="btn-link" href="${esc(demoStore?.repoUrl || "https://github.com/guaibei/wechat-newsstand")}" target="_blank" rel="noopener">GitHub 源码 ↗</a>`
            : `<button data-action="refresh" ${state.busy ? "disabled" : ""}>刷新</button>`
        }
        ${canMsg ? `<button class="primary" data-action="ask-daily" ${state.busy ? "disabled" : ""}>出日报</button>` : ""}
        ${canMsg ? `<button data-action="ask-weekly" ${state.busy ? "disabled" : ""}>出周报</button>` : ""}
      </div>
    </header>

    <nav class="narrow-tabs">
      <button class="narrow-tab ${state.narrowTab === "paper" ? "active" : ""}" data-action="narrow-tab" data-val="paper">今日简报</button>
      <button class="narrow-tab ${state.narrowTab === "schedules" ? "active" : ""}" data-action="narrow-tab" data-val="schedules">日程 (${pendingCount})</button>
      <button class="narrow-tab ${state.narrowTab === "archive" ? "active" : ""}" data-action="narrow-tab" data-val="archive">历期 (${(data.reports || []).length})</button>
    </nav>

    <div class="shell">
      ${renderArchive(data)}
      ${renderPaper(data)}
      ${renderSchedulesCol(data)}
    </div>

    ${renderIcsModal()}
    ${state.toast ? `<div class="toast">${esc(state.toast)}</div>` : ""}
  `;

  bindInputs();
}

function bindInputs() {
  const searchEl = document.getElementById("paper-search");
  if (searchEl) {
    searchEl.addEventListener("input", (e) => {
      state.search = e.target.value;
      render();
      const el = document.getElementById("paper-search");
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  }
  const grpEl = document.getElementById("group-filter");
  if (grpEl) {
    grpEl.addEventListener("change", (e) => {
      state.groupFilter = e.target.value;
      render();
    });
  }
  const formEl = document.getElementById("sched-form");
  if (formEl) {
    formEl.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(formEl);
      const dueLocal = String(fd.get("due_local") || "").trim();
      let dueAt = null;
      if (dueLocal) {
        const d = new Date(dueLocal);
        if (!Number.isNaN(d.getTime())) dueAt = d.toISOString();
      }
      const args = {
        id: state.editingSched?.id || undefined,
        title: String(fd.get("title") || "").trim(),
        kind: String(fd.get("kind") || "deadline"),
        priority: String(fd.get("priority") || "high"),
        due_at: dueAt,
        due_display: String(fd.get("due_display") || "").trim() || (dueLocal ? dueLocal.replace("T", " ") : ""),
        owner: state.editingSched?.owner || "我",
        source_group: state.editingSched?.source_group || "",
        notes: String(fd.get("notes") || "").trim(),
        active_report_id: state.data?.activeReport?.id || undefined,
      };
      if (!args.title) return;
      state.showAddForm = false;
      state.editingSched = null;
      await callServer("ui_save_schedule", args);
      showToast("日程已保存");
    });
  }
  const icsBg = document.getElementById("ics-bg");
  if (icsBg) {
    icsBg.addEventListener("click", (e) => {
      if (e.target === icsBg) {
        state.icsModal = null;
        render();
      }
    });
  }
}

document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const act = btn.getAttribute("data-action");
  const id = btn.getAttribute("data-id");
  const val = btn.getAttribute("data-val");

  if (act === "font-cycle") {
    state.fontIdx = (state.fontIdx + 1) % FONT_SIZES.length;
    render();
  } else if (act === "refresh") {
    const res = await callServer("ui_load", { report_id: state.data?.activeReport?.id || undefined });
    if (res) {
      const n = res.syncInfo?.newSchedules || 0;
      showToast(n > 0 ? `已刷新，新同步 ${n} 条日程` : "已是最新");
    }
  } else if (act === "period-filter") {
    state.periodFilter = val;
    render();
  } else if (act === "narrow-tab") {
    state.narrowTab = val;
    render();
  } else if (act === "select-report") {
    state.groupFilter = "all";
    state.search = "";
    state.narrowTab = "paper";
    await callServer("ui_load", { report_id: id });
  } else if (act === "open-url") {
    const url = btn.getAttribute("data-url");
    if (url) {
      if (IS_DEMO) {
        window.open(url, "_blank", "noopener");
      } else {
        try {
          await app.openLink({ url });
        } catch {
          showToast("无法打开链接");
        }
      }
    }
  } else if (act === "toggle-add-form") {
    state.editingSched = null;
    state.showAddForm = !state.showAddForm;
    render();
  } else if (act === "cancel-form") {
    state.showAddForm = false;
    state.editingSched = null;
    render();
  } else if (act === "edit-sched") {
    const found = (state.data?.schedules || []).find((s) => s.id === Number(id));
    if (found) {
      state.editingSched = found;
      state.showAddForm = true;
      render();
    }
  } else if (act === "del-sched") {
    await callServer("ui_delete_schedule", {
      id: Number(id),
      active_report_id: state.data?.activeReport?.id || undefined,
    });
    showToast("已删除");
  } else if (act === "toggle-done") {
    state.showDone = !state.showDone;
    render();
  } else if (act === "export-ics") {
    const res = await callServer("ui_export_ics", {});
    if (res?.ics) {
      state.icsModal = res;
      render();
    }
  } else if (act === "close-ics") {
    state.icsModal = null;
    render();
  } else if (act === "copy-ics") {
    try {
      await navigator.clipboard.writeText(state.icsModal?.ics || "");
      showToast("已复制日历文本");
    } catch {
      showToast("复制失败，请手动复制");
    }
  } else if (act === "download-ics") {
    try {
      const blob = new Blob([state.icsModal?.ics || ""], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "wechat-schedules.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("已触发 .ics 下载");
    } catch {
      showToast("请直接从保存位置导入 .ics");
    }
  } else if (act === "ask-daily" && app) {
    await app.sendMessage({
      role: "user",
      content: [
        {
          type: "text",
          text: "请刷新本地微信库并按 5 分钟极简标准生成最新一期关注群日报（过滤已回复办结项与闲聊，只保留重要通知、未完跟进与日程约定），并扫描 1 对 1 私聊日程同步到「微信日报与日程」看板。",
        },
      ],
    });
    showToast("已触发生成日报");
  } else if (act === "ask-weekly" && app) {
    await app.sendMessage({
      role: "user",
      content: [
        {
          type: "text",
          text: "请刷新本地微信库并按 5 分钟极简标准生成本周关注群周报（过滤已办结项与闲聊，只保留核心进展、通知安排与未完日程），并核对 1 对 1 私聊约定同步到「微信日报与日程」看板。",
        },
      ],
    });
    showToast("已触发生成周报");
  }
});

document.addEventListener("change", async (e) => {
  const cb = e.target.closest('input[data-action="toggle-sched"]');
  if (!cb) return;
  await callServer("ui_toggle_schedule", {
    id: Number(cb.getAttribute("data-id")),
    status: cb.checked ? "done" : "pending",
    active_report_id: state.data?.activeReport?.id || undefined,
  });
});

if (!IS_DEMO && app) {
  // Register handlers BEFORE connect() — deliberately never apply dark host theme!
  app.ontoolinput = () => {
    state.loading = true;
    render();
  };

  app.ontoolresult = (result) => {
    state.loading = false;
    if (result?.structuredContent?.reports !== undefined) {
      state.data = result.structuredContent;
    }
    render();
  };
}

async function init() {
  if (IS_DEMO) {
    demoStore = hydrateDemoStore(window.__NEWSSTAND_DEMO__);
    const params = new URLSearchParams(window.location.search);
    const reqReport = params.get("report");
    const targetId =
      reqReport === "weekly"
        ? demoStore.reports.find((r) => r.period === "weekly")?.id
        : reqReport || demoStore.reports[0]?.id;
    state.loading = false;
    state.data = demoBuildPayload(targetId);
    render();
    return;
  }

  try {
    await app.connect();
    state.hostCaps = app.getHostCapabilities() || {};
    applyFontSize();
    if (!state.data) {
      await callServer("ui_load", {});
    } else {
      render();
    }
  } catch (err) {
    state.loading = false;
    state.error = String(err?.message || err);
    render();
  }
}

init();
