window.__ModuleLoader__.load({id:"dsh-astra-persistent",factory:function(require){var module={exports:{}};var exports=module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var client_exports = {};
__export(client_exports, {
  PersistentClientStore: () => PersistentClientStore,
  PersistentSettingsSection: () => PersistentSettingsSection,
  PersistentStatusDock: () => PersistentStatusDock,
  PersistentTogglePill: () => PersistentTogglePill,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(client_exports);

// src/shared/i18n.ts
var MESSAGES = {
  zh: {
    "brand.name": "\u6301\u7EED\u6A21\u5F0F",
    "brand.short": "\u6301\u7EED",
    "pill.enableTitle": "\u5F00\u542F\u6301\u7EED\u6A21\u5F0F\uFF08GPT-6.3a \u98CE\u683C\u81EA\u4E3B\u957F\u65F6\u5FAA\u73AF\uFF09",
    "pill.activeTitle": "\u6301\u7EED\u6A21\u5F0F\u5DF2\u6FC0\u6D3B \u2014 \u70B9\u51FB\u67E5\u770B\u6216\u8C03\u6574\u9884\u7B97",
    "pill.armed": "\u5F85\u547D",
    "popover.title": "\u6301\u7EED\u6A21\u5F0F (Persistent Mode)",
    "popover.subtitle": "\u8BBE\u5B9A\u65F6\u95F4\u9884\u7B97\uFF0C\u8BA9 AI \u8DE8\u8F6E\u81EA\u4E3B\u89C4\u5212\u3001\u9A8C\u8BC1\u3001\u7EA0\u9519\u76F4\u81F3\u5B8C\u6210\u9A8C\u6536",
    "popover.duration": "\u65F6\u95F4\u9884\u7B97",
    "popover.customMinutes": "\u81EA\u5B9A\u4E49 (\u5206\u949F)",
    "popover.maxTurns": "\u6700\u5927\u8F6E\u6B21",
    "popover.selfAudit": "\u5B8C\u7ED3\u524D\u5F3A\u5236\u81EA\u68C0\u590D\u6838",
    "popover.selfAuditHint": "\u9996\u6B21\u8C03\u7528\u5B8C\u7ED3\u5DE5\u5177\u65F6\u89E6\u53D1\u4E00\u6B21\u6279\u5224\u5F0F\u590D\u6838\uFF0C\u9632\u6B62\u8FC7\u65E9\u4EA4\u5377",
    "popover.armBtn": "\u6FC0\u6D3B\u6301\u7EED\u6A21\u5F0F",
    "popover.startNowBtn": "\u7ACB\u5373\u542F\u52A8",
    "popover.disarmBtn": "\u53D6\u6D88\u6301\u7EED\u6A21\u5F0F",
    "popover.stopBtn": "\u505C\u6B62\u6301\u7EED\u6A21\u5F0F",
    "popover.pauseBtn": "\u6682\u505C",
    "popover.resumeBtn": "\u7EE7\u7EED\u8FD0\u884C",
    "popover.extend30": "+30m",
    "popover.extend60": "+1h",
    "popover.costNotice": "\u63D0\u793A\uFF1A\u6301\u7EED\u6A21\u5F0F\u4F1A\u8FDE\u7EED\u591A\u8F6E\u6D88\u8017 Token\uFF0C\u5EFA\u8BAE\u660E\u786E\u76EE\u6807\u5E76\u5408\u7406\u8BBE\u5B9A\u9884\u7B97\u3002",
    "status.inactive": "\u672A\u5F00\u542F",
    "status.armed": "\u5DF2\u5F85\u547D \xB7 \u53D1\u9001\u9996\u6761\u6D88\u606F\u5373\u542F\u52A8",
    "status.running": "\u6301\u7EED\u653B\u575A\u4E2D",
    "status.paused_user": "\u5DF2\u6682\u505C",
    "status.paused_need_input": "\u7B49\u5F85\u4F60\u7684\u56DE\u590D",
    "status.recovering": "\u6545\u969C\u6062\u590D\u4E2D",
    "status.completed": "\u5DF2\u9A8C\u6536\u5B8C\u6210",
    "status.stopped_budget": "\u9884\u7B97\u5DF2\u8017\u5C3D",
    "status.stopped_circuit_breaker": "\u5B89\u5168\u7194\u65AD\u5DF2\u89E6\u53D1",
    "status.stopped_user": "\u5DF2\u624B\u52A8\u505C\u6B62",
    "phase.planning": "\u89C4\u5212\u9636\u6BB5",
    "phase.working": "\u6267\u884C\u653B\u575A",
    "phase.auditing": "\u81EA\u68C0\u590D\u6838",
    "phase.wrapping_up": "\u6536\u5C3E\u51B2\u523A",
    "dock.turn": "\u8F6E\u6B21",
    "dock.remaining": "\u5269\u4F59",
    "dock.elapsed": "\u5DF2\u7528",
    "dock.details": "\u8BE6\u60C5",
    "dock.collapse": "\u6536\u8D77",
    "dock.dismiss": "\u5173\u95ED",
    "dock.goalLabel": "\u6301\u7EED\u76EE\u6807",
    "dock.noGoalYet": "\u53D1\u9001\u4E0B\u4E00\u6761\u6D88\u606F\u5373\u53EF\u9501\u5B9A\u6301\u7EED\u76EE\u6807\u5E76\u5F00\u59CB\u81EA\u4E3B\u5FAA\u73AF",
    "dock.checkpointsTitle": "\u8FDB\u5EA6\u91CC\u7A0B\u7891",
    "dock.noCheckpoints": "\u5C1A\u672A\u8BB0\u5F55\u91CC\u7A0B\u7891",
    "dock.steeringTitle": "\u52A8\u6001\u8F6C\u5411\u8BB0\u5F55",
    "dock.verifiedTitle": "\u9A8C\u6536\u8BC1\u636E\u6E05\u5355",
    "dock.caveatsTitle": "\u9057\u7559\u6CE8\u610F\u4E8B\u9879",
    "dock.needInputTitle": "Agent \u9700\u8981\u4F60\u7684\u51B3\u7B56\u4EE5\u7EE7\u7EED\u63A8\u8FDB",
    "dock.recoveringMsg": "\u9047\u5230\u77AC\u65F6\u5F02\u5E38\uFF08{reason}\uFF09\uFF0C\u5C06\u5728 {delay} \u540E\u91CD\u8BD5\uFF08\u7B2C {attempt}/{max} \u6B21\uFF09",
    "dock.restartedNotice": "\u68C0\u6D4B\u5230 DSH \u5BBF\u4E3B\u91CD\u542F\uFF0C\u4E3A\u9632\u6B62\u610F\u5916\u6263\u8D39\u5DF2\u81EA\u52A8\u5B89\u5168\u6682\u505C\uFF0C\u70B9\u51FB\u201C\u7EE7\u7EED\u8FD0\u884C\u201D\u6062\u590D\u3002",
    "settings.title": "\u6301\u7EED\u6A21\u5F0F",
    "settings.subtitle": "\u914D\u7F6E GPT-6.3a \u98CE\u683C\u6301\u7EED\u8FD0\u884C\u5F15\u64CE\u7684\u9ED8\u8BA4\u9884\u7B97\u3001\u81EA\u68C0\u95E8\u7981\u4E0E\u5B89\u5168\u7194\u65AD\u7B56\u7565",
    "settings.defaultDuration": "\u9ED8\u8BA4\u65F6\u95F4\u9884\u7B97\uFF08\u5206\u949F\uFF09",
    "settings.maxDuration": "\u6700\u5927\u5141\u8BB8\u65F6\u957F\uFF08\u5206\u949F\uFF0C\u6700\u9AD8 1440\uFF09",
    "settings.maxTurns": "\u9ED8\u8BA4\u6700\u5927\u8F6E\u6B21",
    "settings.wrapUpLeadMinutes": "\u6536\u5C3E\u9884\u8B66\u63D0\u524D\u91CF\uFF08\u5206\u949F\uFF09",
    "settings.cooldownMs": "\u8F6E\u6B21\u95F4\u51B7\u5374\u5EF6\u8FDF\uFF08\u6BEB\u79D2\uFF09",
    "settings.maxConsecutiveErrors": "\u8FDE\u7EED\u9519\u8BEF\u7194\u65AD\u9608\u503C",
    "settings.maxStagnantTurns": "\u8FDE\u7EED\u505C\u6EDE\u7A7A\u8F6C\u7194\u65AD\u8F6E\u6B21",
    "settings.requireSelfAudit": "\u9ED8\u8BA4\u5F00\u542F\u201C\u5B8C\u7ED3\u524D\u5F3A\u5236\u81EA\u68C0\u590D\u6838\u201D",
    "settings.resumeOnStartup": "DSH \u91CD\u542F\u540E\u81EA\u52A8\u6062\u590D\u8FD0\u884C\u4E2D\u4F1A\u8BDD\uFF08\u8C28\u614E\u5F00\u542F\uFF09",
    "settings.notifications": "\u5B8C\u6210 / \u9700\u4EBA\u5DE5\u786E\u8BA4 / \u7194\u65AD\u65F6\u53D1\u9001\u6D4F\u89C8\u5668\u901A\u77E5",
    "settings.save": "\u4FDD\u5B58\u8BBE\u7F6E",
    "settings.saved": "\u5DF2\u4FDD\u5B58",
    "settings.reset": "\u6062\u590D\u9ED8\u8BA4",
    "settings.activeSessions": "\u5F53\u524D\u6D3B\u8DC3\u6301\u7EED\u4F1A\u8BDD",
    "settings.noActiveSessions": "\u5F53\u524D\u6CA1\u6709\u8FD0\u884C\u4E2D\u7684\u6301\u7EED\u6A21\u5F0F\u4F1A\u8BDD",
    "notify.completedTitle": "\u6301\u7EED\u6A21\u5F0F\u5DF2\u5B8C\u6210\u9A8C\u6536",
    "notify.needInputTitle": "\u6301\u7EED\u6A21\u5F0F\u9700\u8981\u4F60\u7684\u786E\u8BA4",
    "notify.stoppedTitle": "\u6301\u7EED\u6A21\u5F0F\u5DF2\u505C\u6B62"
  },
  en: {
    "brand.name": "Persistent Mode",
    "brand.short": "Persistent",
    "pill.enableTitle": "Enable Persistent Mode (GPT-6.3a style autonomous loop)",
    "pill.activeTitle": "Persistent Mode active \u2014 click to inspect or adjust budget",
    "pill.armed": "Armed",
    "popover.title": "Persistent Mode",
    "popover.subtitle": "Set a time budget for autonomous multi-turn planning, verification, and self-correction.",
    "popover.duration": "Time Budget",
    "popover.customMinutes": "Custom (min)",
    "popover.maxTurns": "Max Turns",
    "popover.selfAudit": "Require Self-Audit before finish",
    "popover.selfAuditHint": "Challenges the first finish call with an adversarial review pass",
    "popover.armBtn": "Enable Persistent Mode",
    "popover.startNowBtn": "Start Now",
    "popover.disarmBtn": "Turn Off",
    "popover.stopBtn": "Stop Persistent Mode",
    "popover.pauseBtn": "Pause",
    "popover.resumeBtn": "Resume",
    "popover.extend30": "+30m",
    "popover.extend60": "+1h",
    "popover.costNotice": "Note: Persistent mode executes autonomously across turns and increases token usage.",
    "status.inactive": "Off",
    "status.armed": "Armed \xB7 Send prompt to begin",
    "status.running": "Persistent",
    "status.paused_user": "Paused",
    "status.paused_need_input": "Needs Input",
    "status.recovering": "Recovering",
    "status.completed": "Completed",
    "status.stopped_budget": "Budget Reached",
    "status.stopped_circuit_breaker": "Circuit Breaker",
    "status.stopped_user": "Stopped",
    "phase.planning": "Planning",
    "phase.working": "Working",
    "phase.auditing": "Self-Auditing",
    "phase.wrapping_up": "Wrapping Up",
    "dock.turn": "Turn",
    "dock.remaining": "Left",
    "dock.elapsed": "Elapsed",
    "dock.details": "Details",
    "dock.collapse": "Hide",
    "dock.dismiss": "Dismiss",
    "dock.goalLabel": "Persistent Goal",
    "dock.noGoalYet": "Send your next message to lock in the goal and start the autonomous loop.",
    "dock.checkpointsTitle": "Checkpoints",
    "dock.noCheckpoints": "No checkpoints recorded yet",
    "dock.steeringTitle": "Steering History",
    "dock.verifiedTitle": "Verified Criteria",
    "dock.caveatsTitle": "Remaining Caveats",
    "dock.needInputTitle": "Agent needs your input to continue",
    "dock.recoveringMsg": "Transient issue ({reason}) \u2014 retrying in {delay} (attempt {attempt}/{max})",
    "dock.restartedNotice": "Host restarted while this run was active. Safely paused to prevent surprise spend \u2014 click Resume to continue.",
    "settings.title": "Persistent Mode",
    "settings.subtitle": "Configure default time budgets, self-audit gates, and safety circuit breakers for autonomous loops.",
    "settings.defaultDuration": "Default Time Budget (minutes)",
    "settings.maxDuration": "Max Allowed Duration (minutes, up to 1440)",
    "settings.maxTurns": "Default Max Turns",
    "settings.wrapUpLeadMinutes": "Wrap-Up Lead Time (minutes)",
    "settings.cooldownMs": "Turn Cooldown (ms)",
    "settings.maxConsecutiveErrors": "Max Consecutive Errors",
    "settings.maxStagnantTurns": "Max Stagnant Turns",
    "settings.requireSelfAudit": "Require Self-Audit before persistent_finish",
    "settings.resumeOnStartup": "Auto-resume active sessions after host restart (use with caution)",
    "settings.notifications": "Desktop notifications on completion, input requests, or stops",
    "settings.save": "Save Settings",
    "settings.saved": "Saved",
    "settings.reset": "Reset Defaults",
    "settings.activeSessions": "Active Persistent Sessions",
    "settings.noActiveSessions": "No active persistent sessions",
    "notify.completedTitle": "Persistent Mode Completed",
    "notify.needInputTitle": "Persistent Mode Needs Your Input",
    "notify.stoppedTitle": "Persistent Mode Stopped"
  }
};
function detectBrowserLocale(explicitLocale) {
  const candidate = (explicitLocale ?? (typeof navigator !== "undefined" ? navigator.language : "") ?? "en").toLowerCase();
  return candidate.startsWith("zh") ? "zh" : "en";
}
function translate(locale, key, params) {
  const template = MESSAGES[locale][key] ?? MESSAGES.en[key] ?? key;
  if (!params) return template;
  return template.replace(
    /\{(\w+)\}/g,
    (_, name) => params[name] !== void 0 ? String(params[name]) : `{${name}}`
  );
}

// src/client/components/PersistentSettingsSection.tsx
var import_react2 = require("react");

// src/shared/duration.ts
var DURATION_PRESETS_MINUTES = [30, 60, 120, 360, 720, 1440];
function formatDurationMs(ms, options = {}) {
  const showSeconds = options.showSeconds ?? true;
  const sep = options.compact ? "" : " ";
  const safeMs = Math.max(0, Math.floor(ms));
  const totalSeconds = Math.floor(safeMs / 1e3);
  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds % 3600 / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return minutes > 0 ? `${hours}h${sep}${minutes}m` : `${hours}h`;
  }
  if (showSeconds && seconds > 0) {
    return `${minutes}m${sep}${seconds}s`;
  }
  return `${minutes}m`;
}
function formatPresetMinutes(minutes) {
  if (minutes >= 60 && minutes % 60 === 0) {
    return `${minutes / 60}h`;
  }
  return `${minutes}m`;
}

// src/client/store.ts
var import_react = require("react");

// src/shared/types.ts
var DEFAULT_PERSISTENT_CONFIG = {
  defaultDurationMinutes: 60,
  maxDurationMinutes: 1440,
  maxTurns: 40,
  wrapUpLeadMinutes: 10,
  wrapUpLeadRatio: 0.15,
  requireSelfAudit: true,
  cooldownMs: 3e3,
  maxConsecutiveErrors: 5,
  maxStagnantTurns: 3,
  baseRetryDelayMs: 5e3,
  maxRetryDelayMs: 12e4,
  resumeOnStartup: false,
  enableBrowserNotifications: true
};
function isActivePersistentStatus(status) {
  return status === "armed" || status === "running" || status === "paused_user" || status === "paused_need_input" || status === "recovering";
}
function isTerminalPersistentStatus(status) {
  return status === "completed" || status === "stopped_budget" || status === "stopped_circuit_breaker" || status === "stopped_user";
}

// src/client/store.ts
function makeInactive(sessionId, config) {
  return {
    sessionId,
    goal: "",
    status: "inactive",
    phase: "planning",
    budgetMs: config.defaultDurationMinutes * 6e4,
    totalPausedMs: 0,
    turnCount: 0,
    maxTurns: config.maxTurns,
    requireSelfAudit: config.requireSelfAudit,
    auditRequested: false,
    checkpoints: [],
    steeringHistory: [],
    consecutiveErrors: 0,
    stagnationCount: 0,
    updatedAt: 0
  };
}
var PersistentClientStore = class {
  baseUrl;
  fetchFn;
  enableSse;
  getLocale;
  config = { ...DEFAULT_PERSISTENT_CONFIG };
  sessions = /* @__PURE__ */ new Map();
  fetchedSessions = /* @__PURE__ */ new Set();
  activeSessionsCache = [];
  configLoaded = false;
  serverOffsetMs = 0;
  listeners = /* @__PURE__ */ new Set();
  eventSource = null;
  reconnectTimer = null;
  reconnectAttempt = 0;
  disposed = false;
  // Shared 1-second clock tick for smooth countdown rendering
  tickNow = Date.now();
  tickTimer = null;
  tickListeners = /* @__PURE__ */ new Set();
  constructor(options = {}) {
    this.baseUrl = (options.baseUrl ?? "/api/plugins/persistent-mode").replace(/\/$/, "");
    this.fetchFn = options.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
    this.enableSse = options.enableSse ?? typeof EventSource !== "undefined";
    this.getLocale = options.getLocale ?? (() => detectBrowserLocale());
    if (this.enableSse) {
      this.connectSse();
    }
  }
  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  subscribeTick = (listener) => {
    this.tickListeners.add(listener);
    this.ensureTickTimer();
    return () => {
      this.tickListeners.delete(listener);
      if (this.tickListeners.size === 0 && this.tickTimer !== null) {
        clearInterval(this.tickTimer);
        this.tickTimer = null;
      }
    };
  };
  getAdjustedNow = () => this.tickNow + this.serverOffsetMs;
  getConfigSnapshot = () => this.config;
  getActiveSessionsSnapshot = () => this.activeSessionsCache;
  getSessionSnapshot = (sessionId) => {
    const existing = this.sessions.get(sessionId);
    if (existing) return existing;
    const fallback = makeInactive(sessionId, this.config);
    this.sessions.set(sessionId, fallback);
    return fallback;
  };
  ensureSessionLoaded(sessionId) {
    if (!sessionId || this.fetchedSessions.has(sessionId) || this.disposed) return;
    this.fetchedSessions.add(sessionId);
    void this.fetchSession(sessionId);
  }
  ensureConfigLoaded() {
    if (this.configLoaded || this.disposed) return;
    this.configLoaded = true;
    void this.fetchConfig();
  }
  async fetchConfig() {
    try {
      const res = await this.fetchFn(`${this.baseUrl}/config`, { credentials: "same-origin" });
      if (!res.ok) return this.config;
      const data = await res.json();
      if (typeof data.serverTime === "number") {
        this.serverOffsetMs = data.serverTime - Date.now();
      }
      if (data.config) {
        this.config = data.config;
        this.emit();
      }
    } catch {
    }
    return this.config;
  }
  async fetchSession(sessionId) {
    try {
      const res = await this.fetchFn(
        `${this.baseUrl}/sessions/${encodeURIComponent(sessionId)}`,
        { credentials: "same-origin" }
      );
      if (!res.ok) return this.getSessionSnapshot(sessionId);
      const data = await res.json();
      if (typeof data.serverTime === "number") {
        this.serverOffsetMs = data.serverTime - Date.now();
      }
      if (data.state) {
        this.applySessionState(data.state, false);
      }
    } catch {
    }
    return this.getSessionSnapshot(sessionId);
  }
  async fetchActiveSessions() {
    try {
      const res = await this.fetchFn(`${this.baseUrl}/sessions?active=true`, {
        credentials: "same-origin"
      });
      if (!res.ok) return this.activeSessionsCache;
      const data = await res.json();
      if (typeof data.serverTime === "number") {
        this.serverOffsetMs = data.serverTime - Date.now();
      }
      if (Array.isArray(data.sessions)) {
        for (const s of data.sessions) {
          this.sessions.set(s.sessionId, s);
        }
        this.rebuildActiveCache();
        this.emit();
      }
    } catch {
    }
    return this.activeSessionsCache;
  }
  async arm(sessionId, input = {}) {
    return this.postSessionAction(sessionId, "arm", input);
  }
  async start(sessionId, input = {}) {
    return this.postSessionAction(sessionId, "start", input);
  }
  async pause(sessionId, abortTurn = false) {
    return this.postSessionAction(sessionId, "pause", { abortTurn });
  }
  async resume(sessionId, wake = true) {
    return this.postSessionAction(sessionId, "resume", { wake });
  }
  async extend(sessionId, input) {
    return this.postSessionAction(sessionId, "extend", input);
  }
  async steer(sessionId, instruction) {
    return this.postSessionAction(sessionId, "steer", { instruction, dispatch: true });
  }
  async stop(sessionId, abortTurn = false) {
    return this.postSessionAction(sessionId, "stop", { abortTurn });
  }
  async dismiss(sessionId) {
    return this.postSessionAction(sessionId, "dismiss", {});
  }
  async saveConfig(patch) {
    const res = await this.fetchFn(`${this.baseUrl}/config`, {
      method: "PUT",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? `Failed to update config (${res.status})`);
    }
    const data = await res.json();
    if (typeof data.serverTime === "number") {
      this.serverOffsetMs = data.serverTime - Date.now();
    }
    this.config = data.config;
    this.emit();
    return this.config;
  }
  /** Direct state injection helper useful for tests. */
  hydrateForTest(state, config) {
    if (config) this.config = config;
    this.fetchedSessions.add(state.sessionId);
    this.applySessionState(state, false);
  }
  dispose() {
    this.disposed = true;
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.tickTimer !== null) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    this.listeners.clear();
    this.tickListeners.clear();
  }
  async postSessionAction(sessionId, action, body) {
    const res = await this.fetchFn(
      `${this.baseUrl}/sessions/${encodeURIComponent(sessionId)}/${action}`,
      {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }
    );
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? `Persistent action "${action}" failed (${res.status})`);
    }
    const data = await res.json();
    if (typeof data.serverTime === "number") {
      this.serverOffsetMs = data.serverTime - Date.now();
    }
    this.applySessionState(data.state, false);
    return data.state;
  }
  applySessionState(next, allowNotify) {
    const prev = this.sessions.get(next.sessionId);
    this.sessions.set(next.sessionId, next);
    this.rebuildActiveCache();
    this.emit();
    if (allowNotify && prev && prev.status !== next.status) {
      this.maybeNotifyTransition(prev.status, next);
    }
  }
  maybeNotifyTransition(prevStatus, next) {
    if (!this.config.enableBrowserNotifications) return;
    if (prevStatus !== "running" && prevStatus !== "recovering") return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const locale = this.getLocale();
    if (next.status === "completed") {
      new Notification(translate(locale, "notify.completedTitle"), {
        body: next.finalReport?.summary ?? next.goal
      });
    } else if (next.status === "paused_need_input") {
      new Notification(translate(locale, "notify.needInputTitle"), {
        body: next.pendingInput?.question ?? next.goal
      });
    } else if (next.status === "stopped_budget" || next.status === "stopped_circuit_breaker") {
      new Notification(translate(locale, "notify.stoppedTitle"), {
        body: next.stopReason ?? next.goal
      });
    }
  }
  rebuildActiveCache() {
    this.activeSessionsCache = [...this.sessions.values()].filter((s) => isActivePersistentStatus(s.status)).sort((a, b) => b.updatedAt - a.updatedAt);
  }
  connectSse() {
    if (this.disposed || typeof EventSource === "undefined") return;
    try {
      const es = new EventSource(`${this.baseUrl}/events`, { withCredentials: true });
      this.eventSource = es;
      es.onopen = () => {
        this.reconnectAttempt = 0;
      };
      es.onmessage = (event) => {
        if (this.disposed) return;
        try {
          const parsed = JSON.parse(event.data);
          if (typeof parsed.serverTime === "number") {
            this.serverOffsetMs = parsed.serverTime - Date.now();
          }
          if (parsed.type === "config") {
            this.config = parsed.config;
            this.configLoaded = true;
            this.emit();
          } else if (parsed.type === "state") {
            this.fetchedSessions.add(parsed.sessionId);
            this.applySessionState(parsed.state, true);
          }
        } catch {
        }
      };
      es.onerror = () => {
        es.close();
        if (this.eventSource === es) {
          this.eventSource = null;
        }
        if (this.disposed) return;
        const delay = Math.min(3e4, 1500 * Math.pow(2, this.reconnectAttempt));
        this.reconnectAttempt += 1;
        this.reconnectTimer = setTimeout(() => {
          this.reconnectTimer = null;
          this.connectSse();
        }, delay);
      };
    } catch {
    }
  }
  ensureTickTimer() {
    if (this.tickTimer !== null || this.disposed) return;
    this.tickNow = Date.now();
    this.tickTimer = setInterval(() => {
      this.tickNow = Date.now();
      for (const listener of this.tickListeners) {
        listener();
      }
    }, 1e3);
  }
  emit() {
    for (const listener of this.listeners) {
      listener();
    }
  }
};
function usePersistentSession(store, sessionId) {
  (0, import_react.useEffect)(() => {
    store.ensureConfigLoaded();
    store.ensureSessionLoaded(sessionId);
  }, [store, sessionId]);
  return (0, import_react.useSyncExternalStore)(
    store.subscribe,
    () => store.getSessionSnapshot(sessionId),
    () => store.getSessionSnapshot(sessionId)
  );
}
function usePersistentConfig(store) {
  (0, import_react.useEffect)(() => {
    store.ensureConfigLoaded();
  }, [store]);
  return (0, import_react.useSyncExternalStore)(
    store.subscribe,
    store.getConfigSnapshot,
    store.getConfigSnapshot
  );
}
function useActivePersistentSessions(store) {
  (0, import_react.useEffect)(() => {
    void store.fetchActiveSessions();
  }, [store]);
  return (0, import_react.useSyncExternalStore)(
    store.subscribe,
    store.getActiveSessionsSnapshot,
    store.getActiveSessionsSnapshot
  );
}
function useLiveNow(store, active) {
  const subscribe = active ? store.subscribeTick : noopSubscribe;
  return (0, import_react.useSyncExternalStore)(subscribe, store.getAdjustedNow, store.getAdjustedNow);
}
function noopSubscribe() {
  return () => {
  };
}

// src/client/components/PersistentSettingsSection.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function PersistentSettingsSection({ store, locale }) {
  const remoteConfig = usePersistentConfig(store);
  const activeSessions = useActivePersistentSessions(store);
  const [draft, setDraft] = (0, import_react2.useState)(remoteConfig);
  const [saving, setSaving] = (0, import_react2.useState)(false);
  const [savedNotice, setSavedNotice] = (0, import_react2.useState)(false);
  const [error, setError] = (0, import_react2.useState)(null);
  (0, import_react2.useEffect)(() => {
    setDraft(remoteConfig);
  }, [remoteConfig]);
  const t = (key, params) => translate(locale, key, params);
  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      await store.saveConfig(draft);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };
  const handleReset = async () => {
    setSaving(true);
    setError(null);
    try {
      await store.saveConfig({ reset: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "dsh-pm-settings", "data-persistent-settings": true, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { style: { margin: "0 0 4px", fontSize: 18 }, children: [
        "\u221E ",
        t("settings.title")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { margin: 0, opacity: 0.72, fontSize: 13 }, children: t("settings.subtitle") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-pm-settings-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-pm-settings-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-pm-label", children: t("settings.defaultDuration") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 1,
              max: 1440,
              value: draft.defaultDurationMinutes,
              onChange: (e) => setDraft((d) => ({ ...d, defaultDurationMinutes: Number(e.target.value) || 60 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-pm-label", children: t("settings.maxDuration") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 1,
              max: 1440,
              value: draft.maxDurationMinutes,
              onChange: (e) => setDraft((d) => ({ ...d, maxDurationMinutes: Number(e.target.value) || 1440 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-pm-label", children: t("settings.maxTurns") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 1,
              max: 500,
              value: draft.maxTurns,
              onChange: (e) => setDraft((d) => ({ ...d, maxTurns: Number(e.target.value) || 40 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-pm-label", children: t("settings.wrapUpLeadMinutes") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 1,
              max: 180,
              value: draft.wrapUpLeadMinutes,
              onChange: (e) => setDraft((d) => ({ ...d, wrapUpLeadMinutes: Number(e.target.value) || 10 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-pm-label", children: t("settings.cooldownMs") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 250,
              max: 6e4,
              step: 250,
              value: draft.cooldownMs,
              onChange: (e) => setDraft((d) => ({ ...d, cooldownMs: Number(e.target.value) || 3e3 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-pm-label", children: t("settings.maxConsecutiveErrors") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 1,
              max: 20,
              value: draft.maxConsecutiveErrors,
              onChange: (e) => setDraft((d) => ({ ...d, maxConsecutiveErrors: Number(e.target.value) || 5 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-pm-label", children: t("settings.maxStagnantTurns") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 2,
              max: 20,
              value: draft.maxStagnantTurns,
              onChange: (e) => setDraft((d) => ({ ...d, maxStagnantTurns: Number(e.target.value) || 3 }))
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-pm-checkbox-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            type: "checkbox",
            checked: draft.requireSelfAudit,
            onChange: (e) => setDraft((d) => ({ ...d, requireSelfAudit: e.target.checked }))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("settings.requireSelfAudit") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-pm-checkbox-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            type: "checkbox",
            checked: draft.resumeOnStartup,
            onChange: (e) => setDraft((d) => ({ ...d, resumeOnStartup: e.target.checked }))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("settings.resumeOnStartup") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-pm-checkbox-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            type: "checkbox",
            checked: draft.enableBrowserNotifications,
            onChange: (e) => {
              const checked = e.target.checked;
              setDraft((d) => ({ ...d, enableBrowserNotifications: checked }));
              if (checked && typeof Notification !== "undefined" && Notification.permission === "default") {
                void Notification.requestPermission();
              }
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("settings.notifications") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-pm-btn-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--primary",
            style: { flex: "0 0 auto" },
            disabled: saving,
            onClick: () => void handleSave(),
            children: savedNotice ? t("settings.saved") : t("settings.save")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn",
            disabled: saving,
            onClick: () => void handleReset(),
            children: t("settings.reset")
          }
        )
      ] }),
      error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-pm-error", role: "alert", children: error })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-pm-settings-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
        t("settings.activeSessions"),
        " (",
        activeSessions.length,
        ")"
      ] }),
      activeSessions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { opacity: 0.7 }, children: t("settings.noActiveSessions") }) : activeSessions.map((session) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-pm-session-item", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 600 }, children: session.goal || session.sessionId }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12, opacity: 0.75 }, className: "dsh-pm-mono", children: [
            t(`status.${session.status}`),
            " \xB7 ",
            t("dock.turn"),
            " ",
            session.turnCount,
            "/",
            session.maxTurns,
            " \xB7 ",
            formatDurationMs(session.budgetMs, { showSeconds: false })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger",
            onClick: () => void store.stop(session.sessionId, true),
            children: t("popover.stopBtn")
          }
        )
      ] }, session.sessionId))
    ] })
  ] });
}

// src/client/components/PersistentStatusDock.tsx
var import_react3 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
function PersistentStatusDock({
  sessionId,
  store,
  locale,
  onSelectOption
}) {
  const state = usePersistentSession(store, sessionId);
  const isTicking = state.status === "running" || state.status === "recovering";
  const now = useLiveNow(store, isTicking);
  const [expanded, setExpanded] = (0, import_react3.useState)(false);
  const [busy, setBusy] = (0, import_react3.useState)(false);
  const [error, setError] = (0, import_react3.useState)(null);
  if (state.status === "inactive") return null;
  const t = (key, params) => translate(locale, key, params);
  const effectiveNow = state.pausedAt ?? now;
  const remainingMs = state.deadlineAt !== void 0 ? Math.max(0, state.deadlineAt - effectiveNow) : state.budgetMs;
  const elapsedMs = state.startedAt !== void 0 ? Math.max(0, effectiveNow - state.startedAt - state.totalPausedMs) : 0;
  const progressPct = state.budgetMs > 0 ? Math.min(100, Math.max(0, Math.round((state.budgetMs - remainingMs) / state.budgetMs * 100))) : 0;
  const isTerminal = isTerminalPersistentStatus(state.status);
  const isWarn = state.status === "paused_need_input" || state.status === "recovering" || state.status === "stopped_budget" || state.status === "running" && state.phase === "wrapping_up";
  const isDone = state.status === "completed";
  const isError = state.status === "stopped_circuit_breaker";
  const dockClass = [
    "dsh-pm-dock",
    isError ? "dsh-pm-dock--error" : isDone ? "dsh-pm-dock--done" : isWarn ? "dsh-pm-dock--warn" : ""
  ].filter(Boolean).join(" ");
  const badgeClass = [
    "dsh-pm-badge",
    isError ? "dsh-pm-badge--error" : isDone ? "dsh-pm-badge--done" : isWarn ? "dsh-pm-badge--warn" : ""
  ].filter(Boolean).join(" ");
  const latestCheckpoint = state.checkpoints.at(-1);
  const runAction = async (fn) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };
  const handleOptionClick = (option) => {
    if (onSelectOption) {
      onSelectOption(option);
    } else {
      void runAction(() => store.steer(sessionId, option));
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: dockClass, "data-persistent-dock": true, "data-status": state.status, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dsh-pm-dock-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: badgeClass, children: [
        isTicking && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dsh-pm-dot dsh-pm-dot--pulse", "aria-hidden": true }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { "aria-hidden": true, children: "\u221E" }),
        t(`status.${state.status}`)
      ] }),
      state.status !== "armed" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dsh-pm-phase-chip", children: t(`phase.${state.phase}`) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dsh-pm-dock-meta dsh-pm-mono", children: [
        state.status !== "armed" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            t("dock.remaining"),
            ": ",
            formatDurationMs(remainingMs)
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\xB7" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            t("dock.turn"),
            " ",
            state.turnCount,
            "/",
            state.maxTurns
          ] })
        ] }),
        state.status === "armed" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          formatDurationMs(state.budgetMs, { showSeconds: false }),
          " \xB7 ",
          state.maxTurns,
          " turns"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dsh-pm-dock-summary", title: latestCheckpoint?.summary ?? state.goal, children: latestCheckpoint ? latestCheckpoint.summary : state.finalReport?.summary ?? state.stopReason ?? (state.goal || t("dock.noGoalYet")) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dsh-pm-dock-actions", children: [
        state.status === "armed" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger",
            disabled: busy,
            onClick: () => void runAction(() => store.dismiss(sessionId)),
            children: t("popover.disarmBtn")
          }
        ),
        (state.status === "running" || state.status === "recovering") && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm",
              disabled: busy,
              onClick: () => void runAction(() => store.pause(sessionId, false)),
              children: t("popover.pauseBtn")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm",
              disabled: busy,
              onClick: () => void runAction(() => store.extend(sessionId, { addMinutes: 30 })),
              children: t("popover.extend30")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger",
              disabled: busy,
              onClick: () => void runAction(() => store.stop(sessionId, true)),
              children: t("popover.stopBtn")
            }
          )
        ] }),
        (state.status === "paused_user" || state.status === "paused_need_input") && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--primary",
              disabled: busy,
              onClick: () => void runAction(() => store.resume(sessionId, true)),
              children: t("popover.resumeBtn")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm",
              disabled: busy,
              onClick: () => void runAction(() => store.extend(sessionId, { addMinutes: 30 })),
              children: t("popover.extend30")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger",
              disabled: busy,
              onClick: () => void runAction(() => store.stop(sessionId, false)),
              children: t("popover.stopBtn")
            }
          )
        ] }),
        state.status === "stopped_budget" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm",
            disabled: busy,
            onClick: () => void runAction(async () => {
              await store.extend(sessionId, { addMinutes: 30, addTurns: 10 });
              await store.resume(sessionId, true);
            }),
            children: [
              t("popover.extend30"),
              " & ",
              t("popover.resumeBtn")
            ]
          }
        ),
        state.status === "stopped_circuit_breaker" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm",
            disabled: busy,
            onClick: () => void runAction(() => store.resume(sessionId, true)),
            children: t("popover.resumeBtn")
          }
        ),
        state.status !== "armed" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm",
            onClick: () => setExpanded((v) => !v),
            children: expanded ? t("dock.collapse") : t("dock.details")
          }
        ),
        isTerminal && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm",
            disabled: busy,
            onClick: () => void runAction(() => store.dismiss(sessionId)),
            children: t("dock.dismiss")
          }
        )
      ] })
    ] }),
    state.status !== "armed" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dsh-pm-progress", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dsh-pm-progress-fill", style: { width: `${progressPct}%` } }) }),
    state.restartedOnHostBoot && state.status === "paused_user" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dsh-pm-callout", role: "status", children: t("dock.restartedNotice") }),
    state.status === "recovering" && state.recovery && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dsh-pm-callout", role: "status", children: t("dock.recoveringMsg", {
      reason: state.recovery.reason,
      delay: formatDurationMs(Math.max(0, state.recovery.nextRetryAt - now)),
      attempt: state.recovery.attempt,
      max: state.recovery.maxAttempts
    }) }),
    state.status === "paused_need_input" && state.pendingInput && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dsh-pm-callout", role: "alert", "data-persistent-need-input": true, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dsh-pm-callout-title", children: t("dock.needInputTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: state.pendingInput.question }),
      state.pendingInput.context && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { opacity: 0.8, marginTop: 4 }, children: state.pendingInput.context }),
      state.pendingInput.options && state.pendingInput.options.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dsh-pm-options", children: state.pendingInput.options.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "dsh-pm-option-chip",
          onClick: () => handleOptionClick(opt),
          children: opt
        },
        opt
      )) })
    ] }),
    error && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dsh-pm-error", role: "alert", children: error }),
    expanded && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dsh-pm-drawer", "data-persistent-drawer": true, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
          t("dock.goalLabel"),
          ":"
        ] }),
        " ",
        state.goal || t("dock.noGoalYet"),
        state.startedAt !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dsh-pm-mono", style: { marginLeft: 8, opacity: 0.75 }, children: [
          "(",
          t("dock.elapsed"),
          ": ",
          formatDurationMs(elapsedMs),
          ")"
        ] })
      ] }),
      state.steeringHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
          t("dock.steeringTitle"),
          " (",
          state.steeringHistory.length,
          "):"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: "dsh-pm-drawer-list", children: state.steeringHistory.map((item) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: item.text }, item.id)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
          t("dock.checkpointsTitle"),
          " (",
          state.checkpoints.length,
          "):"
        ] }),
        state.checkpoints.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { marginLeft: 6, opacity: 0.7 }, children: t("dock.noCheckpoints") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: "dsh-pm-drawer-list", children: state.checkpoints.map((cp) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
            "[Turn ",
            cp.turn,
            " \xB7 ",
            cp.verificationStatus,
            "]"
          ] }),
          " ",
          cp.summary
        ] }, cp.id)) })
      ] }),
      state.finalReport && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
          t("dock.verifiedTitle"),
          " (",
          state.finalReport.verifiedCriteria.length,
          "):"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: "dsh-pm-drawer-list", children: state.finalReport.verifiedCriteria.map((vc, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
            vc.criterion,
            ":"
          ] }),
          " ",
          vc.evidence
        ] }, idx)) }),
        state.finalReport.remainingCaveats.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { marginTop: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
            t("dock.caveatsTitle"),
            ":"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: "dsh-pm-drawer-list", children: state.finalReport.remainingCaveats.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: c }, idx)) })
        ] })
      ] })
    ] })
  ] });
}

// src/client/components/PersistentTogglePill.tsx
var import_react4 = require("react");
var import_react_dom = require("react-dom");
var import_jsx_runtime3 = require("react/jsx-runtime");
function PersistentTogglePill({
  sessionId,
  store,
  locale
}) {
  const state = usePersistentSession(store, sessionId);
  const config = usePersistentConfig(store);
  const isRunning = state.status === "running" || state.status === "recovering";
  const now = useLiveNow(store, isRunning);
  const [open, setOpen] = (0, import_react4.useState)(false);
  const [durationMinutes, setDurationMinutes] = (0, import_react4.useState)(config.defaultDurationMinutes);
  const [maxTurns, setMaxTurns] = (0, import_react4.useState)(config.maxTurns);
  const [requireSelfAudit, setRequireSelfAudit] = (0, import_react4.useState)(config.requireSelfAudit);
  const [busy, setBusy] = (0, import_react4.useState)(false);
  const [error, setError] = (0, import_react4.useState)(null);
  const [coords, setCoords] = (0, import_react4.useState)({ top: 0, left: 0 });
  const triggerRef = (0, import_react4.useRef)(null);
  const popoverRef = (0, import_react4.useRef)(null);
  const t = (key, params) => translate(locale, key, params);
  (0, import_react4.useEffect)(() => {
    if (!open) return;
    if (state.status === "inactive") {
      setDurationMinutes(config.defaultDurationMinutes);
      setMaxTurns(config.maxTurns);
      setRequireSelfAudit(config.requireSelfAudit);
    } else {
      setDurationMinutes(Math.max(1, Math.round(state.budgetMs / 6e4)));
      setMaxTurns(state.maxTurns);
      setRequireSelfAudit(state.requireSelfAudit);
    }
    setError(null);
  }, [open, state.status, state.budgetMs, state.maxTurns, state.requireSelfAudit, config]);
  (0, import_react4.useLayoutEffect)(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popWidth = 320;
    const popHeight = 320;
    const left = Math.max(12, Math.min(window.innerWidth - popWidth - 12, rect.right - popWidth));
    const preferredTop = rect.top - popHeight - 8;
    const top = preferredTop >= 12 ? preferredTop : Math.min(window.innerHeight - popHeight - 12, rect.bottom + 8);
    setCoords({ top: Math.max(12, top), left });
  }, [open]);
  (0, import_react4.useEffect)(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e) => {
      const target = e.target;
      if (!target) return;
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);
  const active = isActivePersistentStatus(state.status);
  const effectiveNow = state.pausedAt ?? now;
  const remainingMs = state.deadlineAt !== void 0 ? Math.max(0, state.deadlineAt - effectiveNow) : state.budgetMs;
  const pillClass = [
    "dsh-pm-pill",
    state.status === "paused_need_input" || state.phase === "wrapping_up" ? "dsh-pm-pill--warn" : state.status === "stopped_circuit_breaker" ? "dsh-pm-pill--error" : active ? "dsh-pm-pill--active" : ""
  ].filter(Boolean).join(" ");
  const pillLabel = (() => {
    if (state.status === "armed") {
      return `${t("pill.armed")} \xB7 ${formatPresetMinutes(Math.round(state.budgetMs / 6e4))}`;
    }
    if (state.status === "running" || state.status === "recovering") {
      return formatDurationMs(remainingMs, { showSeconds: remainingMs < 12e4 });
    }
    if (state.status === "paused_user" || state.status === "paused_need_input") {
      return t(`status.${state.status}`);
    }
    return "";
  })();
  const runAction = async (fn, closeAfter = false) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      if (closeAfter) setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };
  const popoverNode = open && typeof document !== "undefined" ? (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "div",
      {
        ref: popoverRef,
        className: "dsh-pm-popover",
        style: { top: coords.top, left: coords.left },
        role: "dialog",
        "aria-label": t("popover.title"),
        "data-persistent-popover": true,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-pm-popover-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "dsh-pm-popover-title", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-infinity", "aria-hidden": true, children: "\u221E" }),
              t("popover.title")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-pm-btn dsh-pm-btn--sm",
                onClick: () => setOpen(false),
                "aria-label": t("dock.dismiss"),
                children: "\u2715"
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dsh-pm-popover-sub", children: t("popover.subtitle") }),
          !active ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-label", children: t("popover.duration") }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-pm-presets", children: DURATION_PRESETS_MINUTES.filter((m) => m <= config.maxDurationMinutes).map((minutes) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: `dsh-pm-preset-btn${durationMinutes === minutes ? " dsh-pm-preset-btn--selected" : ""}`,
                onClick: () => setDurationMinutes(minutes),
                children: formatPresetMinutes(minutes)
              },
              minutes
            )) }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-pm-grid-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-label", children: t("popover.customMinutes") }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "input",
                  {
                    className: "dsh-pm-input",
                    type: "number",
                    min: 1,
                    max: config.maxDurationMinutes,
                    value: durationMinutes,
                    onChange: (e) => setDurationMinutes(Math.max(1, Number(e.target.value) || 1))
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-label", children: t("popover.maxTurns") }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "input",
                  {
                    className: "dsh-pm-input",
                    type: "number",
                    min: 1,
                    max: 500,
                    value: maxTurns,
                    onChange: (e) => setMaxTurns(Math.max(1, Number(e.target.value) || 1))
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "dsh-pm-checkbox-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked: requireSelfAudit,
                  onChange: (e) => setRequireSelfAudit(e.target.checked)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
                t("popover.selfAudit"),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-checkbox-hint", children: t("popover.selfAuditHint") })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-pm-btn-row", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                type: "button",
                className: "dsh-pm-btn dsh-pm-btn--primary",
                disabled: busy,
                onClick: () => void runAction(
                  () => store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit }),
                  true
                ),
                children: [
                  "\u221E ",
                  t("popover.armBtn")
                ]
              }
            ) })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_jsx_runtime3.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-pm-btn-row", style: { marginBottom: 10 }, children: state.status === "armed" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--danger",
              style: { flex: 1 },
              disabled: busy,
              onClick: () => void runAction(() => store.dismiss(sessionId), true),
              children: t("popover.disarmBtn")
            }
          ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
            state.status === "running" || state.status === "recovering" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-pm-btn",
                disabled: busy,
                onClick: () => void runAction(() => store.pause(sessionId, false)),
                children: t("popover.pauseBtn")
              }
            ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-pm-btn dsh-pm-btn--primary",
                disabled: busy,
                onClick: () => void runAction(() => store.resume(sessionId, true), true),
                children: t("popover.resumeBtn")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-pm-btn",
                disabled: busy,
                onClick: () => void runAction(() => store.extend(sessionId, { addMinutes: 30 })),
                children: t("popover.extend30")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-pm-btn",
                disabled: busy,
                onClick: () => void runAction(() => store.extend(sessionId, { addMinutes: 60 })),
                children: t("popover.extend60")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-pm-btn dsh-pm-btn--danger",
                disabled: busy,
                onClick: () => void runAction(() => store.stop(sessionId, true), true),
                children: t("popover.stopBtn")
              }
            )
          ] }) }) }),
          error && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dsh-pm-error", role: "alert", children: error }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dsh-pm-cost-note", children: t("popover.costNotice") })
        ]
      }
    ),
    document.body
  ) : null;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "button",
      {
        ref: triggerRef,
        type: "button",
        className: pillClass,
        "aria-pressed": active,
        "aria-expanded": open,
        title: active ? t("pill.activeTitle") : t("pill.enableTitle"),
        "data-persistent-toggle": true,
        onClick: () => setOpen((v) => !v),
        children: [
          isRunning && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-dot dsh-pm-dot--pulse", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-infinity", "aria-hidden": true, children: "\u221E" }),
          pillLabel && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-mono", children: pillLabel })
        ]
      }
    ),
    popoverNode
  ] });
}

// src/client/styles.ts
var STYLE_ELEMENT_ID = "dsh-persistent-mode-styles";
var PERSISTENT_MODE_CSS = `
.dsh-pm-pill {
  --pm-accent: #8b5cf6;
  --pm-accent-strong: #7c3aed;
  --pm-accent-bg: rgba(139, 92, 246, 0.14);
  --pm-accent-border: rgba(139, 92, 246, 0.42);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 9px;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  white-space: nowrap;
}

.dsh-pm-pill:hover {
  background: var(--dsw-alias-card-fill-hover, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-pm-pill--active {
  background: var(--pm-accent-bg);
  border-color: var(--pm-accent-border);
  color: var(--pm-accent);
  box-shadow: 0 0 0 1px rgba(139, 92, 246, 0.12);
}

.dsh-pm-pill--active:hover {
  background: rgba(139, 92, 246, 0.22);
  color: var(--pm-accent-strong);
}

.dsh-pm-pill--warn {
  background: rgba(245, 158, 11, 0.14);
  border-color: rgba(245, 158, 11, 0.45);
  color: #d97706;
}

.dsh-pm-pill--error {
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.4);
  color: #dc2626;
}

.dsh-pm-infinity {
  font-size: 16px;
  line-height: 1;
  font-weight: 700;
}

.dsh-pm-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: currentColor;
  flex: none;
}

.dsh-pm-dot--pulse {
  animation: dsh-pm-pulse 1.6s ease-in-out infinite;
}

@keyframes dsh-pm-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.8); }
}

.dsh-pm-mono {
  font-variant-numeric: tabular-nums;
}

/* Portal Popover */
.dsh-pm-popover {
  position: fixed;
  z-index: 9999;
  width: 320px;
  max-width: calc(100vw - 24px);
  border-radius: var(--dsw-radius-lg, 12px);
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.25));
  background: var(--dsw-alias-card-fill, #ffffff);
  color: var(--dsw-alias-label-primary, #111827);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22), 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 14px;
  box-sizing: border-box;
  font-family: inherit;
}

.dsh-pm-popover-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.dsh-pm-popover-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 600;
}

.dsh-pm-popover-sub {
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #6b7280);
  margin: 0 0 12px;
  line-height: 1.45;
}

.dsh-pm-label {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary, #6b7280);
  margin-bottom: 6px;
}

.dsh-pm-presets {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 5px;
  margin-bottom: 10px;
}

.dsh-pm-preset-btn {
  height: 28px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.25));
  background: transparent;
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.12s ease;
}

.dsh-pm-preset-btn:hover {
  border-color: #8b5cf6;
  color: #8b5cf6;
}

.dsh-pm-preset-btn--selected {
  background: rgba(139, 92, 246, 0.16);
  border-color: #8b5cf6;
  color: #8b5cf6;
  font-weight: 600;
}

.dsh-pm-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 10px;
}

.dsh-pm-input {
  width: 100%;
  box-sizing: border-box;
  height: 30px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));
  background: var(--dsw-alias-bg-input, transparent);
  color: inherit;
  font-size: 12.5px;
  font-family: inherit;
}

.dsh-pm-checkbox-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12px;
  margin-bottom: 10px;
  cursor: pointer;
}

.dsh-pm-checkbox-hint {
  display: block;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
  margin-top: 2px;
}

.dsh-pm-btn-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.dsh-pm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));
  background: var(--dsw-alias-button-floating-fill, transparent);
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.12s ease, background-color 0.12s ease;
}

.dsh-pm-btn:disabled {
  opacity: 0.55;
  cursor: default;
}

.dsh-pm-btn--primary {
  flex: 1;
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  border-color: transparent;
  color: #ffffff;
}

.dsh-pm-btn--primary:hover:not(:disabled) {
  opacity: 0.92;
}

.dsh-pm-btn--danger {
  border-color: rgba(239, 68, 68, 0.4);
  color: #ef4444;
}

.dsh-pm-btn--sm {
  height: 24px;
  padding: 0 8px;
  font-size: 11.5px;
  border-radius: 6px;
}

.dsh-pm-cost-note {
  margin: 10px 0 0;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
  line-height: 1.4;
}

.dsh-pm-error {
  margin: 6px 0 0;
  font-size: 11.5px;
  color: #ef4444;
}

/* Status Dock (above composer) */
.dsh-pm-dock {
  box-sizing: border-box;
  width: 100%;
  border-radius: var(--dsw-radius-lg, 10px);
  border: 1px solid rgba(139, 92, 246, 0.34);
  background: var(--dsw-alias-card-fill, rgba(139, 92, 246, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
  padding: 8px 11px;
  margin-bottom: 6px;
  font-size: 12.5px;
}

.dsh-pm-dock--warn {
  border-color: rgba(245, 158, 11, 0.55);
  background: rgba(245, 158, 11, 0.08);
}

.dsh-pm-dock--done {
  border-color: rgba(16, 185, 129, 0.45);
  background: rgba(16, 185, 129, 0.07);
}

.dsh-pm-dock--error {
  border-color: rgba(239, 68, 68, 0.45);
  background: rgba(239, 68, 68, 0.07);
}

.dsh-pm-dock-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dsh-pm-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: rgba(139, 92, 246, 0.16);
  color: #8b5cf6;
  white-space: nowrap;
}

.dsh-pm-badge--warn {
  background: rgba(245, 158, 11, 0.18);
  color: #d97706;
}

.dsh-pm-badge--done {
  background: rgba(16, 185, 129, 0.18);
  color: #059669;
}

.dsh-pm-badge--error {
  background: rgba(239, 68, 68, 0.16);
  color: #dc2626;
}

.dsh-pm-phase-chip {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 5px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.25));
  color: var(--dsw-alias-label-secondary, #6b7280);
  white-space: nowrap;
}

.dsh-pm-dock-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #6b7280);
  white-space: nowrap;
}

.dsh-pm-dock-summary {
  flex: 1;
  min-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 12px;
}

.dsh-pm-dock-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.dsh-pm-progress {
  width: 100%;
  height: 3px;
  border-radius: 999px;
  background: rgba(139, 92, 246, 0.14);
  overflow: hidden;
  margin-top: 7px;
}

.dsh-pm-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #8b5cf6, #a855f7);
  transition: width 0.5s ease;
}

.dsh-pm-callout {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.35);
}

.dsh-pm-callout-title {
  font-weight: 600;
  font-size: 12px;
  color: #b45309;
  margin-bottom: 4px;
}

.dsh-pm-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.dsh-pm-option-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(217, 119, 6, 0.45);
  background: var(--dsw-alias-card-fill, #ffffff);
  color: inherit;
  font-size: 12px;
  cursor: pointer;
}

.dsh-pm-option-chip:hover {
  background: rgba(245, 158, 11, 0.18);
}

.dsh-pm-drawer {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.18));
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
}

.dsh-pm-drawer-list {
  margin: 4px 0 0;
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Settings Page */
.dsh-pm-settings {
  max-width: 680px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-size: 13px;
}

.dsh-pm-settings-card {
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22));
  border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-alias-card-fill, transparent);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dsh-pm-settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}

.dsh-pm-session-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.18));
}
`;
var styleMountCount = 0;
function mountPersistentStyles() {
  if (typeof document === "undefined") return () => {
  };
  styleMountCount += 1;
  if (!document.getElementById(STYLE_ELEMENT_ID)) {
    const el = document.createElement("style");
    el.id = STYLE_ELEMENT_ID;
    el.textContent = PERSISTENT_MODE_CSS;
    document.head.appendChild(el);
  }
  return () => {
    styleMountCount = Math.max(0, styleMountCount - 1);
    if (styleMountCount === 0) {
      document.getElementById(STYLE_ELEMENT_ID)?.remove();
    }
  };
}

// src/client/index.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var inject = ["slots"];
function ToggleSlotAdapter({ sessionId, store, getLocale }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
    PersistentTogglePill,
    {
      sessionId,
      store,
      locale: getLocale()
    }
  );
}
function DockSlotAdapter({ sessionId, store, getLocale, inputActions }) {
  const onSelectOption = typeof inputActions?.setDraft === "function" ? (optionText) => {
    inputActions.setDraft(optionText);
  } : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
    PersistentStatusDock,
    {
      sessionId,
      store,
      locale: getLocale(),
      onSelectOption
    }
  );
}
function SettingsSlotAdapter({ store, getLocale }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
    PersistentSettingsSection,
    {
      store,
      locale: getLocale()
    }
  );
}
function SettingsIconAdapter({ size }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
    "span",
    {
      "aria-hidden": true,
      style: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        fontSize: Math.max(14, size),
        fontWeight: 700,
        lineHeight: 1
      },
      children: "\u221E"
    }
  );
}
function resolveClientLocale(ctx) {
  try {
    const localeService = ctx.get?.("locale");
    const active = typeof localeService?.getLocale === "function" ? localeService.getLocale() : localeService?.current;
    return detectBrowserLocale(active);
  } catch {
    return detectBrowserLocale();
  }
}
function apply(ctx) {
  const getLocale = () => resolveClientLocale(ctx);
  const store = new PersistentClientStore({ getLocale });
  const disposeStyles = mountPersistentStyles();
  ctx.effect(() => () => {
    store.dispose();
    disposeStyles();
  }, "persistent-mode-client: store and styles");
  ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
    name: "conversation.input.right",
    id: "persistent-mode",
    order: 20,
    inject: (sessionId) => ({
      sessionId,
      store,
      getLocale
    })
  }, ToggleSlotAdapter));
  ctx.slots.inject("conversation.input.dock", () => ctx.slots.register({
    name: "conversation.input.dock",
    id: "persistent-mode",
    order: 20,
    inject: (sessionId) => ({
      sessionId,
      store,
      getLocale
    })
  }, DockSlotAdapter));
  ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: "persistent-mode",
    order: 85,
    label: () => translate(getLocale(), "settings.title"),
    inject: () => ({
      store,
      getLocale
    })
  }, SettingsSlotAdapter));
  ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
    name: "settings.section.icon",
    id: "persistent-mode"
  }, SettingsIconAdapter));
}
return module.exports;},meta:function(){return {};}});
//# sourceMappingURL=index.js.map