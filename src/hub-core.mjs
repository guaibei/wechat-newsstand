import os from "node:os";
import path from "node:path";
import { NewsstandStore } from "./store.mjs";
import {
  MAIL_PRESETS,
  appendHitsToLedger,
  deleteMailboxSecret,
  getPublicMailConfig,
  loadMailConfig,
  resolveSecretFilePath,
  runCheckMail,
  sanitizeMailboxId,
  saveDpapiSecret,
  saveMailConfig,
} from "./mail.mjs";

export function resolveDefaultDataDir(argv = process.argv) {
  if (Array.isArray(argv)) {
    for (let i = 0; i < argv.length; i++) {
      const arg = String(argv[i] ?? "");
      if (arg.startsWith("--data-dir=")) {
        const val = arg.slice("--data-dir=".length).trim();
        if (val) return path.resolve(val);
      }
      if (arg === "--data-dir" && argv[i + 1]) {
        const val = String(argv[i + 1]).trim();
        if (val) return path.resolve(val);
      }
    }
  }
  const envDir = String(process.env.WECHAT_NEWSSTAND_DATA_DIR || "").trim();
  if (envDir) return path.resolve(envDir);
  return path.join(os.homedir(), ".wechat-newsstand", "data");
}

export function createHubRuntime({ dataDir } = {}) {
  const resolvedDataDir = dataDir ? path.resolve(String(dataDir)) : resolveDefaultDataDir();
  const store = new NewsstandStore(resolvedDataDir);

  // Sync reports & align ignored senders between mailboxes.json and SQLite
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
    cfg.ignored_senders = [...new Set([...(cfg.ignored_senders || []), ...dbRules])];
    saveMailConfig(cfg);
    return cfg;
  }

  let mailCheckRunning = false;
  let autoPollTimer = null;

  async function performMailCheck({ mailboxId = "", days = undefined } = {}) {
    if (mailCheckRunning) {
      return { status: "busy", message: "正在巡检邮件，请稍候…", mailboxes: [], new_hits: [] };
    }
    mailCheckRunning = true;
    try {
      const cfg = loadMailConfig();
      const dbRules = store.listIgnoredRules().map((r) => r.pattern);
      const mergedIgnore = [...new Set([...(cfg.ignored_senders || []), ...dbRules])];
      const result = await runCheckMail({
        mailboxId,
        days,
        mode: cfg.mode,
        scanJunk: cfg.scan_junk,
        extraIgnored: mergedIgnore,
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
        ledger_added: ledgerResult.added,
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

    const intervalMs = Math.max(5, mins) * 60 * 1000;
    autoPollTimer = setInterval(() => {
      performMailCheck().catch((err) => {
        console.error("[wechat-newsstand] auto mail poll error:", err?.message || err);
      });
    }, intervalMs);
    if (typeof autoPollTimer.unref === "function") autoPollTimer.unref();
  }

  restartAutoPoll();

  // Gentle catch-up poll 15s after startup if mail hasn't been checked recently
  let bootCheckTimer = setTimeout(() => {
    try {
      const cfg = loadMailConfig();
      const mins = Number(cfg.auto_poll_minutes || 0);
      const hasEnabled = (cfg.mailboxes || []).some((m) => m.enabled !== false);
      if (!hasEnabled || mins <= 0) return;
      const lastAt = store.getMailMeta("last_check_at", "");
      const lastMs = lastAt ? Date.parse(lastAt.replace(" ", "T") + "+08:00") : 0;
      if (!lastMs || Date.now() - lastMs > mins * 60 * 1000) {
        performMailCheck().catch(() => {});
      }
    } catch {
      // non-fatal
    }
  }, 15000);
  if (typeof bootCheckTimer.unref === "function") bootCheckTimer.unref();

  async function dispatchUiTool(toolName, rawArgs = {}) {
    const args = rawArgs && typeof rawArgs === "object" ? rawArgs : {};

    switch (toolName) {
      case "ui_load": {
        const payload = getFullPayload(args.report_id || null);
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: payload,
        };
      }

      case "ui_toggle_schedule": {
        store.toggleSchedule(args.id, args.status || null);
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: getFullPayload(args.active_report_id || null),
        };
      }

      case "ui_save_schedule": {
        store.upsertSchedule(args);
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: getFullPayload(args.active_report_id || null),
        };
      }

      case "ui_delete_schedule": {
        store.deleteSchedule(args.id);
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: getFullPayload(args.active_report_id || null),
        };
      }

      case "ui_export_ics": {
        const res = store.exportIcs();
        return {
          content: [{ type: "text", text: res.savedPath }],
          structuredContent: res,
        };
      }

      case "ui_check_mail": {
        const mailCheckResult = await performMailCheck({
          mailboxId: args.mailbox_id || "",
          days: args.days,
        });
        return {
          content: [{ type: "text", text: mailCheckResult.status || "ok" }],
          structuredContent: {
            ...getFullPayload(args.active_report_id || null),
            mailCheckResult,
          },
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
            mailActionResult: info,
          },
        };
      }

      case "ui_save_mailbox": {
        const cfg = loadMailConfig();
        const user = String(args.user || "").trim();
        const presetObj = MAIL_PRESETS.find((p) => p.id === args.preset);
        const host = String(args.host || presetObj?.host || "").trim();
        const port = Math.max(1, Math.min(65535, Number(args.port || presetObj?.port || 993)));
        if (!user || !user.includes("@")) {
          return { isError: true, content: [{ type: "text", text: "请输入有效的邮箱地址" }] };
        }
        if (!host) {
          return { isError: true, content: [{ type: "text", text: "请填写 IMAP 服务器地址" }] };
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
          imap_id:
            args.imap_id !== undefined
              ? Boolean(args.imap_id)
              : Boolean(presetObj?.imap_id ?? existing?.imap_id),
          secret_file: secretFileRel,
          extra_folder_hints: existing?.extra_folder_hints || ["junk", "spam", "垃圾"],
          enabled: args.enabled !== undefined ? Boolean(args.enabled) : true,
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
            testResult,
          },
        };
      }

      case "ui_test_mailbox": {
        const testResult = await runCheckMail({ mailboxId: args.id, testOnly: true });
        return {
          content: [{ type: "text", text: testResult.status || "ok" }],
          structuredContent: {
            ...getFullPayload(args.active_report_id || null),
            testResult,
          },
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
          structuredContent: getFullPayload(args.active_report_id || null),
        };
      }

      case "ui_save_mail_settings": {
        const cfg = loadMailConfig();
        if (args.mode === "digest" || args.mode === "recruit_only") cfg.mode = args.mode;
        if (args.scan_junk !== undefined) cfg.scan_junk = Boolean(args.scan_junk);
        if (args.auto_poll_minutes !== undefined) cfg.auto_poll_minutes = args.auto_poll_minutes;
        if (args.default_lookback_days !== undefined) cfg.default_lookback_days = args.default_lookback_days;
        if (args.ledger_md_path !== undefined) cfg.ledger_md_path = String(args.ledger_md_path || "").trim();
        if (Array.isArray(args.extra_keywords)) cfg.extra_keywords = args.extra_keywords;

        if (args.add_ignored && String(args.add_ignored).trim()) {
          const norm = store.addIgnoredRule(args.add_ignored, "在邮箱设置中手动拉黑");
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
          structuredContent: getFullPayload(args.active_report_id || null),
        };
      }

      default:
        return {
          isError: true,
          content: [{ type: "text", text: `Unknown UI tool: ${toolName}` }],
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
      // ignore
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
    close,
  };
}
