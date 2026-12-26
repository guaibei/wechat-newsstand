import { App } from "@modelcontextprotocol/ext-apps";

const IS_DEMO = Boolean(typeof window !== "undefined" && window.__NEWSSTAND_DEMO__);
const IS_HTTP = Boolean(typeof window !== "undefined" && window.__NEWSSTAND_TRANSPORT__ === "http");
const app =
  IS_DEMO || IS_HTTP
    ? null
    : new App(
        { name: "海马体居委会", version: "1.4.0" },
        { availableDisplayModes: ["inline", "fullscreen"] }
      );

const BRAND_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" aria-hidden="true">
  <defs>
    <clipPath id="h2-tile-clip">
      <path d="M35 10.5 C52 9.7 76 9.8 93 10.7 C109.2 11.5 116.5 18.7 117.2 35 C117.9 52 117.8 75 117.0 92.5 C116.2 109.1 108.9 116.3 92.5 117.1 C75.5 117.9 52.5 117.8 35.5 117.0 C18.9 116.2 11.6 108.9 10.8 92.5 C10.0 75.5 10.1 52.5 10.9 35.5 C11.7 18.9 19.0 11.3 35 10.5 Z"/>
    </clipPath>
  </defs>
  <path d="M38.4 13.9 C55.4 13.1 79.4 13.2 96.4 14.1 C112.6 14.9 119.9 22.1 120.6 38.4 C121.3 55.4 121.2 78.4 120.4 95.9 C119.6 112.5 112.3 119.7 95.9 120.5 C78.9 121.3 55.9 121.2 38.9 120.4 C22.3 119.6 15.0 112.3 14.2 95.9 C13.4 78.9 13.5 55.9 14.3 38.9 C15.1 22.3 22.4 14.7 38.4 13.9 Z" fill="#EBDCE3" opacity="0.95"/>
  <path d="M35 10.5 C52 9.7 76 9.8 93 10.7 C109.2 11.5 116.5 18.7 117.2 35 C117.9 52 117.8 75 117.0 92.5 C116.2 109.1 108.9 116.3 92.5 117.1 C75.5 117.9 52.5 117.8 35.5 117.0 C18.9 116.2 11.6 108.9 10.8 92.5 C10.0 75.5 10.1 52.5 10.9 35.5 C11.7 18.9 19.0 11.3 35 10.5 Z" fill="#FFFDF7"/>
  <g clip-path="url(#h2-tile-clip)">
    <path d="M12 12 L116 12 L116 56 C86 62 42 60 12 52 Z" fill="#FAF3E8" opacity="0.72"/>
  </g>
  <path d="M35 10.5 C52 9.7 76 9.8 93 10.7 C109.2 11.5 116.5 18.7 117.2 35 C117.9 52 117.8 75 117.0 92.5 C116.2 109.1 108.9 116.3 92.5 117.1 C75.5 117.9 52.5 117.8 35.5 117.0 C18.9 116.2 11.6 108.9 10.8 92.5 C10.0 75.5 10.1 52.5 10.9 35.5 C11.7 18.9 19.0 11.3 35 10.5 Z" fill="none" stroke="#4A4246" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="translate(2.6, 2.4)">
    <path d="M36 53.5 C26.2 53.0 21.8 45.4 25.0 37.8 C27.2 32.6 33.2 30.0 38.8 30.8 C41.4 22.0 51.0 17.6 59.8 20.6 C65.4 16.6 75.2 17.6 80.2 24.0 C85.8 23.4 93.0 26.6 95.8 33.0 C102.0 36.4 102.4 45.8 96.2 50.8 C92.4 53.8 86.2 54.4 79.8 53.4 C73.5 55.6 64.5 55.8 58.2 53.8 C51.2 55.4 42.5 55.0 36 53.5 Z" fill="#E5D5EE" opacity="0.88"/>
    <path d="M64 20 C74 17 90 22 95 32 C101 38 99 49 91 53 C82 56 70 54 63 47 C58 42 58 24 64 20 Z" fill="#F4C9D3" opacity="0.68"/>
  </g>
  <path d="M38.5 53.6 C35.2 53.8 32.0 53.0 29.4 51.2 C24.2 47.6 22.8 41.6 25.4 36.6 C27.6 32.2 33.4 29.8 38.8 30.8 C41.4 22.0 51.0 17.6 59.6 20.8 C65.2 16.8 75.0 17.8 80.0 24.2 C85.6 23.6 92.6 26.8 95.4 33.2 C101.6 36.6 102.0 45.6 96.0 50.4 C92.6 53.2 87.2 54.0 81.8 53.0" fill="none" stroke="#363033" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M38.5 53.6 C42.8 54.8 46.8 54.4 49.6 52.8 M74.0 53.2 C76.8 54.2 79.4 54.0 81.8 53.0" fill="none" stroke="#363033" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>
  <path d="M49.5 49.8 C45.8 44.0 46.0 35.4 51.4 30.0 C57.2 24.2 66.8 23.6 73.0 28.2 C79.0 32.6 80.0 41.2 75.4 46.6 C71.2 51.6 63.4 52.2 58.8 48.0 C54.8 44.4 54.8 38.4 58.6 35.4 C62.0 32.8 67.0 34.0 68.0 37.6 C68.8 40.4 66.5 43.0 63.6 42.4" transform="translate(2.2, 2.0)" fill="none" stroke="#A4CAE6" stroke-width="7.2" stroke-linecap="round"/>
  <path d="M49.5 49.8 C45.8 44.0 46.0 35.4 51.4 30.0 C57.2 24.2 66.8 23.6 73.0 28.2 C79.0 32.6 80.0 41.2 75.4 46.6 C71.2 51.6 63.4 52.2 58.8 48.0 C54.8 44.4 54.8 38.4 58.6 35.4 C62.0 32.8 67.0 34.0 68.0 37.6 C68.8 40.4 66.5 43.0 63.6 42.4" fill="none" stroke="#3A5872" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="64.0" cy="39.8" r="4.2" fill="#F7D272"/>
  <circle cx="63.2" cy="39.0" r="2.8" fill="none" stroke="#363033" stroke-width="1.8"/>
  <g transform="translate(64, 83.8) rotate(-1.5)">
    <path d="M-38 -13.5 L-29 -19.5 L29 -19.5 L38 -13.5 L38 6 L-38 6 Z" fill="#A6D0BC" opacity="0.62"/>
    <path d="M-29 -24.0 L17.5 -24.0 L29 -12.5 L29 8 L-29 8 Z" fill="#FFFDF8"/>
    <path d="M-20.5 -15.2 C-10 -15.8 0 -15.6 9.5 -15.0" fill="none" stroke="#FBE29D" stroke-width="5.6" stroke-linecap="round"/>
    <path d="M-29 4 L-29 -23.6 C-14 -24.2 3 -24.1 17.5 -23.6 L29 -12.4 L29 4" fill="none" stroke="#363033" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17.5 -23.6 L17.5 -12.4 L29 -12.4" fill="#EFE4D2" stroke="#363033" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-20 -15.2 C-10.5 -15.7 0 -15.5 8.8 -15.1 M-20 -7.9 C-7.5 -8.3 6 -8.1 17.5 -7.7" fill="none" stroke="#363033" stroke-width="2.0" stroke-linecap="round" opacity="0.72"/>
    <path d="M-38 -13.8 L0 9.6 L38 -13.8 L38 15.8 C38 21.4 34.2 24.4 28.5 24.6 C10 25.2 -10 25.2 -28.5 24.6 C-34.2 24.4 -38 21.4 -38 15.8 Z" transform="translate(2.8, 2.5)" fill="#BBE0CE" opacity="0.93"/>
    <path d="M-35.5 22.0 L0 2.6 L35.5 22.0 C31.5 24.4 23.5 25.0 0 25.0 C-23.5 25.0 -31.5 24.4 -35.5 22.0 Z" transform="translate(2.2, 2.0)" fill="#9ACAB4" opacity="0.62"/>
    <path d="M-32 10 L-22 20 M-32 2 L-16 18 M-27 -3 L-12 12 M26 14 L33 7 M20 18 L33 5" fill="none" stroke="#5B927A" stroke-width="1.6" stroke-linecap="round" opacity="0.42"/>
    <path d="M-38.4 -13.5 C-38.7 -1.5 -38.6 8.2 -38.3 15.6 C-38.1 21.2 -34.2 24.2 -28.5 24.4 C-10 25.0 10 25.0 28.5 24.4 C34.2 24.2 38.1 21.2 38.3 15.6 C38.6 8.2 38.7 -1.5 38.4 -13.5" fill="none" stroke="#363033" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-38.2 -13.5 C-24.5 -4.8 -11 3.2 0 9.8 C11 3.2 24.5 -4.8 38.2 -13.5" fill="none" stroke="#363033" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-35.5 21.6 L-10.8 4.0 M35.5 21.6 L10.8 4.0" fill="none" stroke="#363033" stroke-width="2.1" stroke-linecap="round" opacity="0.55"/>
    <path d="M1.2 15.8 C-3.2 12.2 -5.8 9.0 -4.7 6.2 C-3.7 3.6 -0.6 3.6 1.2 6.0 C3.0 3.6 6.1 3.6 7.1 6.2 C8.2 9.0 5.6 12.2 1.2 15.8 Z" fill="#E592A3"/>
    <path d="M0 14.6 C-4.2 11.2 -6.6 8.2 -5.6 5.5 C-4.6 3.0 -1.6 3.0 0 5.3 C1.6 3.0 4.6 3.0 5.6 5.5 C6.6 8.2 4.2 11.2 0 14.6 Z" fill="none" stroke="#363033" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <circle cx="103.0" cy="24.4" r="6.4" fill="#FBE5A8" opacity="0.86"/>
  <path d="M101.6 17.2 C102.1 21.4 103.3 22.6 107.5 23.1 C103.3 23.6 102.1 24.8 101.6 29.0 C101.1 24.8 99.9 23.6 95.7 23.1 C99.9 22.6 101.1 21.4 101.6 17.2 Z" fill="#FFFDF7" stroke="#363033" stroke-width="1.9" stroke-linejoin="round"/>
  <circle cx="24.2" cy="24.6" r="4.0" fill="#F2C6CE" opacity="0.88"/>
  <path d="M23.4 19.8 C23.7 22.4 24.4 23.1 27.0 23.4 C24.4 23.7 23.7 24.4 23.4 27.0 C23.1 24.4 22.4 23.7 19.8 23.4 C22.4 23.1 23.1 22.4 23.4 19.8 Z" fill="#FFFDF7" stroke="#363033" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="105.5" cy="54.2" r="2.0" fill="#363033" opacity="0.62"/>
</svg>`;

const FONT_SIZES = [14, 15.5, 17.5];
const DEMO_PRESETS = [
  { id: "qq", name: "QQ 邮箱", host: "imap.qq.com", port: 993, imap_id: false, hint: "登录 mail.qq.com → 设置 → 账号 → 开启 IMAP/SMTP 服务 → 生成 16 位授权码。" },
  { id: "qiye163", name: "网易企业邮 / 高校邮箱", host: "imaphz.qiye.163.com", port: 993, imap_id: true, hint: "登录网页版企业邮 → 设置 → 账号与安全 → 客户端 → 生成授权码（勿填网页登录密码）。" },
  { id: "163", name: "网易 163 邮箱", host: "imap.163.com", port: 993, imap_id: true, hint: "登录 mail.163.com → 设置 → POP3/SMTP/IMAP → 开启 IMAP → 新增授权密码。" },
  { id: "gmail", name: "Gmail", host: "imap.gmail.com", port: 993, imap_id: false, hint: "开启 Google 两步验证 → 安全性 → 生成 16 位应用专用密码。" },
  { id: "outlook", name: "Outlook / Hotmail", host: "outlook.office365.com", port: 993, imap_id: false, hint: "确认账户已开启 IMAP 访问，若开启双重验证请使用应用专用密码。" },
  { id: "custom", name: "自定义 IMAP", host: "", port: 993, imap_id: false, hint: "填写邮箱服务商提供的 IMAP SSL 服务器地址与端口（通常 993）。" },
];

const state = {
  data: null,
  loading: true,
  busy: false,
  mailBusy: false,
  error: null,
  fontIdx: 1,
  periodFilter: "all",
  groupFilter: "all",
  search: "",
  centerMode: "paper", // "paper" | "mail"
  mailStatusFilter: "new", // "new" | "all" | "handled" | "ignored"
  mailCatFilter: "all",
  narrowTab: "paper",
  showAddForm: false,
  editingSched: null,
  showDone: false,
  icsModal: null,
  mailSettingsOpen: false,
  mailSettingsTab: "accounts", // "accounts" | "rules"
  guideOpen: false,
  guideDismissed: (() => {
    try {
      return localStorage.getItem("haimati_guide_dismissed") === "1";
    } catch {
      return false;
    }
  })(),
  catchupDismissedDate: (() => {
    try {
      return sessionStorage.getItem("haimati_catchup_dismissed") || "";
    } catch {
      return "";
    }
  })(),
  editingMailbox: null, // null | { isNew, id, label, user, host, port, preset, imap_id, enabled, has_secret }
  showSecret: false,
  testBadges: {}, // { [mbId]: { ok: bool, text: string } }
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

  const mailHits = (rawDemo.mail?.hits || []).map((h, idx) => ({
    id: h.id || idx + 1,
    mailbox_id: h.mailbox_id || "edu_mail",
    mailbox_label: h.mailbox_label || "学校邮箱",
    received_at: h.received_at || `${formatDateYmd(yesterday)} 14:30`,
    sender: h.sender || "HR <hr@example.com>",
    sender_short: h.sender_short || "招聘团队",
    subject: h.subject || "面试通知",
    category: h.category || "进度通知",
    snippet: h.snippet || "",
    meeting_links: h.meeting_links || [],
    time_hints: h.time_hints || [],
    status: h.status || "new",
    schedule_id: h.schedule_id || null,
  }));

  return {
    reports,
    schedules,
    mailHits,
    mailConfig: {
      configPath: "~/.intern-mail-watch/mailboxes.json（Demo 模拟）",
      platform: "win32",
      supportsDpapi: true,
      presets: DEMO_PRESETS,
      mode: "digest",
      scan_junk: false,
      auto_poll_minutes: rawDemo.mail?.auto_poll_minutes ?? 30,
      default_lookback_days: 7,
      ignored_senders: [...(rawDemo.mail?.ignored_senders || ["openrouter.ai", "mail.skylum.com"])],
      extra_keywords: [],
      ledger_md_path: "",
      mailboxes: [...(rawDemo.mail?.mailboxes || [])],
    },
    mailMeta: {
      lastCheckAt: `${formatDateYmd(now)} 09:00`,
      lastStatus: "ok",
      lastMessage: "",
      lastMailboxes: [],
    },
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
  const pendingMails = demoStore.mailHits.filter((h) => h.status === "new").length;
  const now = new Date();
  const yesterday = addDays(now, -1);
  return {
    reports,
    activeReport: target,
    schedules: sortedSchedules,
    mail: {
      hits: [...demoStore.mailHits],
      pendingCount: pendingMails,
      meta: { ...demoStore.mailMeta },
      ignoredRules: demoStore.mailConfig.ignored_senders.map((p, i) => ({ id: i + 1, pattern: p })),
      config: JSON.parse(JSON.stringify(demoStore.mailConfig)),
    },
    freshness: {
      today: formatDateYmd(now),
      yesterday: formatDateYmd(yesterday),
      yesterdayWeekday: weekdayZh(yesterday),
      hasYesterdayDaily: true,
      yesterdayInFlight: false,
      missingDailyDate: null,
      hasLastWeekly: true,
      lastWeekInFlight: false,
      missingWeekly: null,
    },
    stats: {
      reportCount: reports.length,
      dailyCount: reports.filter((r) => r.period === "daily").length,
      weeklyCount: reports.filter((r) => r.period === "weekly").length,
      pendingSchedules: sortedSchedules.filter((s) => s.status === "pending").length,
      pendingMails,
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
  }, 2800);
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

function sourceTagClass(source) {
  const s = String(source || "");
  if (s.startsWith("私聊")) return "private";
  if (s.startsWith("邮件")) return "mail";
  return "group";
}

function mailCatClass(cat) {
  if (cat === "面试") return { card: "cat-interview", tag: "rose" };
  if (cat === "笔试测评") return { card: "cat-test", tag: "amber" };
  if (cat === "录用Offer") return { card: "cat-offer", tag: "green" };
  if (cat === "校务科研") return { card: "cat-school", tag: "private" };
  if (cat === "日程行程") return { card: "cat-schedule", tag: "group" };
  if (cat === "账务订单") return { card: "cat-bill", tag: "amber" };
  if (cat === "感谢信拒信") return { card: "cat-reject", tag: "" };
  if (cat === "进度通知") return { card: "", tag: "group" };
  return { card: "", tag: "mail" };
}

function emailsForReport(data, activeReport) {
  const hits = (data.mail?.hits || []).filter((h) => h.status !== "ignored");
  if (!hits.length) return [];
  const isLatest = (data.reports?.[0]?.id || null) === activeReport?.id;
  const sinceStr = String(activeReport?.since || "").slice(0, 10);
  const untilStr = String(activeReport?.until || "").slice(0, 10);
  const matched = hits.filter((h) => {
    const d = String(h.received_at || "").slice(0, 10);
    if (!d) return isLatest;
    if (sinceStr && untilStr) {
      if (d >= sinceStr && d <= untilStr) return true;
    } else if (sinceStr && d >= sinceStr) {
      return true;
    }
    return isLatest && h.status === "new";
  });
  const list = matched.length ? matched : isLatest ? hits.slice(0, 6) : [];
  return list
    .filter((h) => matchesFilter(`${h.subject} ${h.sender} ${h.snippet} ${h.category}`, ""))
    .slice(0, 10);
}

function dueBadge(sched) {
  if (!sched.due_at) return { text: sched.due_display || "待定", cls: "" };
  const due = new Date(sched.due_at);
  if (Number.isNaN(due.getTime())) return { text: sched.due_display || sched.due_at, cls: "" };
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
    if (name === "ui_export_ics") return demoBuildIcs();
    if (name === "ui_check_mail") {
      const now = new Date();
      demoStore.mailMeta.lastCheckAt = `${formatDateYmd(now)} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      state.data = demoBuildPayload(args.active_report_id || null);
      return { ...state.data, mailCheckResult: { status: "ok", ingested_count: 0, created_schedules: 0, checked_at: demoStore.mailMeta.lastCheckAt } };
    }
    if (name === "ui_mail_action") {
      const hit = demoStore.mailHits.find((h) => h.id === args.id);
      if (hit) {
        if (args.action === "set_status") hit.status = args.status || "handled";
        if (args.action === "promote") {
          const sid = demoStore.nextId++;
          demoStore.schedules.push({
            id: sid,
            title: `[${hit.category}] ${hit.subject}`,
            kind: hit.category === "面试" ? "event" : "deadline",
            due_at: null,
            due_display: hit.time_hints[0] || "来自邮件",
            priority: "high",
            status: "pending",
            owner: "我",
            source_group: `邮件 · ${hit.sender_short}`,
            notes: hit.snippet.slice(0, 120),
          });
          hit.schedule_id = sid;
        }
        if (args.action === "ignore_sender") {
          const m = hit.sender.match(/@([a-z0-9.-]+)/i);
          const pat = (m ? m[1] : hit.sender_short).toLowerCase();
          if (!demoStore.mailConfig.ignored_senders.includes(pat)) {
            demoStore.mailConfig.ignored_senders.push(pat);
          }
          hit.status = "ignored";
        }
      }
      state.data = demoBuildPayload(args.active_report_id || null);
      return { ...state.data, mailActionResult: { pattern: args.pattern || "demo" } };
    }
    if (name === "ui_save_mailbox") {
      const mbId = args.id || `demo_${Date.now().toString(36).slice(-4)}`;
      const entry = {
        id: mbId,
        label: args.label,
        user: args.user,
        host: args.host,
        port: args.port || 993,
        preset: args.preset || "custom",
        imap_id: Boolean(args.imap_id),
        enabled: args.enabled !== false,
        has_secret: Boolean(args.secret) || true,
      };
      const idx = demoStore.mailConfig.mailboxes.findIndex((m) => m.id === mbId);
      if (idx >= 0) demoStore.mailConfig.mailboxes[idx] = entry;
      else demoStore.mailConfig.mailboxes.push(entry);
      state.data = demoBuildPayload(args.active_report_id || null);
      return { ...state.data, savedMailboxId: mbId, testResult: { status: "ok", mailboxes: [{ mailbox: mbId, status: "ok" }] } };
    }
    if (name === "ui_test_mailbox") {
      state.data = demoBuildPayload(args.active_report_id || null);
      return { ...state.data, testResult: { status: "ok", mailboxes: [{ mailbox: args.id, status: "ok" }] } };
    }
    if (name === "ui_delete_mailbox") {
      demoStore.mailConfig.mailboxes = demoStore.mailConfig.mailboxes.filter((m) => m.id !== args.id);
      state.data = demoBuildPayload(args.active_report_id || null);
      return state.data;
    }
    if (name === "ui_save_mail_settings") {
      if (args.mode === "digest" || args.mode === "recruit_only") demoStore.mailConfig.mode = args.mode;
      if (args.scan_junk !== undefined) demoStore.mailConfig.scan_junk = Boolean(args.scan_junk);
      if (args.auto_poll_minutes !== undefined) demoStore.mailConfig.auto_poll_minutes = args.auto_poll_minutes;
      if (args.default_lookback_days !== undefined) demoStore.mailConfig.default_lookback_days = args.default_lookback_days;
      if (args.ledger_md_path !== undefined) demoStore.mailConfig.ledger_md_path = args.ledger_md_path;
      if (args.add_ignored) {
        const p = args.add_ignored.trim().toLowerCase();
        if (p && !demoStore.mailConfig.ignored_senders.includes(p)) demoStore.mailConfig.ignored_senders.push(p);
      }
      if (args.remove_ignored) {
        const p = args.remove_ignored.trim().toLowerCase();
        demoStore.mailConfig.ignored_senders = demoStore.mailConfig.ignored_senders.filter((x) => x !== p);
      }
      state.data = demoBuildPayload(args.active_report_id || null);
      return state.data;
    }
    return null;
  }

  const isMail = name === "ui_check_mail" || name === "ui_test_mailbox";
  if (isMail) state.mailBusy = true;
  else state.busy = true;
  render();
  try {
    let res;
    if (IS_HTTP) {
      const rpcUrl =
        (typeof window !== "undefined" && window.__NEWSSTAND_RPC_URL__) ||
        "/api/wechat-newsstand/rpc";
      const resp = await fetch(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, arguments: args }),
      });
      if (!resp.ok) {
        let errText = `HTTP ${resp.status}`;
        try {
          const errBody = await resp.json();
          errText = errBody?.content?.[0]?.text || errBody?.error || errText;
        } catch {
          // ignore non-JSON body
        }
        showToast(`调用失败：${errText}`);
        return null;
      }
      res = await resp.json();
    } else {
      res = await app.callServerTool({ name, arguments: args });
    }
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
    if (isMail) state.mailBusy = false;
    else state.busy = false;
    render();
  }
}

function renderArchive(data) {
  const reports = (data.reports || []).filter((r) =>
    state.periodFilter === "all" ? true : r.period === state.periodFilter
  );
  const activeId = state.centerMode === "paper" ? data.activeReport?.id : null;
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
  if (state.groupFilter !== "all" && chatName && chatName !== state.groupFilter) return false;
  const q = state.search.trim().toLowerCase();
  if (!q) return true;
  return String(text || "").toLowerCase().includes(q);
}

function isResolvedNoise(text) {
  return /已办结|已扫码完成|无需再跟进|已回复解决|已完成/.test(String(text || ""));
}

function renderModeSwitch(data) {
  const pendingMails = data.mail?.pendingCount || 0;
  return `
    <div style="display:flex; justify-content:center;">
      <div class="mode-switch">
        <button class="mode-btn ${state.centerMode === "paper" ? "active" : ""}" data-action="center-mode" data-val="paper">
          📰 今日简报
        </button>
        <button class="mode-btn ${state.centerMode === "mail" ? "active" : ""}" data-action="center-mode" data-val="mail">
          📬 邮件
          <span class="count-pill ${pendingMails > 0 ? "" : "muted"}">${pendingMails}</span>
        </button>
      </div>
    </div>
  `;
}

function renderMailHub(data) {
  const mail = data.mail || { hits: [], pendingCount: 0, meta: {}, config: { mailboxes: [] } };
  const cfg = mail.config || { mailboxes: [], auto_poll_minutes: 30 };
  const mbs = cfg.mailboxes || [];
  const meta = mail.meta || {};
  const allHits = mail.hits || [];

  const filtered = allHits.filter((h) => {
    if (state.mailStatusFilter !== "all" && h.status !== state.mailStatusFilter) return false;
    if (state.mailCatFilter !== "all" && h.category !== state.mailCatFilter) return false;
    return matchesFilter(`${h.subject} ${h.sender} ${h.snippet} ${h.category}`, "");
  });

  const cats = ["all", "面试", "笔试测评", "录用Offer", "校务科研", "日程行程", "进度通知", "账务订单", "感谢信拒信", "重要邮件"];
  const modeLabel = cfg.mode === "recruit_only" ? "仅看招聘" : "全量去广告";
  return `
    <main class="paper ${state.narrowTab !== "paper" ? "col-hidden-narrow" : ""}">
      ${renderModeSwitch(data)}

      <div class="mail-head-bar">
        <div>
          <h1 class="masthead-title" style="font-size:21px; text-align:left;">邮件中转台（已过滤垃圾与广告）</h1>
          <div class="mail-status-line">
            <span>已绑 <strong>${mbs.length}</strong> 个邮箱</span>
            <span>·</span>
            <span>模式：${modeLabel}</span>
            <span>·</span>
            <span>自动巡检：${cfg.auto_poll_minutes > 0 ? `每 ${cfg.auto_poll_minutes} 分钟` : "已关闭"}</span>
            ${meta.lastCheckAt ? `<span>·</span><span>上次查邮：${esc(meta.lastCheckAt)}</span>` : ""}
          </div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="teal" data-action="check-mail" ${state.mailBusy ? "disabled" : ""}>
            ${state.mailBusy ? "巡检中…" : "立即查邮件"}
          </button>
          <button data-action="open-mail-settings">邮箱设置</button>
        </div>
      </div>

      ${
        !mbs.length
          ? `
        <div class="mail-setup-banner">
          <div>
            <div style="font-family:var(--font-hand); font-weight:700; color:var(--teal);">还没有绑定邮箱</div>
            <div style="font-size:13px; color:var(--ink-secondary);">点右侧按钮直接在界面里绑定 QQ 邮箱、北大/企业邮或 Gmail（无需终端命令），授权码本机 DPAPI 加密保存。</div>
          </div>
          <button class="teal" data-action="open-add-mailbox">+ 绑定第一个邮箱</button>
        </div>`
          : ""
      }

      ${
        meta.lastStatus === "partial_or_error" && meta.lastMessage
          ? `<div class="hint-box" style="border-color:var(--rose-border); background:var(--rose-soft); margin-bottom:12px;">⚠ ${esc(meta.lastMessage)}</div>`
          : ""
      }

      <div class="search-bar" style="margin-bottom:10px;">
        <input id="paper-search" type="text" placeholder="搜索公司、主题或正文摘要..." value="${esc(state.search)}" style="flex:1; min-width:160px;" />
        <div class="filter-row" style="flex-wrap:wrap;">
          ${[
            ["new", `待处理 (${mail.pendingCount || 0})`],
            ["all", `全部 (${allHits.length})`],
            ["handled", "已处理"],
            ["ignored", "已忽略"],
          ]
            .map(
              ([k, lbl]) =>
                `<button class="chip ${state.mailStatusFilter === k ? "active" : ""}" data-action="mail-status-filter" data-val="${k}">${lbl}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="filter-row" style="flex-wrap:wrap; margin-bottom:14px;">
        ${cats
          .map(
            (c) =>
              `<button class="chip ${state.mailCatFilter === c ? "active" : ""}" data-action="mail-cat-filter" data-val="${esc(c)}">${c === "all" ? "全部类别" : esc(c)}</button>`
          )
          .join("")}
      </div>

      ${
        filtered.length
          ? filtered
              .map((h) => {
                const cc = mailCatClass(h.category);
                const stCls = h.status === "ignored" ? "is-ignored" : h.status === "handled" ? "is-handled" : "";
                return `
              <article class="mail-card ${cc.card} ${stCls}">
                <div class="story-meta" style="margin-bottom:2px;">
                  <span class="tag ${cc.tag}">${esc(h.category)}</span>
                  <span class="tag mail">${esc(String(h.mailbox_label || h.mailbox_id || "").split("(")[0].trim())}</span>
                  <span style="font-size:12px; color:var(--ink-muted);">${esc(h.received_at || "")}</span>
                  ${h.schedule_id ? `<span class="tag green">已同步日程</span>` : ""}
                  ${h.status === "ignored" ? `<span class="tag">已忽略</span>` : ""}
                </div>
                <h3 class="mail-title">${esc(h.subject || "（无主题）")}</h3>
                <div style="font-size:12px; color:var(--ink-muted);">发件人：${esc(h.sender || h.sender_short)}</div>
                ${
                  (h.time_hints || []).length || (h.meeting_links || []).length
                    ? `<div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                         ${(h.time_hints || []).map((t) => `<span class="tag amber">🕒 ${esc(t)}</span>`).join("")}
                         ${(h.meeting_links || [])
                           .map(
                             (u) =>
                               `<button class="ghost" style="font-size:12px; padding:2px 8px; color:var(--blue);" data-action="open-url" data-url="${esc(u)}">会议/进度链接 ↗</button>`
                           )
                           .join("")}
                       </div>`
                    : ""
                }
                ${h.snippet ? `<p class="mail-snippet">${esc(h.snippet)}</p>` : ""}
                <div class="mail-actions">
                  ${
                    !h.schedule_id && h.status !== "ignored"
                      ? `<button class="primary" style="background:var(--teal); border-color:var(--teal);" data-action="mail-promote" data-id="${h.id}">+ 加入日程</button>`
                      : ""
                  }
                  ${
                    h.status === "new"
                      ? `<button data-action="mail-set-status" data-id="${h.id}" data-val="handled">标为已处理</button>`
                      : `<button data-action="mail-set-status" data-id="${h.id}" data-val="new">恢复待处理</button>`
                  }
                  ${
                    h.status !== "ignored"
                      ? `<button class="ghost" style="color:var(--rose-deep);" data-action="mail-ignore-sender" data-id="${h.id}">永远拉黑此发件人</button>`
                      : ""
                  }
                </div>
              </article>`;
              })
              .join("")
          : `<div class="empty">${
              state.mailStatusFilter === "new"
                ? "当前没有待处理的有效邮件。垃圾邮件、广告促销、验证码与已拉黑发件人已自动过滤。"
                : "当前筛选条件下暂无邮件记录。"
            }</div>`
      }
    </main>
  `;
}

function renderPaper(data) {
  if (state.centerMode === "mail") {
    return renderMailHub(data);
  }
  const active = data.activeReport;
  if (!active || !active.detail) {
    return `
      <main class="paper ${state.narrowTab !== "paper" ? "col-hidden-narrow" : ""}">
        ${renderModeSwitch(data)}
        ${renderOnboardBanner(data)}
        ${renderCatchupBanner(data)}
        <div class="empty">
          <div style="font-weight:700; margin-bottom:4px;">暂无已生成的微信日报 / 周报</div>
          <div style="font-size:13px;">点上方「默认设置教程」查看 3 分钟上手指南，或在对话里说“出今天的日报”。</div>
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
  const forMe = (sem.for_me || []).filter((f) => {
    const combined = `${f.title} ${f.action || ""}`;
    if (isResolvedNoise(combined)) return false;
    return matchesFilter(`${combined} ${f.chat_name || ""}`, f.chat_name || "");
  });
  const dailyList = sem.daily || [];
  const links = (sem.links || []).filter((l) => matchesFilter(`${l.title || ""} ${l.note || ""}`, ""));
  const briefMails = emailsForReport(data, active);

  let sec = 1;
  const nextNo = () => `0${sec++}`;

  return `
    <main class="paper ${state.narrowTab !== "paper" ? "col-hidden-narrow" : ""}">
      ${renderModeSwitch(data)}
      ${renderOnboardBanner(data)}
      ${renderCatchupBanner(data)}

      <header class="masthead">
        <div class="masthead-kicker">5 分钟速览 · ${esc(win.label || active.periodLabel)}</div>
        <h1 class="masthead-title">${esc(meta.title || active.title)}</h1>
        <div class="masthead-sub">
          <span>📅 ${esc(win.range_text || active.rangeText)}</span>
          <span>·</span>
          <span>覆盖 ${chats.length} 个关注群</span>
          ${briefMails.length ? `<span>·</span><span>归并 ${briefMails.length} 封有效邮件</span>` : ""}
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
        briefMails.length
          ? `
        <div class="sec-head" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:9px;">
            <span class="sec-pill green">${nextNo()}</span>
            <h2 class="sec-title">邮件要点（已过滤垃圾与广告 · ${briefMails.length}）</h2>
          </div>
          <button class="ghost" style="font-size:12px; color:var(--teal);" data-action="center-mode" data-val="mail">管理邮件 →</button>
        </div>
        <div class="brief-mail-list">
          ${briefMails
            .map((h) => {
              const cc = mailCatClass(h.category);
              const mbShort = String(h.mailbox_label || h.mailbox_id || "").split("(")[0].trim();
              return `
            <div class="brief-mail-row">
              <div class="brief-mail-top">
                <span class="tag ${cc.tag}">${esc(h.category)}</span>
                <span class="tag mail">${esc(mbShort)}</span>
                <span>${esc(h.sender_short || h.sender)}</span>
                <span>·</span>
                <span>${esc(h.received_at || "")}</span>
                ${h.schedule_id ? `<span class="tag green">已同步日程</span>` : ""}
              </div>
              <div class="brief-mail-subj">${esc(h.subject || "（无主题）")}</div>
              <div class="brief-mail-meta">
                <span>${
                  (h.time_hints || []).length
                    ? `🕒 ${esc(h.time_hints.slice(0, 2).join(" / "))}`
                    : esc((h.snippet || "").slice(0, 68))
                }</span>
                ${
                  (h.meeting_links || []).length
                    ? `<button class="ghost" style="font-size:11.5px; padding:1px 7px; color:var(--blue);" data-action="open-url" data-url="${esc(h.meeting_links[0])}">打开链接 ↗</button>`
                    : ""
                }
              </div>
            </div>`;
            })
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
          ${s.source_group ? `<span class="tag ${sourceTagClass(s.source_group)}">${esc(s.source_group)}</span>` : ""}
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

function renderCatchupBanner(data) {
  if (IS_DEMO) return "";
  const fresh = data.freshness;
  if (!fresh) return "";
  if (fresh.yesterdayInFlight) {
    return `
      <div class="catchup-banner inflight">
        <div style="min-width:200px; flex:1;">
          <div class="onboard-title">⏳ 昨日（${esc(fresh.yesterday)} ${esc(fresh.yesterdayWeekday || "")}）日报正在生成中</div>
          <div style="font-size:12.5px; color:var(--ink-secondary); margin-top:2px;">
            检测到后台正在写入最新日报，稍后点击刷新即可查看。
          </div>
        </div>
        <button data-action="refresh">刷新状态</button>
      </div>
    `;
  }
  const missingDate = fresh.missingDailyDate;
  if (!missingDate || state.catchupDismissedDate === missingDate) return "";
  const shortMd = missingDate.slice(5);
  return `
    <div class="catchup-banner">
      <div style="min-width:200px; flex:1;">
        <div class="onboard-title">⏰ 昨日（${esc(missingDate)} ${esc(fresh.yesterdayWeekday || "")}）日报尚未生成</div>
        <div style="font-size:12.5px; color:var(--ink-secondary); margin-top:2px;">
          可能因定时窗口时客户端未运行而错过；启用内置自愈调度后下次打开会自动补全，也可现在一键补跑。
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="primary" data-action="catchup-daily" data-date="${esc(missingDate)}" data-next="${esc(fresh.today || "")}">立即补全 ${esc(shortMd)} 日报</button>
        <button class="ghost" data-action="dismiss-catchup" data-val="${esc(missingDate)}">暂不提示</button>
      </div>
    </div>
  `;
}

function renderOnboardBanner(data) {
  if (state.guideDismissed) return "";
  const mbs = data.mail?.config?.mailboxes || [];
  const hasMail = mbs.length > 0;
  const hasSecret = mbs.some((m) => m.has_secret);
  const hasReports = (data.stats?.reportCount || 0) > 0;
  if (hasMail && hasSecret && hasReports) return "";
  return `
    <div class="onboard-banner">
      <div style="min-width:200px; flex:1;">
        <div class="onboard-title">👋 首次使用？3 分钟完成默认设置</div>
        <div style="font-size:12.5px; color:var(--ink-secondary); margin-top:2px;">
          ${!hasMail ? "尚未绑定邮箱 · " : !hasSecret ? "待填授权码 · " : ""}${!hasReports ? "尚未接入微信日报" : "已接入微信日报"}（推荐先点「+ 绑定邮箱」，无需终端命令）
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        ${!hasMail ? `<button class="teal" data-action="open-add-mailbox">+ 绑定邮箱</button>` : ""}
        <button data-action="open-guide">默认设置教程</button>
        <button class="ghost" data-action="dismiss-guide">不再提示</button>
      </div>
    </div>
  `;
}

function renderGuideModal(data) {
  if (!state.guideOpen) return "";
  const cfg = data.mail?.config || { mailboxes: [], auto_poll_minutes: 30, default_lookback_days: 7, mode: "digest", scan_junk: false };
  const mbs = cfg.mailboxes || [];
  const hasMail = mbs.length > 0;
  const hasSecret = mbs.some((m) => m.has_secret);
  const hasReports = (data.stats?.reportCount || 0) > 0;
  const autoPollOn = Number(cfg.auto_poll_minutes || 0) > 0;

  return `
    <div class="modal-bg" id="guide-bg">
      <div class="modal modal-wide">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-family:var(--font-hand); font-size:17px;">海马体居委会 · 默认设置教程</strong>
          <button class="ghost" data-action="close-guide">✕</button>
        </div>

        <div class="check-pills">
          <span class="tag ${hasMail ? "green" : "amber"}">${hasMail ? "✅" : "⬜"} 绑定邮箱 (${mbs.length})</span>
          <span class="tag ${hasSecret ? "green" : "amber"}">${hasSecret ? "✅" : "⬜"} 加密授权码</span>
          <span class="tag ${hasReports ? "green" : "amber"}">${hasReports ? "✅" : "⬜"} 接入微信日报 (${data.stats?.reportCount || 0})</span>
          <span class="tag ${autoPollOn ? "green" : ""}">${autoPollOn ? "✅" : "⬜"} 自动巡检 (${autoPollOn ? `${cfg.auto_poll_minutes} 分钟` : "已关"})</span>
        </div>

        <section class="guide-step">
          <div class="guide-step-head">
            <div class="guide-step-title"><span class="sec-pill green">01</span> 免终端绑定邮箱（推荐优先 · 1 分钟）</div>
            <button class="teal" style="font-size:12px; padding:3px 10px;" data-action="open-add-mailbox">+ 立即绑定邮箱</button>
          </div>
          <ul class="guide-list">
            <li>点顶栏 <strong>「邮箱设置」→「+ 绑定新邮箱」</strong>，选服务商预设，填邮箱地址和<strong>IMAP 授权码（不是网页登录密码）</strong>，点<strong>「保存并测试连接」</strong>即可。</li>
            <li>Windows 下授权码直传 PowerShell <code>stdin</code> → <strong>DPAPI 加密</strong>，不会经过 AI 对话或 Git；非 Windows 可设环境变量 <code>MAIL_WATCH_SECRET_&lt;ID&gt;</code>。</li>
          </ul>
          <table class="guide-table">
            <thead><tr><th style="width:120px;">邮箱</th><th style="width:170px;">默认 IMAP（SSL 993）</th><th>授权码获取路径</th></tr></thead>
            <tbody>
              <tr><td><strong>QQ 邮箱</strong></td><td><code>imap.qq.com</code></td><td>设置 → 账号 → 开启 IMAP/SMTP → 生成授权码</td></tr>
              <tr><td><strong>网易企业邮/高校</strong></td><td><code>imaphz.qiye.163.com</code>（开 ID）</td><td>设置 → 账号与安全 → 客户端 → 生成授权码</td></tr>
              <tr><td><strong>163 / 126</strong></td><td><code>imap.163.com</code>（开 ID）</td><td>设置 → POP3/SMTP/IMAP → 新增授权密码</td></tr>
              <tr><td><strong>Gmail</strong></td><td><code>imap.gmail.com</code></td><td>开启两步验证 → 安全性 → 16 位应用专用密码</td></tr>
              <tr><td><strong>Outlook</strong></td><td><code>outlook.office365.com</code></td><td>确认允许 IMAP 访问（开 2FA 用应用密码）</td></tr>
            </tbody>
          </table>
        </section>

        <section class="guide-step">
          <div class="guide-step-head">
            <div class="guide-step-title"><span class="sec-pill blue">02</span> 默认过滤与实时巡检参数</div>
            <button style="font-size:12px; padding:3px 10px;" data-action="open-mail-rules">调整参数</button>
          </div>
          <table class="guide-table">
            <thead><tr><th>默认项</th><th style="width:140px;">出厂默认值</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>过滤模式</td><td><code>digest</code> 全量去广告</td><td>过滤垃圾邮件、促销/黑五/优惠券/演出预售/普通 Webinar、登录验证码；保留校务、面试、行程、账单与个人邮件并归并入日报</td></tr>
              <tr><td>自动巡检间隔</td><td>每 <strong>30 分钟</strong></td><td>看板运行期间后台并发只读巡检，亦可随时点顶栏「查邮件」秒查（支持关 / 15 / 30 / 60 / 120）</td></tr>
              <tr><td>回看窗口</td><td>最近 <strong>7 天</strong></td><td>客户端按邮件日期严格截断，避免 QQ 邮箱忽略 IMAP SINCE 慢速回扫</td></tr>
              <tr><td>扫描垃圾箱</td><td><strong>关闭</strong></td><td>更快且广告误入更少；如需找回误判邮件可随时在「邮箱设置」勾选</td></tr>
            </tbody>
          </table>
        </section>

        <section class="guide-step">
          <div class="guide-step-head">
            <div class="guide-step-title"><span class="sec-pill">03</span> 接入微信日报 &amp; 自动化提醒</div>
          </div>
          <ul class="guide-list">
            <li>按上游 <code>Andrew-liu/wechat-summary</code> 生成至少一份 <code>report.json</code> 到 <code>~/Documents/wechat-summary/</code>（或用环境变量 <code>WECHAT_SUMMARY_ROOT</code> 改路径）。</li>
            <li>可选：配置 <code>WECHAT_DECRYPT_DIR</code>（默认 <code>~/.wechat-report/wechat-decrypt</code>）解锁 <strong>1 对 1 私聊约定</strong> 自动抽取。</li>
            <li><strong>Windows 防坑</strong>：切勿用「管理员身份」跑首次 <code>wechat_summary.py refresh</code>（否则 ACL 锁死 <code>decrypted</code> 目录）；定时任务里务必写 Python 绝对路径，不要写裸 <code>python</code>。</li>
            <li><strong>默认防漏跑自愈调度</strong>：参考仓库 <code>examples/automations/</code> 导入内置 <code>scripts/report_scheduler.py</code> 每日/每周模板并<strong>手动点启用（Enable）</strong>——到点准时跑，错过时间点后下次打开客户端 5 分钟内自动补全前一日日报，已生成时零模型消耗静默跳过。</li>
            <li><strong>隐私隔离</strong>：个人配置 <code>~/.intern-mail-watch/mailboxes.json</code> 与 <code>*.dpapi</code> 只留本机，重装插件不会覆盖日程库 <code>newsstand.db</code>。</li>
          </ul>
        </section>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:12px; color:var(--ink-muted);">随时可点顶栏「指引」重新打开本教程</span>
          <div style="display:flex; gap:8px;">
            <button data-action="dismiss-guide">不再自动提示</button>
            <button class="teal" data-action="close-guide">知道了</button>
          </div>
        </div>
      </div>
    </div>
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

function renderMailboxForm(cfg) {
  const ed = state.editingMailbox;
  if (!ed) return "";
  const presets = cfg.presets || DEMO_PRESETS;
  const presetObj = presets.find((p) => p.id === ed.preset) || presets[presets.length - 1];
  const supportsDpapi = cfg.supportsDpapi !== false;

  return `
    <form class="mb-form" id="mb-form">
      <div style="font-family:var(--font-hand); font-weight:700; font-size:14px; color:var(--teal);">
        ${ed.isNew ? "绑定新邮箱" : `编辑邮箱：${esc(ed.label || ed.user)}`}
      </div>
      <div class="form-grid-2">
        <label class="field-label">邮箱服务商
          <select name="preset" id="mb-preset">
            ${presets
              .map(
                (p) =>
                  `<option value="${esc(p.id)}" ${ed.preset === p.id ? "selected" : ""}>${esc(p.name)}</option>`
              )
              .join("")}
          </select>
        </label>
        <label class="field-label">备注名称
          <input type="text" name="label" placeholder="如 北大邮箱 / QQ 邮箱" value="${esc(ed.label || "")}" required />
        </label>
      </div>
      <label class="field-label">邮箱地址
        <input type="email" name="user" placeholder="example@qq.com" value="${esc(ed.user || "")}" required />
      </label>
      <div class="form-grid-2">
        <label class="field-label">IMAP 服务器
          <input type="text" name="host" placeholder="imap.qq.com" value="${esc(ed.host || "")}" required />
        </label>
        <label class="field-label">端口（SSL）
          <input type="number" name="port" value="${esc(ed.port || 993)}" min="1" max="65535" required />
        </label>
      </div>
      <label style="display:flex; align-items:center; gap:7px; font-size:12.5px; color:var(--ink-secondary); cursor:pointer;">
        <input type="checkbox" name="imap_id" ${ed.imap_id ? "checked" : ""} />
        发送 IMAP ID 握手（网易企业邮 / 163 / 126 推荐开启）
      </label>
      ${
        presetObj?.hint
          ? `<div class="hint-box">💡 <strong>授权码获取提示：</strong>${esc(presetObj.hint)}</div>`
          : ""
      }
      ${
        supportsDpapi
          ? `
        <label class="field-label">${ed.has_secret ? "IMAP 授权码（留空则保留已保存的加密授权码）" : "IMAP 授权码（非网页登录密码）"}
          <div class="secret-wrap">
            <input type="${state.showSecret ? "text" : "password"}" name="secret" autocomplete="new-password" placeholder="${ed.has_secret ? "••••••••（留空保持不变）" : "粘贴邮箱授权码"}" />
            <button type="button" class="ghost" data-action="toggle-secret">${state.showSecret ? "隐藏" : "显示"}</button>
          </div>
        </label>
        <div class="trust-note">🔒 授权码直传本机 PowerShell stdin 并由 Windows DPAPI 加密落盘，绝不经过 AI 对话、命令行参数或明文文件。</div>`
          : `<div class="hint-box">当前系统非 Windows，请通过环境变量 <code>MAIL_WATCH_SECRET_&lt;ID&gt;</code> 提供 IMAP 授权码。</div>`
      }
      <div style="display:flex; justify-content:flex-end; gap:8px; padding-top:2px;">
        <button type="button" data-action="cancel-mb-form">取消</button>
        <button type="submit" class="teal" ${state.mailBusy || state.busy ? "disabled" : ""}>
          ${state.mailBusy ? "测试连接中…" : "保存并测试连接"}
        </button>
      </div>
    </form>
  `;
}

function renderMailSettingsModal(data) {
  if (!state.mailSettingsOpen) return "";
  const cfg = data.mail?.config || {
    presets: DEMO_PRESETS,
    mailboxes: [],
    ignored_senders: [],
    auto_poll_minutes: 30,
    default_lookback_days: 7,
    ledger_md_path: "",
    configPath: "",
  };
  const mbs = cfg.mailboxes || [];
  const rules = data.mail?.ignoredRules || [];
  const mergedRules = [...new Set([...(cfg.ignored_senders || []), ...rules.map((r) => r.pattern)])].sort();

  return `
    <div class="modal-bg" id="mail-settings-bg">
      <div class="modal modal-wide">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-family:var(--font-hand); font-size:16.5px;">邮箱绑定与自动巡检设置</strong>
          <button class="ghost" data-action="close-mail-settings">✕</button>
        </div>

        <div class="modal-tabs">
          <button class="modal-tab ${state.mailSettingsTab === "accounts" ? "active" : ""}" data-action="mail-settings-tab" data-val="accounts">
            已绑定邮箱 (${mbs.length})
          </button>
          <button class="modal-tab ${state.mailSettingsTab === "rules" ? "active" : ""}" data-action="mail-settings-tab" data-val="rules">
            巡检频率与屏蔽规则
          </button>
        </div>

        ${
          state.mailSettingsTab === "accounts"
            ? `
          <div style="display:flex; flex-direction:column; gap:9px;">
            ${
              mbs.length
                ? mbs
                    .map((mb) => {
                      const tb = state.testBadges[mb.id];
                      return `
                    <div class="mb-card">
                      <div class="mb-info">
                        <div class="mb-name">
                          <span>${esc(mb.label || mb.user)}</span>
                          <span class="tag ${mb.has_secret ? "green" : "amber"}">${mb.has_secret ? "已加密保存" : "待填授权码"}</span>
                          ${tb ? `<span class="tag ${tb.ok ? "green" : "rose"}">${esc(tb.text)}</span>` : ""}
                        </div>
                        <div class="mb-sub">${esc(mb.user)} · ${esc(mb.host)}:${esc(mb.port)}${mb.imap_id ? " · IMAP ID" : ""}</div>
                      </div>
                      <div class="mb-btns">
                        <button data-action="test-mb" data-id="${esc(mb.id)}" ${state.mailBusy ? "disabled" : ""}>测试连接</button>
                        <button data-action="edit-mb" data-id="${esc(mb.id)}">编辑</button>
                        <button class="ghost" style="color:var(--rose-deep);" data-action="del-mb" data-id="${esc(mb.id)}">解绑</button>
                      </div>
                    </div>`;
                    })
                    .join("")
                : `<div class="empty" style="padding:18px;">尚未绑定任何邮箱，点击下方按钮即可可视化添加（无需终端命令）。</div>`
            }

            ${state.editingMailbox ? renderMailboxForm(cfg) : `<button class="teal" style="align-self:flex-start;" data-action="open-add-mailbox">+ 绑定新邮箱</button>`}

            <div style="font-size:11.5px; color:var(--ink-muted);">配置文件位置：<code>${esc(cfg.configPath || "~/.intern-mail-watch/mailboxes.json")}</code>（纯本地保存，绝不上传至 Git）</div>
          </div>`
            : `
          <form id="mail-rules-form" style="display:flex; flex-direction:column; gap:12px;">
            <div class="settings-row">
              <label class="field-label">邮件收集与过滤模式
                <select name="mode">
                  <option value="digest" ${(cfg.mode || "digest") === "digest" ? "selected" : ""}>全量有效邮件（过滤垃圾与广告，归并日报）</option>
                  <option value="recruit_only" ${cfg.mode === "recruit_only" ? "selected" : ""}>仅收集招聘求职相关邮件</option>
                </select>
              </label>
              <label class="field-label">后台实时自动巡检间隔
                <select name="auto_poll_minutes">
                  ${[
                    [0, "关闭自动巡检（仅手动点击）"],
                    [15, "每 15 分钟"],
                    [30, "每 30 分钟（推荐）"],
                    [60, "每 60 分钟"],
                    [120, "每 2 小时"],
                  ]
                    .map(
                      ([v, lbl]) =>
                        `<option value="${v}" ${Number(cfg.auto_poll_minutes) === v ? "selected" : ""}>${lbl}</option>`
                    )
                    .join("")}
                </select>
              </label>
            </div>
            <div class="settings-row" style="align-items:end;">
              <label class="field-label">单次巡检回看天数
                <select name="default_lookback_days">
                  ${[3, 7, 14, 30]
                    .map(
                      (v) =>
                        `<option value="${v}" ${Number(cfg.default_lookback_days || 7) === v ? "selected" : ""}>最近 ${v} 天</option>`
                    )
                    .join("")}
                </select>
              </label>
              <label style="display:flex; align-items:center; gap:7px; font-size:12.5px; color:var(--ink-secondary); padding-bottom:8px; cursor:pointer;">
                <input type="checkbox" name="scan_junk" ${cfg.scan_junk ? "checked" : ""} />
                同时扫描垃圾箱（默认关闭，更快且广告更少）
              </label>
            </div>
            <label class="field-label">可选：同步写入本地 Markdown 台账路径（留空则仅存看板）
              <input type="text" name="ledger_md_path" placeholder="如 E:\\投递记录\\台账.md" value="${esc(cfg.ledger_md_path || "")}" />
            </label>
            <div style="display:flex; justify-content:flex-end;">
              <button type="submit" class="teal">保存巡检设置</button>
            </div>
          </form>

          <div style="border-top:1.4px dashed var(--border-strong); padding-top:12px; display:flex; flex-direction:column; gap:9px;">
            <div style="font-family:var(--font-hand); font-weight:700; font-size:13.5px;">永久拉黑发件人 / 域名（${mergedRules.length}）</div>
            <div style="display:flex; gap:6px;">
              <input id="new-ignore-input" type="text" placeholder="输入域名或邮箱，如 openrouter.ai" style="flex:1;" />
              <button data-action="add-ignore-rule">添加拉黑</button>
            </div>
            <div class="rule-chips">
              ${
                mergedRules.length
                  ? mergedRules
                      .map(
                        (pat) =>
                          `<span class="rule-chip"><span>${esc(pat)}</span><button type="button" data-action="del-ignore-rule" data-val="${esc(pat)}" title="移除">×</button></span>`
                      )
                      .join("")
                  : `<span style="font-size:12px; color:var(--ink-muted);">暂无屏蔽规则</span>`
              }
            </div>
            <div style="font-size:12px; color:var(--ink-muted);">已自动过滤：垃圾邮件头（X-Spam）、折扣促销/黑五/优惠券/演出预售/普通 Webinar、营销群发（List-Unsubscribe）与登录验证码；学校教务、导师科研、面试/笔试/Offer、行程账单均受白名单保护。</div>
          </div>`
        }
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
    root.innerHTML = `<div class="empty" style="margin:40px auto; max-width:380px;">正在加载海马体居委会...</div>`;
    return;
  }
  const data = state.data || { reports: [], activeReport: null, schedules: [], mail: { hits: [], pendingCount: 0, config: { mailboxes: [] } }, stats: {} };
  const pendingCount = (data.schedules || []).filter((s) => s.status === "pending").length;
  const pendingMails = data.mail?.pendingCount || 0;
  const mbCount = (data.mail?.config?.mailboxes || []).length;
  const chatCount = data.activeReport?.detail?.meta?.chats?.length || data.activeReport?.chatCount || 0;
  const scopeLabel = chatCount > 0 ? `${chatCount} 群 + 私聊 + ${mbCount} 邮箱` : `群聊 + 私聊 + ${mbCount} 邮箱`;
  const canMsg = !IS_DEMO && (IS_HTTP || Boolean(state.hostCaps?.message));

  root.innerHTML = `
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark">${BRAND_LOGO_SVG}</div>
        <div>
          <h1 class="brand-title">
            <span>海马体居委会</span>
            ${IS_DEMO ? `<span class="demo-pill">在线互动 Demo</span>` : ""}
          </h1>
          <div class="brand-meta">${scopeLabel} · 已存 ${data.stats?.reportCount || 0} 期 · 待处理邮件 ${pendingMails} · 待办 ${pendingCount}</div>
        </div>
      </div>
      <div class="top-actions">
        <button data-action="font-cycle" title="切换正文字号">字号 ${["中", "大", "特大"][state.fontIdx]}</button>
        <button class="ghost" data-action="open-guide" title="默认设置与新手指引">指引</button>
        <button data-action="open-mail-settings" title="绑定邮箱与设置自动巡检">邮箱设置</button>
        <button class="teal" data-action="check-mail" ${state.mailBusy ? "disabled" : ""}>${state.mailBusy ? "查邮中…" : "查邮件"}</button>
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
      <button class="narrow-tab ${state.narrowTab === "paper" && state.centerMode === "paper" ? "active" : ""}" data-action="narrow-mode" data-val="paper">简报</button>
      <button class="narrow-tab ${state.narrowTab === "paper" && state.centerMode === "mail" ? "active" : ""}" data-action="narrow-mode" data-val="mail">邮件 (${pendingMails})</button>
      <button class="narrow-tab ${state.narrowTab === "schedules" ? "active" : ""}" data-action="narrow-tab" data-val="schedules">日程 (${pendingCount})</button>
      <button class="narrow-tab ${state.narrowTab === "archive" ? "active" : ""}" data-action="narrow-tab" data-val="archive">历期</button>
    </nav>

    <div class="shell">
      ${renderArchive(data)}
      ${renderPaper(data)}
      ${renderSchedulesCol(data)}
    </div>

    ${renderIcsModal()}
    ${renderMailSettingsModal(data)}
    ${renderGuideModal(data)}
    ${state.toast ? `<div class="toast">${esc(state.toast)}</div>` : ""}
  `;

  bindInputs();
}

function summarizeMailCheck(res) {
  if (!res) return "查邮失败";
  if (res.status === "needs_setup") return "尚未绑定邮箱或授权码，请点「邮箱设置」添加";
  if (res.status === "busy") return "正在巡检邮件中，请稍候";
  const sec = Number(res.elapsed_ms) > 0 ? `（${(Number(res.elapsed_ms) / 1000).toFixed(1)}s）` : "";
  if (res.status === "partial_or_error") {
    const failed = (res.mailboxes || []).filter((m) => m.status !== "ok" && m.status !== "not_configured");
    const names = failed.map((m) => `${String(m.label || m.mailbox).split("(")[0].trim()}`).join("、");
    return names ? `部分邮箱异常（${names}）${sec}，请在邮箱设置测试连接` : res.message || "部分邮箱巡检异常";
  }
  const n = res.ingested_count || 0;
  const s = res.created_schedules || 0;
  if (n > 0) return `巡检完成${sec}：归并 ${n} 封有效邮件${s > 0 ? `，自动同步 ${s} 项日程` : ""}`;
  return `巡检完成${sec}：暂无新有效邮件`;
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

  const presetSel = document.getElementById("mb-preset");
  if (presetSel) {
    presetSel.addEventListener("change", (e) => {
      const pid = e.target.value;
      const presets = state.data?.mail?.config?.presets || DEMO_PRESETS;
      const found = presets.find((p) => p.id === pid);
      if (found && state.editingMailbox) {
        const mbForm = document.getElementById("mb-form");
        const curLabel = mbForm ? String(new FormData(mbForm).get("label") || "").trim() : "";
        const curUser = mbForm ? String(new FormData(mbForm).get("user") || "").trim() : "";
        state.editingMailbox = {
          ...state.editingMailbox,
          preset: found.id,
          host: found.host || state.editingMailbox.host,
          port: found.port || 993,
          imap_id: Boolean(found.imap_id),
          label: curLabel || (found.id !== "custom" ? found.name : ""),
          user: curUser,
        };
        render();
      }
    });
  }

  const mbForm = document.getElementById("mb-form");
  if (mbForm) {
    mbForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(mbForm);
      const secretVal = String(fd.get("secret") || "");
      const payload = {
        id: state.editingMailbox?.isNew ? undefined : state.editingMailbox?.id,
        preset: String(fd.get("preset") || "custom"),
        label: String(fd.get("label") || "").trim(),
        user: String(fd.get("user") || "").trim(),
        host: String(fd.get("host") || "").trim(),
        port: Number(fd.get("port") || 993),
        imap_id: fd.get("imap_id") === "on",
        enabled: true,
        secret: secretVal.trim() || undefined,
        test_after_save: true,
        active_report_id: state.data?.activeReport?.id || undefined,
      };
      // Clear password input immediately
      const pwInput = mbForm.querySelector('input[name="secret"]');
      if (pwInput) pwInput.value = "";
      state.showSecret = false;

      const res = await callServer("ui_save_mailbox", payload);
      if (!res) return;
      const savedId = res.savedMailboxId;
      const mbTest = (res.testResult?.mailboxes || []).find((m) => m.mailbox === savedId);
      if (mbTest) {
        if (mbTest.status === "ok") {
          state.testBadges[savedId] = { ok: true, text: "✓ 连接正常" };
          state.editingMailbox = null;
          showToast("邮箱绑定成功，只读连通性测试通过！");
        } else {
          state.testBadges[savedId] = { ok: false, text: mbTest.status === "auth_error" ? "认证失败" : "连接异常" };
          showToast(`已保存，但测试失败：${mbTest.error || "请检查 IMAP 与授权码"}`);
        }
      } else {
        state.editingMailbox = null;
        showToast("邮箱配置已保存");
      }
      render();
    });
  }

  const rulesForm = document.getElementById("mail-rules-form");
  if (rulesForm) {
    rulesForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(rulesForm);
      await callServer("ui_save_mail_settings", {
        mode: String(fd.get("mode") || "digest"),
        scan_junk: fd.get("scan_junk") === "on",
        auto_poll_minutes: Number(fd.get("auto_poll_minutes") || 0),
        default_lookback_days: Number(fd.get("default_lookback_days") || 7),
        ledger_md_path: String(fd.get("ledger_md_path") || "").trim(),
        active_report_id: state.data?.activeReport?.id || undefined,
      });
      showToast("巡检设置已保存并立即生效");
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
  const guideBg = document.getElementById("guide-bg");
  if (guideBg) {
    guideBg.addEventListener("click", (e) => {
      if (e.target === guideBg) {
        state.guideOpen = false;
        render();
      }
    });
  }
  const msBg = document.getElementById("mail-settings-bg");
  if (msBg) {
    msBg.addEventListener("click", (e) => {
      if (e.target === msBg) {
        state.mailSettingsOpen = false;
        state.editingMailbox = null;
        state.showSecret = false;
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
  } else if (act === "center-mode") {
    state.centerMode = val;
    state.search = "";
    render();
  } else if (act === "narrow-mode") {
    state.centerMode = val;
    state.narrowTab = "paper";
    state.search = "";
    render();
  } else if (act === "narrow-tab") {
    state.narrowTab = val;
    render();
  } else if (act === "select-report") {
    state.centerMode = "paper";
    state.groupFilter = "all";
    state.search = "";
    state.narrowTab = "paper";
    await callServer("ui_load", { report_id: id });
  } else if (act === "check-mail") {
    const res = await callServer("ui_check_mail", { active_report_id: state.data?.activeReport?.id || undefined });
    if (res) {
      if (res.mailCheckResult?.status === "needs_setup") {
        state.mailSettingsOpen = true;
        state.mailSettingsTab = "accounts";
      } else if ((res.mailCheckResult?.ingested_count || 0) > 0 && state.centerMode === "mail") {
        state.mailStatusFilter = "new";
      }
      showToast(summarizeMailCheck(res.mailCheckResult));
    }
  } else if (act === "mail-status-filter") {
    state.mailStatusFilter = val;
    render();
  } else if (act === "mail-cat-filter") {
    state.mailCatFilter = val;
    render();
  } else if (act === "mail-set-status") {
    await callServer("ui_mail_action", {
      action: "set_status",
      id: Number(id),
      status: val,
      active_report_id: state.data?.activeReport?.id || undefined,
    });
    showToast(val === "handled" ? "已标为已处理" : "已恢复待处理");
  } else if (act === "mail-promote") {
    await callServer("ui_mail_action", {
      action: "promote",
      id: Number(id),
      active_report_id: state.data?.activeReport?.id || undefined,
    });
    showToast("已加入右侧「日程 & 约定」");
  } else if (act === "mail-ignore-sender") {
    const res = await callServer("ui_mail_action", {
      action: "ignore_sender",
      id: Number(id),
      active_report_id: state.data?.activeReport?.id || undefined,
    });
    if (res) {
      const pat = res.mailActionResult?.pattern || "该发件人";
      showToast(`已永久拉黑 ${pat}`);
    }
  } else if (act === "open-guide") {
    state.guideOpen = true;
    render();
  } else if (act === "close-guide") {
    state.guideOpen = false;
    render();
  } else if (act === "dismiss-guide") {
    state.guideDismissed = true;
    state.guideOpen = false;
    try {
      localStorage.setItem("haimati_guide_dismissed", "1");
    } catch {
      // ignore
    }
    render();
  } else if (act === "open-mail-rules") {
    state.guideOpen = false;
    state.mailSettingsOpen = true;
    state.mailSettingsTab = "rules";
    state.editingMailbox = null;
    render();
  } else if (act === "open-mail-settings") {
    state.mailSettingsOpen = true;
    state.mailSettingsTab = "accounts";
    state.editingMailbox = null;
    render();
  } else if (act === "close-mail-settings") {
    state.mailSettingsOpen = false;
    state.editingMailbox = null;
    state.showSecret = false;
    render();
  } else if (act === "mail-settings-tab") {
    state.mailSettingsTab = val;
    state.editingMailbox = null;
    render();
  } else if (act === "open-add-mailbox") {
    const presets = state.data?.mail?.config?.presets || DEMO_PRESETS;
    const def = presets[0];
    state.guideOpen = false;
    state.mailSettingsOpen = true;
    state.mailSettingsTab = "accounts";
    state.showSecret = false;
    state.editingMailbox = {
      isNew: true,
      id: "",
      preset: def.id,
      label: def.name,
      user: "",
      host: def.host,
      port: def.port,
      imap_id: Boolean(def.imap_id),
      has_secret: false,
    };
    render();
  } else if (act === "edit-mb") {
    const found = (state.data?.mail?.config?.mailboxes || []).find((m) => m.id === id);
    if (found) {
      state.showSecret = false;
      state.editingMailbox = { ...found, isNew: false };
      render();
    }
  } else if (act === "cancel-mb-form") {
    state.editingMailbox = null;
    state.showSecret = false;
    render();
  } else if (act === "toggle-secret") {
    state.showSecret = !state.showSecret;
    const mbForm = document.getElementById("mb-form");
    const pw = mbForm?.querySelector('input[name="secret"]');
    if (pw) pw.type = state.showSecret ? "text" : "password";
    btn.textContent = state.showSecret ? "隐藏" : "显示";
  } else if (act === "test-mb") {
    const res = await callServer("ui_test_mailbox", {
      id,
      active_report_id: state.data?.activeReport?.id || undefined,
    });
    const mbTest = (res?.testResult?.mailboxes || []).find((m) => m.mailbox === id);
    if (mbTest?.status === "ok") {
      state.testBadges[id] = { ok: true, text: "✓ 连接正常" };
      showToast("只读 IMAP 连接成功！");
    } else if (mbTest?.status === "not_configured") {
      state.testBadges[id] = { ok: false, text: "待填授权码" };
      showToast("尚未保存授权码，请点击「编辑」填写。");
    } else {
      state.testBadges[id] = { ok: false, text: mbTest?.status === "auth_error" ? "认证失败" : "连接异常" };
      showToast(`测试失败：${mbTest?.error || res?.testResult?.message || "请检查 IMAP 设置"}`);
    }
    render();
  } else if (act === "del-mb") {
    await callServer("ui_delete_mailbox", {
      id,
      delete_secret: true,
      active_report_id: state.data?.activeReport?.id || undefined,
    });
    delete state.testBadges[id];
    showToast("已解绑邮箱并清除本地加密凭据");
  } else if (act === "add-ignore-rule") {
    const inp = document.getElementById("new-ignore-input");
    const pat = inp ? inp.value.trim() : "";
    if (!pat) return;
    await callServer("ui_save_mail_settings", {
      add_ignored: pat,
      active_report_id: state.data?.activeReport?.id || undefined,
    });
    showToast(`已拉黑 ${pat}`);
  } else if (act === "del-ignore-rule") {
    await callServer("ui_save_mail_settings", {
      remove_ignored: val,
      active_report_id: state.data?.activeReport?.id || undefined,
    });
    showToast(`已移除 ${val}`);
  } else if (act === "open-url") {
    const url = btn.getAttribute("data-url");
    if (url) {
      if (IS_DEMO || IS_HTTP) {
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
  } else if (act === "dismiss-catchup") {
    state.catchupDismissedDate = val || "";
    try {
      sessionStorage.setItem("haimati_catchup_dismissed", state.catchupDismissedDate);
    } catch {
      // ignore
    }
    render();
  } else if (act === "catchup-daily" && (IS_HTTP || app)) {
    const targetDate = btn.getAttribute("data-date") || "";
    const nextDate = btn.getAttribute("data-next") || "";
    const text = targetDate
      ? `请按 5 分钟极简标准补跑 ${targetDate}（完整一天）关注群日报：先刷新本地微信库并运行 prepare --period daily --date ${targetDate}，过滤已回复办结项与闲聊，完成 validate、render 与 sync_reports_and_schedules；再调用 get_private_chats(since="${targetDate}"${nextDate ? `, until="${nextDate}"` : ""}) 扫描当日 1 对 1 私聊约定并同步到「海马体居委会」看板。`
      : "请刷新本地微信库并按 5 分钟极简标准补跑昨日关注群日报与 1 对 1 私聊日程，同步到「海马体居委会」看板。";
    if (IS_HTTP) {
      window.parent.postMessage({ type: "wechat-newsstand:prompt", text }, "*");
      showToast(`已发送补跑 ${targetDate || "昨日"} 日报指令，可直接回车执行`);
    } else {
      await app.sendMessage({
        role: "user",
        content: [{ type: "text", text }],
      });
      showToast(`已触发补跑 ${targetDate || "昨日"} 日报`);
    }
  } else if (act === "ask-daily" && (IS_HTTP || app)) {
    const text =
      "请刷新本地微信库并按 5 分钟极简标准生成最新一期关注群日报（过滤已回复办结项与闲聊，只保留重要通知、未完跟进与日程约定），同时扫描 1 对 1 私聊日程并巡检已绑定邮箱同步到「海马体居委会」看板。";
    if (IS_HTTP) {
      window.parent.postMessage({ type: "wechat-newsstand:prompt", text }, "*");
      showToast("已发送到侧栏对话，可直接回车执行");
    } else {
      await app.sendMessage({
        role: "user",
        content: [{ type: "text", text }],
      });
      showToast("已触发生成日报");
    }
  } else if (act === "ask-weekly" && (IS_HTTP || app)) {
    const text =
      "请刷新本地微信库并按 5 分钟极简标准生成本周关注群周报（过滤已办结项与闲聊，只保留核心进展、通知安排与未完日程），并核对 1 对 1 私聊约定与邮箱记录同步到看板。";
    if (IS_HTTP) {
      window.parent.postMessage({ type: "wechat-newsstand:prompt", text }, "*");
      showToast("已发送到侧栏对话，可直接回车执行");
    } else {
      await app.sendMessage({
        role: "user",
        content: [{ type: "text", text }],
      });
      showToast("已触发生成周报");
    }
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

  if (IS_HTTP) {
    applyFontSize();
    try {
      await callServer("ui_load", {});
    } catch (err) {
      state.error = String(err?.message || err);
    } finally {
      state.loading = false;
      render();
    }
    return;
  }

  try {
    await app.connect();
    state.hostCaps = app.getHostCapabilities() || {};
    applyFontSize();
    if (!state.data) {
      await callServer("ui_load", {});
    }
    state.loading = false;
    render();
  } catch (err) {
    state.loading = false;
    state.error = String(err?.message || err);
    render();
  }
}

init();
