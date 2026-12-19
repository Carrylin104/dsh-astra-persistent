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
  AstraCosmicSlider: () => AstraCosmicSlider,
  PersistentClientStore: () => PersistentClientStore,
  PersistentSettingsSection: () => PersistentSettingsSection,
  PersistentStatusDock: () => PersistentStatusDock,
  PersistentTogglePill: () => PersistentTogglePill,
  apply: () => apply,
  createSessionModelBridge: () => createSessionModelBridge,
  formatEffortLabel: () => formatEffortLabel,
  inferMainstreamEfforts: () => inferMainstreamEfforts,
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
    "astra.persistent": "Persistent",
    "astra.quotaWarning": "\u4F7F\u7528\u989D\u5EA6\u6D88\u8017\u66F4\u5FEB",
    "astra.holdToEnable": "\u7EE7\u7EED\u6309\u4F4F\u5373\u53EF\u542F\u7528",
    "astra.dragToDisable": "\u5411\u5DE6\u62D6\u51FA \u221E \u5373\u53EF\u5173\u95ED\u6301\u7EED\u6A21\u5F0F",
    "astra.budgetSubtitle": "\u6301\u7EED\u9884\u7B97 {budget} \xB7 \u6700\u591A {turns} \u8F6E",
    "astra.selectModel": "\u5207\u6362\u6A21\u578B",
    "astra.noModels": "\u6682\u65E0\u53EF\u5207\u6362\u6A21\u578B",
    "astra.tuneTooltip": "\u8C03\u6574\u6301\u7EED\u6A21\u5F0F\u9884\u7B97\u3001\u8F6E\u6B21\u4E0E\u81EA\u68C0\u8BBE\u7F6E",
    "astra.resetTooltip": "\u6062\u590D\u9ED8\u8BA4\u9884\u7B97",
    "astra.extendTooltip": "\u5EF6\u957F 30 \u5206\u949F\u9884\u7B97",
    "astra.orbAriaEnable": "\u62D6\u52A8\u81F3\u6B64\u6309\u4F4F\u6216\u70B9\u51FB\u4EE5\u542F\u7528\u6301\u7EED\u6A21\u5F0F",
    "astra.orbAriaDisable": "\u6301\u7EED\u6A21\u5F0F\u5DF2\u542F\u7528\uFF0C\u5411\u5DE6\u62D6\u52A8\u6216\u70B9\u51FB\u4EE5\u5173\u95ED",
    "effort.off": "\u5173\u95ED",
    "effort.minimal": "\u6781\u4F4E",
    "effort.low": "\u8F7B\u5EA6",
    "effort.medium": "\u4E2D",
    "effort.high": "\u9AD8",
    "effort.xhigh": "\u6781\u9AD8",
    "effort.max": "\u6700\u9AD8",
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
    "astra.persistent": "Persistent",
    "astra.quotaWarning": "Uses quota faster",
    "astra.holdToEnable": "Keep holding to enable",
    "astra.dragToDisable": "Drag left out of \u221E to turn off",
    "astra.budgetSubtitle": "Budget {budget} \xB7 up to {turns} turns",
    "astra.selectModel": "Switch Model",
    "astra.noModels": "No selectable models",
    "astra.tuneTooltip": "Configure time budget, max turns & self-audit",
    "astra.resetTooltip": "Reset default budget",
    "astra.extendTooltip": "Extend budget by +30m",
    "astra.orbAriaEnable": "Drag and hold or click to enable Persistent Mode",
    "astra.orbAriaDisable": "Persistent Mode active \u2014 drag left or click to disable",
    "effort.off": "Off",
    "effort.minimal": "Minimal",
    "effort.low": "Low",
    "effort.medium": "Medium",
    "effort.high": "High",
    "effort.xhigh": "Extra High",
    "effort.max": "Max",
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
var import_react5 = require("react");
var import_react_dom = require("react-dom");

// src/client/components/AstraCosmicSlider.tsx
var import_react4 = require("react");
var import_jsx_runtime3 = require("react/jsx-runtime");
var TOTAL_WIDTH = 280;
var TRACK_WIDTH = 224;
var ROW_HEIGHT = 44;
var STOP_MIN_X = 22;
var STOP_MAX_X = 202;
var ORB_CENTER_X = 258;
var ORB_RADIUS = 19.5;
var THUMB_RADIUS = 18.5;
var ENGAGE_ZONE_X = 208;
var HOLD_THRESHOLD_X = 232;
var HOLD_DURATION_MS = 550;
function createStarfield(count) {
  const tints = [
    "255, 255, 255",
    "236, 224, 255",
    "210, 228, 255",
    "246, 214, 255"
  ];
  const stars = [];
  let seed = 1513922071;
  const next = () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967295;
  };
  for (let i = 0; i < count; i++) {
    stars.push({
      x: next() * TRACK_WIDTH,
      y: 4 + next() * (ROW_HEIGHT - 8),
      r: 0.75 + next() * 1.45,
      speed: 5 + next() * 14,
      phase: next() * Math.PI * 2,
      twinkleSpeed: 1.5 + next() * 3.2,
      tint: tints[i % tints.length]
    });
  }
  return stars;
}
function stopXAt(index, count) {
  if (count <= 1) return STOP_MAX_X;
  const clamped = Math.max(0, Math.min(count - 1, index));
  return STOP_MIN_X + clamped / (count - 1) * (STOP_MAX_X - STOP_MIN_X);
}
function nearestStopIndex(x, count) {
  if (count <= 1) return 0;
  const ratio = Math.max(0, Math.min(1, (x - STOP_MIN_X) / (STOP_MAX_X - STOP_MIN_X)));
  return Math.round(ratio * (count - 1));
}
function AstraCosmicSlider({
  stops,
  selectedIndex,
  persistentActive,
  disabled = false,
  orbAriaEnable,
  orbAriaDisable,
  onSelectStop,
  onEngagePersistent,
  onDisengagePersistent,
  onVisualChange
}) {
  const reactId = (0, import_react4.useId)();
  const gooFilterId = (0, import_react4.useMemo)(
    () => `dsh-pm-goo-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [reactId]
  );
  const safeIndex = Math.max(0, Math.min(Math.max(0, stops.length - 1), selectedIndex));
  const restingX = persistentActive ? ORB_CENTER_X : stopXAt(safeIndex, stops.length);
  const [dragX, setDragX] = (0, import_react4.useState)(null);
  const [holdProgress, setHoldProgress] = (0, import_react4.useState)(0);
  const [justLatched, setJustLatched] = (0, import_react4.useState)(false);
  const rootRef = (0, import_react4.useRef)(null);
  const canvasRef = (0, import_react4.useRef)(null);
  const starsRef = (0, import_react4.useRef)(null);
  const dragMetaRef = (0, import_react4.useRef)(null);
  const holdStartRef = (0, import_react4.useRef)(null);
  const holdRafRef = (0, import_react4.useRef)(null);
  const cancelHoldTimer = (0, import_react4.useCallback)(() => {
    holdStartRef.current = null;
    if (holdRafRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    setHoldProgress(0);
  }, []);
  (0, import_react4.useEffect)(() => () => cancelHoldTimer(), [cancelHoldTimer]);
  (0, import_react4.useEffect)(() => {
    if (!justLatched) return;
    const t = setTimeout(() => setJustLatched(false), 450);
    return () => clearTimeout(t);
  }, [justLatched]);
  const currentX = dragX !== null ? dragX : restingX;
  const isDragging = dragX !== null;
  const phase = (() => {
    if (persistentActive) {
      if (isDragging && currentX < HOLD_THRESHOLD_X) {
        return currentX >= ENGAGE_ZONE_X ? "detaching" : "normal";
      }
      return "persistent";
    }
    if (isDragging) {
      if (currentX >= HOLD_THRESHOLD_X) return "holding";
      if (currentX >= ENGAGE_ZONE_X) return "approaching";
    }
    return "normal";
  })();
  const previewIndex = (0, import_react4.useMemo)(() => {
    if (!isDragging) return safeIndex;
    return nearestStopIndex(Math.min(currentX, STOP_MAX_X), stops.length);
  }, [isDragging, currentX, safeIndex, stops.length]);
  (0, import_react4.useEffect)(() => {
    onVisualChange?.({ phase, previewIndex, holdProgress });
  }, [phase, previewIndex, holdProgress, onVisualChange]);
  const cosmicStrength = (() => {
    if (phase === "persistent") return 1;
    if (currentX <= STOP_MAX_X - 4) return 0;
    return Math.max(0, Math.min(1, (currentX - (STOP_MAX_X - 4)) / (HOLD_THRESHOLD_X - (STOP_MAX_X - 4))));
  })();
  (0, import_react4.useEffect)(() => {
    if (phase !== "holding" || persistentActive || disabled) {
      if (holdStartRef.current !== null) cancelHoldTimer();
      return;
    }
    if (holdStartRef.current !== null) return;
    const startedAt = typeof performance !== "undefined" ? performance.now() : Date.now();
    holdStartRef.current = startedAt;
    const tick = () => {
      if (holdStartRef.current === null) return;
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      const ratio = Math.min(1, (now - holdStartRef.current) / HOLD_DURATION_MS);
      setHoldProgress(ratio);
      if (ratio >= 1) {
        holdStartRef.current = null;
        holdRafRef.current = null;
        if (dragMetaRef.current) {
          dragMetaRef.current.latchedDuringDrag = true;
        }
        setDragX(null);
        setJustLatched(true);
        onEngagePersistent();
        return;
      }
      if (typeof requestAnimationFrame === "function") {
        holdRafRef.current = requestAnimationFrame(tick);
      }
    };
    if (typeof requestAnimationFrame === "function") {
      holdRafRef.current = requestAnimationFrame(tick);
    }
  }, [phase, persistentActive, disabled, cancelHoldTimer, onEngagePersistent]);
  (0, import_react4.useEffect)(() => {
    const canvas = canvasRef.current;
    if (!canvas || cosmicStrength <= 0.01) return;
    if (typeof window === "undefined" || typeof requestAnimationFrame !== "function") return;
    let ctx2d = null;
    try {
      ctx2d = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx2d) return;
    if (!starsRef.current) {
      starsRef.current = createStarfield(56);
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(TRACK_WIDTH * dpr);
    canvas.height = Math.round(ROW_HEIGHT * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    let rafId = 0;
    let lastTime = performance.now();
    const draw = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1e3);
      lastTime = now;
      const stars = starsRef.current;
      const speedBoost = phase === "holding" ? 2.1 : phase === "approaching" ? 1.55 : 1;
      ctx2d.clearRect(0, 0, TRACK_WIDTH, ROW_HEIGHT);
      for (const s of stars) {
        s.x += s.speed * speedBoost * dt;
        if (s.x > TRACK_WIDTH + 4) {
          s.x = -4;
        }
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * 1e-3 * s.twinkleSpeed + s.phase));
        const alpha = twinkle * cosmicStrength * (phase === "persistent" ? 0.92 : 0.98);
        ctx2d.beginPath();
        ctx2d.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx2d.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(3)})`;
        ctx2d.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [cosmicStrength > 0.01, phase]);
  const clientXToLocalX = (clientX) => {
    const el = rootRef.current;
    if (!el) return restingX;
    const rect = el.getBoundingClientRect();
    const scale = rect.width > 0 ? TOTAL_WIDTH / rect.width : 1;
    const raw = (clientX - rect.left) * scale;
    return Math.max(STOP_MIN_X, Math.min(ORB_CENTER_X, raw));
  };
  const handlePointerDown = (e) => {
    if (disabled || e.button !== 0) return;
    const localX = clientXToLocalX(e.clientX);
    const startedOnOrb = localX >= TRACK_WIDTH;
    dragMetaRef.current = {
      pointerId: e.pointerId,
      startX: localX,
      startClientX: e.clientX,
      startTime: Date.now(),
      startedPersistent: persistentActive,
      startedOnOrb,
      latchedDuringDrag: false
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
    }
    if (startedOnOrb && !persistentActive) {
      return;
    }
    setDragX(localX);
  };
  const handlePointerMove = (e) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId || meta.latchedDuringDrag) return;
    const localX = clientXToLocalX(e.clientX);
    if (meta.startedOnOrb && !meta.startedPersistent && Math.abs(e.clientX - meta.startClientX) < 5) {
      return;
    }
    setDragX(localX);
  };
  const finishDrag = (e) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    dragMetaRef.current = null;
    cancelHoldTimer();
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
    }
    if (meta.latchedDuringDrag) {
      setDragX(null);
      return;
    }
    const endX = clientXToLocalX(e.clientX);
    const movedPx = Math.abs(e.clientX - meta.startClientX);
    const elapsed = Date.now() - meta.startTime;
    const isTap = movedPx < 6 && elapsed < 350;
    setDragX(null);
    if (isTap && meta.startedOnOrb) {
      if (meta.startedPersistent) {
        onDisengagePersistent(safeIndex);
      } else {
        setJustLatched(true);
        onEngagePersistent();
      }
      return;
    }
    if (meta.startedPersistent) {
      if (endX < HOLD_THRESHOLD_X) {
        const targetIdx = nearestStopIndex(Math.min(endX, STOP_MAX_X), stops.length);
        onDisengagePersistent(targetIdx);
      }
      return;
    }
    if (endX >= ENGAGE_ZONE_X) {
      onSelectStop(Math.max(0, stops.length - 1));
      return;
    }
    const nextIdx = nearestStopIndex(endX, stops.length);
    onSelectStop(nextIdx);
  };
  const handleSliderKeyDown = (e) => {
    if (disabled) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      if (persistentActive) return;
      if (safeIndex < stops.length - 1) {
        onSelectStop(safeIndex + 1);
      } else {
        setJustLatched(true);
        onEngagePersistent();
      }
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      if (persistentActive) {
        onDisengagePersistent(Math.max(0, stops.length - 1));
      } else if (safeIndex > 0) {
        onSelectStop(safeIndex - 1);
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      if (persistentActive) onDisengagePersistent(0);
      else onSelectStop(0);
    } else if (e.key === "End") {
      e.preventDefault();
      if (!persistentActive) {
        setJustLatched(true);
        onEngagePersistent();
      }
    }
  };
  const handleOrbButtonClick = () => {
    if (disabled) return;
    if (persistentActive) {
      onDisengagePersistent(safeIndex);
    } else {
      setJustLatched(true);
      onEngagePersistent();
    }
  };
  const blueFillWidth = Math.max(ROW_HEIGHT, Math.min(TRACK_WIDTH, currentX + THUMB_RADIUS + 3));
  const isOrbViolet = phase === "holding" || phase === "persistent";
  const ringCircumference = 2 * Math.PI * 19.5;
  const ringOffset = ringCircumference * (1 - holdProgress);
  const bridgeProximity = Math.max(0, Math.min(1, 1 - Math.abs(currentX - 230) / 34));
  const thumbRadius = phase === "persistent" && !isDragging ? ORB_RADIUS - 1 : THUMB_RADIUS;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "div",
    {
      ref: rootRef,
      className: `dsh-astra-slider-row${disabled ? " dsh-astra-slider-row--disabled" : ""}${justLatched ? " dsh-astra-slider-row--latched" : ""}`,
      "data-persistent-slider": true,
      "data-phase": phase,
      role: "slider",
      tabIndex: 0,
      "aria-label": "Reasoning & Persistent Mode Slider",
      "aria-valuemin": 0,
      "aria-valuemax": stops.length,
      "aria-valuenow": persistentActive ? stops.length : safeIndex,
      "aria-valuetext": persistentActive ? "Persistent" : stops[safeIndex]?.label ?? "",
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
      onKeyDown: handleSliderKeyDown,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-track", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "div",
            {
              className: `dsh-astra-blue-fill${!isDragging ? " dsh-astra-smooth" : ""}`,
              style: {
                width: `${blueFillWidth / TRACK_WIDTH * 100}%`,
                opacity: Math.max(0, 1 - cosmicStrength * 1.15)
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "div",
            {
              className: `dsh-astra-cosmic-fill${phase === "persistent" ? " dsh-astra-cosmic-fill--latched" : ""}`,
              style: { opacity: cosmicStrength }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "canvas",
            {
              ref: canvasRef,
              className: "dsh-astra-stars",
              width: TRACK_WIDTH,
              height: ROW_HEIGHT,
              style: { opacity: cosmicStrength },
              "aria-hidden": true
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-astra-dots", style: { opacity: Math.max(0, 1 - cosmicStrength * 1.4) }, children: stops.map((stop, idx) => {
            const cx = stopXAt(idx, stops.length);
            const filled = cx <= currentX + 2;
            return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "span",
              {
                className: `dsh-astra-dot${filled ? " dsh-astra-dot--filled" : ""}`,
                style: { left: `${cx / TRACK_WIDTH * 100}%` },
                title: stop.label,
                "data-stop-id": stop.id
              },
              stop.id
            );
          }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          "svg",
          {
            className: "dsh-astra-goo-svg",
            viewBox: `0 0 ${TOTAL_WIDTH} ${ROW_HEIGHT}`,
            "aria-hidden": true,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("filter", { id: gooFilterId, x: "-20%", y: "-50%", width: "140%", height: "200%", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("feGaussianBlur", { in: "SourceGraphic", stdDeviation: "6.2", result: "blur" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "feColorMatrix",
                  {
                    in: "blur",
                    mode: "matrix",
                    values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9",
                    result: "goo"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("feComposite", { in: "SourceGraphic", in2: "goo", operator: "atop" })
              ] }) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("g", { filter: `url(#${gooFilterId})`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: ORB_CENTER_X, cy: ROW_HEIGHT / 2, r: ORB_RADIUS, fill: "#ffffff" }),
                bridgeProximity > 0.05 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "ellipse",
                  {
                    cx: (currentX + ORB_CENTER_X) / 2,
                    cy: ROW_HEIGHT / 2,
                    rx: 11 * bridgeProximity,
                    ry: 9.5 * bridgeProximity,
                    fill: "#ffffff"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "circle",
                  {
                    className: !isDragging ? "dsh-astra-thumb-smooth" : void 0,
                    cx: currentX,
                    cy: ROW_HEIGHT / 2,
                    r: thumbRadius,
                    fill: "#ffffff"
                  }
                )
              ] })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          "button",
          {
            type: "button",
            className: `dsh-astra-orb-hit${isOrbViolet ? " dsh-astra-orb-hit--violet" : ""}`,
            "data-persistent-orb": true,
            "aria-pressed": persistentActive,
            "aria-label": persistentActive ? orbAriaDisable : orbAriaEnable,
            title: persistentActive ? orbAriaDisable : orbAriaEnable,
            onClick: (e) => {
              if (e.detail === 0) handleOrbButtonClick();
            },
            children: [
              holdProgress > 0.01 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { className: "dsh-astra-hold-ring", viewBox: "0 0 44 44", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "circle",
                {
                  cx: "22",
                  cy: "22",
                  r: "19.5",
                  fill: "none",
                  stroke: "#8b5cf6",
                  strokeWidth: "2.5",
                  strokeLinecap: "round",
                  strokeDasharray: ringCircumference,
                  strokeDashoffset: ringOffset,
                  transform: "rotate(-90 22 22)"
                }
              ) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { className: "dsh-astra-orb-icon", viewBox: "0 0 24 24", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "path",
                {
                  d: "M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z",
                  stroke: "currentColor",
                  strokeWidth: "2.15",
                  strokeLinecap: "round",
                  strokeLinejoin: "round"
                }
              ) })
            ]
          }
        )
      ]
    }
  );
}

// src/client/components/PersistentTogglePill.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var FALLBACK_MODEL_SNAPSHOT = {
  available: false,
  loading: false,
  current: null,
  activeChoice: null,
  choices: []
};
function PersistentTogglePill({
  sessionId,
  store,
  locale,
  modelBridge
}) {
  const state = usePersistentSession(store, sessionId);
  const config = usePersistentConfig(store);
  const isRunning = state.status === "running" || state.status === "recovering";
  const now = useLiveNow(store, isRunning);
  const modelSnap = (0, import_react5.useSyncExternalStore)(
    (0, import_react5.useCallback)(
      (listener) => modelBridge ? modelBridge.subscribe(listener) : () => {
      },
      [modelBridge]
    ),
    () => modelBridge ? modelBridge.getSnapshot() : FALLBACK_MODEL_SNAPSHOT,
    () => modelBridge ? modelBridge.getSnapshot() : FALLBACK_MODEL_SNAPSHOT
  );
  const [open, setOpen] = (0, import_react5.useState)(false);
  const [drawerMode, setDrawerMode] = (0, import_react5.useState)("none");
  const [durationMinutes, setDurationMinutes] = (0, import_react5.useState)(config.defaultDurationMinutes);
  const [maxTurns, setMaxTurns] = (0, import_react5.useState)(config.maxTurns);
  const [requireSelfAudit, setRequireSelfAudit] = (0, import_react5.useState)(config.requireSelfAudit);
  const [busy, setBusy] = (0, import_react5.useState)(false);
  const [error, setError] = (0, import_react5.useState)(null);
  const [coords, setCoords] = (0, import_react5.useState)({ bottom: 64, left: 16 });
  const [sliderVisual, setSliderVisual] = (0, import_react5.useState)({
    phase: "normal",
    previewIndex: 1,
    holdProgress: 0
  });
  const triggerRef = (0, import_react5.useRef)(null);
  const popoverRef = (0, import_react5.useRef)(null);
  const t = (0, import_react5.useCallback)(
    (key, params) => translate(locale, key, params),
    [locale]
  );
  (0, import_react5.useEffect)(() => {
    if (!open) {
      setDrawerMode("none");
      return;
    }
    modelBridge?.load();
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
  }, [open, modelBridge, state.status, state.budgetMs, state.maxTurns, state.requireSelfAudit, config]);
  (0, import_react5.useLayoutEffect)(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popWidth = 312;
    const left = Math.max(12, Math.min(window.innerWidth - popWidth - 12, rect.right - popWidth));
    const bottom = Math.max(12, window.innerHeight - rect.top + 10);
    setCoords({ bottom, left });
  }, [open, drawerMode]);
  (0, import_react5.useEffect)(() => {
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
  const activeChoice = modelSnap.activeChoice;
  const hasModelEfforts = Boolean(modelSnap.available && activeChoice && activeChoice.efforts.length >= 2);
  const budgetPresets = (0, import_react5.useMemo)(
    () => DURATION_PRESETS_MINUTES.filter((m) => m <= config.maxDurationMinutes),
    [config.maxDurationMinutes]
  );
  const sliderStops = (0, import_react5.useMemo)(() => {
    if (hasModelEfforts && activeChoice) {
      return activeChoice.efforts.map((e) => ({ id: e.id, label: e.label }));
    }
    return budgetPresets.map((m) => ({ id: String(m), label: formatPresetMinutes(m) }));
  }, [hasModelEfforts, activeChoice, budgetPresets]);
  const selectedStopIndex = (0, import_react5.useMemo)(() => {
    if (hasModelEfforts && activeChoice) {
      const currentEffort = modelSnap.current?.reasoningEffort ?? activeChoice.defaultEffort;
      if (currentEffort) {
        const idx = activeChoice.efforts.findIndex((e) => e.id === currentEffort);
        if (idx >= 0) return idx;
      }
      return Math.min(1, Math.max(0, activeChoice.efforts.length - 1));
    }
    let bestIdx = 0;
    let bestDiff = Infinity;
    budgetPresets.forEach((m, idx) => {
      const diff = Math.abs(m - durationMinutes);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [hasModelEfforts, activeChoice, modelSnap.current?.reasoningEffort, budgetPresets, durationMinutes]);
  const runAction = (0, import_react5.useCallback)(async (fn, closeAfter = false) => {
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
  }, []);
  const handleSelectStop = (0, import_react5.useCallback)((index) => {
    if (hasModelEfforts && activeChoice && modelBridge) {
      const effort = activeChoice.efforts[index];
      if (!effort) return;
      void runAction(async () => {
        await modelBridge.select({
          provider: activeChoice.providerId,
          model: activeChoice.modelId,
          reasoningEffort: effort.id
        });
      });
      return;
    }
    const mins = budgetPresets[index];
    if (mins !== void 0) {
      setDurationMinutes(mins);
    }
  }, [hasModelEfforts, activeChoice, modelBridge, budgetPresets, runAction]);
  const handleEngagePersistent = (0, import_react5.useCallback)(() => {
    void runAction(async () => {
      if (hasModelEfforts && activeChoice && modelBridge) {
        const currentEffort = modelSnap.current?.reasoningEffort;
        if (currentEffort === "off" || currentEffort === "none") {
          const topEffort = activeChoice.efforts[activeChoice.efforts.length - 1];
          if (topEffort && topEffort.id !== currentEffort) {
            await modelBridge.select({
              provider: activeChoice.providerId,
              model: activeChoice.modelId,
              reasoningEffort: topEffort.id
            });
          }
        }
      }
      await store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit });
    });
  }, [
    hasModelEfforts,
    activeChoice,
    modelBridge,
    modelSnap.current?.reasoningEffort,
    store,
    sessionId,
    durationMinutes,
    maxTurns,
    requireSelfAudit,
    runAction
  ]);
  const handleDisengagePersistent = (0, import_react5.useCallback)((targetIndex) => {
    void runAction(async () => {
      if (state.status === "armed") {
        await store.dismiss(sessionId);
      } else if (active) {
        await store.stop(sessionId, true);
      }
      if (hasModelEfforts && activeChoice && modelBridge) {
        const effort = activeChoice.efforts[targetIndex];
        if (effort) {
          await modelBridge.select({
            provider: activeChoice.providerId,
            model: activeChoice.modelId,
            reasoningEffort: effort.id
          });
        }
      } else {
        const mins = budgetPresets[targetIndex];
        if (mins !== void 0) setDurationMinutes(mins);
      }
    });
  }, [
    state.status,
    active,
    store,
    sessionId,
    hasModelEfforts,
    activeChoice,
    modelBridge,
    budgetPresets,
    runAction
  ]);
  const handleResetOrExtend = () => {
    if (active && state.status !== "armed") {
      void runAction(() => store.extend(sessionId, { addMinutes: 30 }));
    } else {
      setDurationMinutes(config.defaultDurationMinutes);
      setMaxTurns(config.maxTurns);
      setRequireSelfAudit(config.requireSelfAudit);
      if (hasModelEfforts && activeChoice && activeChoice.defaultEffort && modelBridge) {
        void runAction(
          () => modelBridge.select({
            provider: activeChoice.providerId,
            model: activeChoice.modelId,
            reasoningEffort: activeChoice.defaultEffort
          })
        );
      }
    }
  };
  const isPersistentVisual = sliderVisual.phase === "persistent" || sliderVisual.phase === "holding" || sliderVisual.phase === "approaching" || sliderVisual.phase === "detaching";
  const headerTitle = (() => {
    if (isPersistentVisual) {
      return t("astra.persistent");
    }
    const stop = sliderStops[sliderVisual.previewIndex] ?? sliderStops[selectedStopIndex];
    return stop?.label ?? t("brand.name");
  })();
  const headerSubtitle = (() => {
    if (sliderVisual.phase === "holding") {
      return { text: t("astra.holdToEnable"), clickable: false, tone: "hold" };
    }
    if (sliderVisual.phase === "approaching" || sliderVisual.phase === "detaching") {
      return { text: t("astra.quotaWarning"), clickable: false, tone: "warn" };
    }
    if (activeChoice) {
      const budgetSuffix = active ? isRunning ? ` \xB7 ${formatDurationMs(remainingMs, { showSeconds: remainingMs < 12e4 })}` : ` \xB7 ${formatPresetMinutes(Math.round(state.budgetMs / 6e4))}` : "";
      return {
        text: `${activeChoice.modelName}${budgetSuffix}`,
        clickable: modelSnap.choices.length > 0,
        tone: "default"
      };
    }
    return {
      text: t("astra.budgetSubtitle", {
        budget: formatPresetMinutes(durationMinutes),
        turns: maxTurns
      }),
      clickable: true,
      tone: "default"
    };
  })();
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
  const groupedChoices = (0, import_react5.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    for (const c of modelSnap.choices) {
      const bucket = map.get(c.providerId) ?? { providerName: c.providerName, items: [] };
      bucket.items.push(c);
      map.set(c.providerId, bucket);
    }
    return [...map.entries()];
  }, [modelSnap.choices]);
  const popoverNode = open && typeof document !== "undefined" ? (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
      "div",
      {
        ref: popoverRef,
        className: `dsh-astra-card${isPersistentVisual ? " dsh-astra-card--cosmic" : ""}`,
        style: { bottom: coords.bottom, left: coords.left },
        role: "dialog",
        "aria-label": t("popover.title"),
        "data-persistent-popover": true,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-astra-header", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: `dsh-astra-icon-btn${drawerMode === "tune" ? " dsh-astra-icon-btn--active" : ""}`,
                title: t("astra.tuneTooltip"),
                "aria-label": t("astra.tuneTooltip"),
                "aria-expanded": drawerMode === "tune",
                "data-persistent-tune-btn": true,
                onClick: () => setDrawerMode((m) => m === "tune" ? "none" : "tune"),
                children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("svg", { viewBox: "0 0 24 24", width: "16", height: "16", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "path",
                  {
                    d: "M13 2.5L4.5 13.5h6.5l-1 8L19.5 10.5H13l0-8Z",
                    stroke: "currentColor",
                    strokeWidth: "1.75",
                    strokeLinecap: "round",
                    strokeLinejoin: "round"
                  }
                ) })
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-astra-title-stack", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "div",
                {
                  className: `dsh-astra-title${isPersistentVisual ? " dsh-astra-title--violet" : ""}`,
                  "data-persistent-header-title": true,
                  children: headerTitle
                }
              ),
              headerSubtitle.clickable ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                "button",
                {
                  type: "button",
                  className: "dsh-astra-subtitle dsh-astra-subtitle--btn",
                  "data-persistent-subtitle": true,
                  onClick: () => setDrawerMode(
                    (m) => activeChoice && modelSnap.choices.length > 0 ? m === "models" ? "none" : "models" : m === "tune" ? "none" : "tune"
                  ),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: headerSubtitle.text }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-astra-chevron", "aria-hidden": true, children: "\u203A" })
                  ]
                }
              ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "div",
                {
                  className: `dsh-astra-subtitle${headerSubtitle.tone === "hold" ? " dsh-astra-subtitle--hold" : ""}${headerSubtitle.tone === "warn" ? " dsh-astra-subtitle--warn" : ""}`,
                  "data-persistent-subtitle": true,
                  children: headerSubtitle.text
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-icon-btn",
                title: active && state.status !== "armed" ? t("astra.extendTooltip") : t("astra.resetTooltip"),
                "aria-label": active && state.status !== "armed" ? t("astra.extendTooltip") : t("astra.resetTooltip"),
                disabled: busy,
                onClick: handleResetOrExtend,
                children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("svg", { viewBox: "0 0 24 24", width: "16", height: "16", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "path",
                  {
                    d: "M20 12a8 8 0 1 1-2.34-5.66L20 8.5M20 4v4.5h-4.5",
                    stroke: "currentColor",
                    strokeWidth: "1.75",
                    strokeLinecap: "round",
                    strokeLinejoin: "round"
                  }
                ) })
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "dsh-astra-slider-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            AstraCosmicSlider,
            {
              stops: sliderStops,
              selectedIndex: selectedStopIndex,
              persistentActive: active,
              disabled: busy,
              orbAriaEnable: t("astra.orbAriaEnable"),
              orbAriaDisable: t("astra.orbAriaDisable"),
              onSelectStop: handleSelectStop,
              onEngagePersistent: handleEngagePersistent,
              onDisengagePersistent: handleDisengagePersistent,
              onVisualChange: setSliderVisual
            }
          ) }),
          active && state.status !== "armed" && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-astra-active-bar", children: [
            state.status === "running" || state.status === "recovering" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-chip-btn",
                disabled: busy,
                onClick: () => void runAction(() => store.pause(sessionId, false)),
                children: t("popover.pauseBtn")
              }
            ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-chip-btn dsh-astra-chip-btn--violet",
                disabled: busy,
                onClick: () => void runAction(() => store.resume(sessionId, true), true),
                children: t("popover.resumeBtn")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-chip-btn",
                disabled: busy,
                onClick: () => void runAction(() => store.extend(sessionId, { addMinutes: 30 })),
                children: t("popover.extend30")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-chip-btn",
                disabled: busy,
                onClick: () => void runAction(() => store.extend(sessionId, { addMinutes: 60 })),
                children: t("popover.extend60")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-chip-btn dsh-astra-chip-btn--danger",
                disabled: busy,
                onClick: () => void runAction(() => store.stop(sessionId, true), true),
                children: t("popover.stopBtn")
              }
            )
          ] }),
          drawerMode === "models" && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-astra-drawer", "data-persistent-model-drawer": true, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "dsh-astra-drawer-title", children: t("astra.selectModel") }),
            groupedChoices.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "dsh-astra-empty", children: t("astra.noModels") }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "dsh-astra-model-list", children: groupedChoices.map(([providerId, group]) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-astra-model-group", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "dsh-astra-model-provider", children: group.providerName }),
              group.items.map((item) => {
                const isSelected = activeChoice?.providerId === item.providerId && activeChoice?.modelId === item.modelId;
                return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: `dsh-astra-model-item${isSelected ? " dsh-astra-model-item--selected" : ""}`,
                    disabled: busy,
                    onClick: () => {
                      if (!modelBridge) return;
                      void runAction(async () => {
                        await modelBridge.select({
                          provider: item.providerId,
                          model: item.modelId,
                          reasoningEffort: item.defaultEffort ?? item.efforts[item.efforts.length - 1]?.id
                        });
                        setDrawerMode("none");
                      });
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-astra-model-name", children: item.modelName }),
                      item.efforts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "dsh-astra-model-tiers", children: [
                        item.efforts.length,
                        " ",
                        locale === "zh" ? "\u6863" : "tiers"
                      ] })
                    ]
                  },
                  `${item.providerId}:${item.modelId}`
                );
              })
            ] }, providerId)) })
          ] }),
          drawerMode === "tune" && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-astra-drawer", "data-persistent-tune-drawer": true, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-astra-drawer-label", children: t("popover.duration") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "dsh-astra-presets", children: budgetPresets.map((minutes) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: `dsh-astra-preset-btn${durationMinutes === minutes ? " dsh-astra-preset-btn--selected" : ""}`,
                onClick: () => setDurationMinutes(minutes),
                children: formatPresetMinutes(minutes)
              },
              minutes
            )) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-astra-grid-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-astra-drawer-label", children: t("popover.customMinutes") }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "input",
                  {
                    className: "dsh-astra-input",
                    type: "number",
                    min: 1,
                    max: config.maxDurationMinutes,
                    value: durationMinutes,
                    onChange: (e) => setDurationMinutes(Math.max(1, Number(e.target.value) || 1))
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-astra-drawer-label", children: t("popover.maxTurns") }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "input",
                  {
                    className: "dsh-astra-input",
                    type: "number",
                    min: 1,
                    max: 500,
                    value: maxTurns,
                    onChange: (e) => setMaxTurns(Math.max(1, Number(e.target.value) || 1))
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "dsh-astra-check", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked: requireSelfAudit,
                  onChange: (e) => setRequireSelfAudit(e.target.checked)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
                t("popover.selfAudit"),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-astra-check-hint", children: t("popover.selfAuditHint") })
              ] })
            ] }),
            !active ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                className: "dsh-astra-cta",
                disabled: busy,
                onClick: () => void runAction(
                  () => store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit }),
                  false
                ),
                children: [
                  "\u221E ",
                  t("popover.armBtn")
                ]
              }
            ) : state.status === "armed" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-astra-active-bar", style: { marginTop: 4 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "button",
                {
                  type: "button",
                  className: "dsh-astra-chip-btn dsh-astra-chip-btn--violet",
                  style: { flex: 1 },
                  disabled: busy,
                  onClick: () => void runAction(
                    () => store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit })
                  ),
                  children: t("settings.save")
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "button",
                {
                  type: "button",
                  className: "dsh-astra-chip-btn dsh-astra-chip-btn--danger",
                  disabled: busy,
                  onClick: () => void runAction(() => store.dismiss(sessionId), true),
                  children: t("popover.disarmBtn")
                }
              )
            ] }) : null
          ] }),
          error && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "dsh-pm-error", role: "alert", children: error })
        ]
      }
    ),
    document.body
  ) : null;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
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
          isRunning && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-pm-dot dsh-pm-dot--pulse", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-pm-infinity", "aria-hidden": true, children: "\u221E" }),
          pillLabel && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-pm-mono", children: pillLabel })
        ]
      }
    ),
    popoverNode
  ] });
}

// src/client/model-efforts.ts
var EFFORT_LABEL_KEYS = {
  off: "effort.off",
  none: "effort.off",
  minimal: "effort.minimal",
  low: "effort.low",
  medium: "effort.medium",
  high: "effort.high",
  xhigh: "effort.xhigh",
  max: "effort.max"
};
var MAINSTREAM_FALLBACK_PROFILES = [
  // OpenAI GPT-6.3 / 6.2 / 6.1 / 6 / 5.x / o-series
  { pattern: /\bgpt-6\.3\b/i, efforts: ["low", "medium", "high", "xhigh", "max"], defaultEffort: "medium" },
  { pattern: /\bgpt-6\.[12]\b|\bgpt-6-(?:astra|sol|luna)\b/i, efforts: ["off", "low", "medium", "high", "xhigh", "max"], defaultEffort: "medium" },
  { pattern: /\bgpt-5\.[456]\b|\bo[34](?:-|$)/i, efforts: ["low", "medium", "high", "xhigh"], defaultEffort: "medium" },
  // Anthropic Claude 5.5 / 5 / 4.x
  { pattern: /\bclaude-(?:opus|sonnet|haiku)-5\.5\b|\b(?:fable|mythos)-5\.2\b/i, efforts: ["off", "low", "medium", "high", "xhigh", "max"], defaultEffort: "high" },
  { pattern: /\bclaude-(?:opus|sonnet|haiku)-(?:5|4\.[678])\b/i, efforts: ["off", "low", "medium", "high", "max"], defaultEffort: "high" },
  // DeepSeek V4.1 / V4 / R1 / Reasoner
  { pattern: /\bdeepseek-v4(?:\.1)?\b|\bdeepseek-(?:pro|flash)\b/i, efforts: ["off", "low", "high", "max"], defaultEffort: "high" },
  { pattern: /\bdeepseek-(?:r1|reasoner)\b/i, efforts: ["low", "medium", "high"], defaultEffort: "high" },
  // Google Gemini 4 / 3.x / 2.5
  { pattern: /\bgemini-4-(?:hydrogen|neon)\b/i, efforts: ["low", "medium", "high", "xhigh"], defaultEffort: "high" },
  { pattern: /\bgemini-(?:4-(?:carbon|argon)|3\.[15678]|2\.5)\b/i, efforts: ["minimal", "low", "medium", "high"], defaultEffort: "medium" },
  // Qwen 4 / 3.x
  { pattern: /\bqwen-?4\b/i, efforts: ["off", "low", "high", "xhigh"], defaultEffort: "high" },
  { pattern: /\bqwen-?3(?:\.[578])?\b/i, efforts: ["off", "low", "medium", "high"], defaultEffort: "medium" },
  // Kimi K3 / K2.x
  { pattern: /\bkimi-k3(?:\.1)?\b|\bk3(?:-\d+k)?\b/i, efforts: ["off", "low", "high", "max"], defaultEffort: "high" },
  { pattern: /\bkimi-k2(?:\.[5678])?\b/i, efforts: ["off", "high"], defaultEffort: "high" },
  // Zhipu GLM 5.x
  { pattern: /\bglm-5\.[34]\b/i, efforts: ["low", "high", "max"], defaultEffort: "high" },
  { pattern: /\bglm-5(?:\.[12])?\b/i, efforts: ["off", "high", "max"], defaultEffort: "high" },
  // xAI Grok 4.x
  { pattern: /\bgrok-4\.[67]\b/i, efforts: ["low", "medium", "high", "xhigh"], defaultEffort: "high" },
  { pattern: /\bgrok-4\.[35]\b/i, efforts: ["off", "low", "medium", "high"], defaultEffort: "medium" },
  // MiniMax M4 / M3.1, StepFun Step 5, Ant Ring/Ling, Doubao Seed, Hunyuan, Mistral
  { pattern: /\bminimax-m4\b|\bm3\.1-flash\b/i, efforts: ["low", "medium", "high", "xhigh", "max"], defaultEffort: "high" },
  { pattern: /\bstep-5\b/i, efforts: ["low", "medium", "high", "xhigh", "max"], defaultEffort: "medium" },
  { pattern: /\bring-2\.6\b/i, efforts: ["high", "xhigh"], defaultEffort: "high" },
  { pattern: /\bdoubao-seed-2\.1\b/i, efforts: ["off", "low", "medium", "high"], defaultEffort: "medium" },
  { pattern: /\bhy4\b|\bhunyuan-?4\b/i, efforts: ["off", "high"], defaultEffort: "high" },
  { pattern: /\bmistral-large-4\b/i, efforts: ["low", "medium", "high"], defaultEffort: "medium" }
];
function formatEffortLabel(effortId, locale, rawLabel) {
  const normalized = effortId.trim().toLowerCase();
  const key = EFFORT_LABEL_KEYS[normalized];
  if (key) return translate(locale, key);
  if (rawLabel && rawLabel.trim().length > 0) return rawLabel.trim();
  return effortId;
}
function inferMainstreamEfforts(modelId, locale) {
  const match = MAINSTREAM_FALLBACK_PROFILES.find((profile) => profile.pattern.test(modelId));
  if (!match) return null;
  return {
    efforts: match.efforts.map((id) => ({
      id,
      label: formatEffortLabel(id, locale)
    })),
    defaultEffort: match.defaultEffort
  };
}
var EMPTY_SNAPSHOT = {
  available: false,
  loading: false,
  current: null,
  activeChoice: null,
  choices: []
};
function createSessionModelBridge(directory, available, getLocale) {
  if (!directory || !available) {
    return {
      getSnapshot: () => EMPTY_SNAPSHOT,
      subscribe: () => () => {
      },
      load: () => {
      },
      select: async () => false
    };
  }
  let cachedRaw = null;
  let cachedLocale = null;
  let cachedKey = "";
  let cachedSnap = EMPTY_SNAPSHOT;
  const projectSnapshot = () => {
    const raw = directory.store.getSnapshot();
    const locale = getLocale();
    if (raw === cachedRaw && locale === cachedLocale) return cachedSnap;
    const groups = Array.isArray(raw?.groups) ? raw.groups : [];
    const choices = [];
    for (const group of groups) {
      if (!group || typeof group.id !== "string") continue;
      const providerName = typeof group.name === "string" && group.name.trim() ? group.name.trim() : group.id;
      const models = Array.isArray(group.models) ? group.models : [];
      for (const model of models) {
        if (!model || typeof model.id !== "string") continue;
        const modelName = typeof model.name === "string" && model.name.trim() ? model.name.trim() : model.id;
        const rawEfforts = Array.isArray(model.reasoning?.efforts) ? model.reasoning.efforts : [];
        let efforts;
        let defaultEffort = model.reasoning?.defaultEffort;
        if (rawEfforts.length > 0) {
          efforts = rawEfforts.filter((e) => Boolean(e && typeof e.id === "string")).map((e) => ({
            id: e.id,
            label: formatEffortLabel(e.id, locale, e.label)
          }));
        } else {
          const inferred = inferMainstreamEfforts(model.id, locale);
          efforts = inferred?.efforts ?? [];
          if (!defaultEffort && inferred?.defaultEffort) {
            defaultEffort = inferred.defaultEffort;
          }
        }
        choices.push({
          providerId: group.id,
          providerName,
          modelId: model.id,
          modelName,
          efforts,
          defaultEffort
        });
      }
    }
    const current = raw?.current && typeof raw.current.provider === "string" && typeof raw.current.model === "string" ? {
      provider: raw.current.provider,
      model: raw.current.model,
      reasoningEffort: raw.current.reasoningEffort
    } : null;
    let activeChoice = current ? choices.find((c) => c.providerId === current.provider && c.modelId === current.model) ?? null : null;
    if (!activeChoice && current) {
      const inferred = inferMainstreamEfforts(current.model, locale);
      activeChoice = {
        providerId: current.provider,
        providerName: current.provider,
        modelId: current.model,
        modelName: current.model,
        efforts: inferred?.efforts ?? [],
        defaultEffort: inferred?.defaultEffort
      };
    }
    const nextSnap = {
      available: true,
      loading: raw?.status === "loading" || raw?.status === "selecting",
      current,
      activeChoice,
      choices
    };
    const nextKey = JSON.stringify([locale, nextSnap]);
    cachedRaw = raw;
    cachedLocale = locale;
    if (nextKey === cachedKey) {
      return cachedSnap;
    }
    cachedKey = nextKey;
    cachedSnap = nextSnap;
    return cachedSnap;
  };
  return {
    getSnapshot: projectSnapshot,
    subscribe: (listener) => directory.store.subscribe(listener),
    load: () => {
      void directory.load().catch(() => {
      });
    },
    select: async (selection) => {
      try {
        const outcome = await directory.select(selection);
        return outcome !== false && !(outcome !== null && typeof outcome === "object" && outcome.ok === false);
      } catch {
        return false;
      }
    }
  };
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
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(168, 85, 247, 0.14));
  border-color: rgba(167, 139, 250, 0.5);
  color: #a78bfa;
  box-shadow: 0 0 12px rgba(139, 92, 246, 0.22), inset 0 0 0 1px rgba(196, 181, 253, 0.12);
}

.dsh-pm-pill--active:hover {
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.28), rgba(168, 85, 247, 0.22));
  color: #c4b5fd;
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

/* =========================================================================
 * GPT-6.3 Astra Cosmic Metaball Popover Card
 * ========================================================================= */
.dsh-astra-card {
  position: fixed;
  z-index: 9999;
  width: 312px;
  max-width: calc(100vw - 24px);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: linear-gradient(180deg, rgba(35, 36, 41, 0.97) 0%, rgba(26, 27, 31, 0.98) 100%);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  color: #f3f4f6;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.48), 0 2px 10px rgba(0, 0, 0, 0.28);
  padding: 13px 16px 15px;
  box-sizing: border-box;
  font-family: inherit;
  animation: dsh-astra-pop 0.16s cubic-bezier(0.2, 0.9, 0.2, 1);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.dsh-astra-card--cosmic {
  border-color: rgba(167, 139, 250, 0.34);
  box-shadow:
    0 18px 44px rgba(0, 0, 0, 0.52),
    0 0 28px rgba(139, 92, 246, 0.2),
    inset 0 1px 0 rgba(216, 180, 254, 0.14);
}

@keyframes dsh-astra-pop {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.dsh-astra-header {
  display: grid;
  grid-template-columns: 28px 1fr 28px;
  align-items: start;
  gap: 6px;
  margin-bottom: 13px;
}

.dsh-astra-icon-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #8e929b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.dsh-astra-icon-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.08);
  color: #e5e7eb;
}

.dsh-astra-icon-btn--active {
  background: rgba(139, 92, 246, 0.22);
  color: #c4b5fd;
}

.dsh-astra-icon-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.dsh-astra-title-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  text-align: center;
  min-width: 0;
}

.dsh-astra-title {
  font-size: 15.5px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.01em;
  color: #6bb6ff;
  transition: color 0.2s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.dsh-astra-title--violet {
  color: #b79cff;
  text-shadow: 0 0 14px rgba(167, 139, 250, 0.35);
}

.dsh-astra-subtitle {
  margin-top: 3px;
  font-size: 12.5px;
  line-height: 1.3;
  color: #9ca3af;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  transition: color 0.18s ease;
}

.dsh-astra-subtitle--btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  border: none;
  background: transparent;
  padding: 1px 6px;
  border-radius: 6px;
  cursor: pointer;
  font-family: inherit;
}

.dsh-astra-subtitle--btn:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #e5e7eb;
}

.dsh-astra-subtitle--warn {
  color: #cbd5e1;
}

.dsh-astra-subtitle--hold {
  color: #ddd6fe;
  font-weight: 500;
}

.dsh-astra-chevron {
  font-size: 13px;
  opacity: 0.7;
  line-height: 1;
}

/* Slider Container */
.dsh-astra-slider-wrap {
  display: flex;
  justify-content: center;
  padding: 2px 0;
}

.dsh-astra-slider-row {
  position: relative;
  width: 280px;
  height: 44px;
  user-select: none;
  touch-action: none;
  cursor: grab;
  outline: none;
}

.dsh-astra-slider-row:active {
  cursor: grabbing;
}

.dsh-astra-slider-row:focus-visible .dsh-astra-track {
  box-shadow: 0 0 0 2px rgba(167, 139, 250, 0.65);
}

.dsh-astra-slider-row--disabled {
  opacity: 0.6;
  pointer-events: none;
}

.dsh-astra-slider-row--latched .dsh-astra-orb-hit {
  animation: dsh-astra-latch-pop 0.36s cubic-bezier(0.22, 1.3, 0.36, 1);
}

@keyframes dsh-astra-latch-pop {
  0% { transform: scale(0.92); }
  55% { transform: scale(1.09); }
  100% { transform: scale(1); }
}

.dsh-astra-track {
  position: absolute;
  left: 0;
  top: 0;
  width: 224px;
  height: 44px;
  border-radius: 999px;
  background: #303137;
  overflow: hidden;
  box-shadow:
    inset 0 1px 3px rgba(0, 0, 0, 0.48),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06);
}

.dsh-astra-blue-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, #0d7dff 0%, #2494ff 65%, #3ea5ff 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
}

.dsh-astra-smooth {
  transition: width 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;
}

.dsh-astra-cosmic-fill {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, #3c7cff 0%, #6b54ff 42%, #9a54ff 76%, #bf6bff 100%);
  transition: opacity 0.22s ease, background 0.35s ease;
  pointer-events: none;
}

.dsh-astra-cosmic-fill--latched {
  background: linear-gradient(90deg, #3b1e73 0%, #5731a6 50%, #44227d 100%);
  box-shadow:
    inset 0 0 16px rgba(167, 139, 250, 0.32),
    inset 0 0 0 1px rgba(196, 181, 253, 0.22);
}

.dsh-astra-stars {
  position: absolute;
  left: 0;
  top: 0;
  width: 224px;
  height: 44px;
  pointer-events: none;
  transition: opacity 0.22s ease;
}

.dsh-astra-dots {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: opacity 0.18s ease;
}

.dsh-astra-dot {
  position: absolute;
  top: 50%;
  width: 5px;
  height: 5px;
  border-radius: 999px;
  transform: translate(-50%, -50%);
  background: rgba(255, 255, 255, 0.26);
  transition: background-color 0.16s ease;
}

.dsh-astra-dot--filled {
  background: rgba(255, 255, 255, 0.55);
}

/* Liquid Gooey Metaball Layer */
.dsh-astra-goo-svg {
  position: absolute;
  left: 0;
  top: 0;
  width: 280px;
  height: 44px;
  pointer-events: none;
  overflow: visible;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.32));
}

.dsh-astra-thumb-smooth {
  transition: cx 0.22s cubic-bezier(0.22, 1, 0.36, 1), r 0.2s ease;
}

/* Crisp Unfiltered \u221E Orb Foreground */
.dsh-astra-orb-hit {
  position: absolute;
  left: 236px;
  top: 0;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: #2c2d33;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: color 0.2s ease;
}

.dsh-astra-orb-hit--violet {
  color: #7c4dff;
}

.dsh-astra-orb-icon {
  width: 21px;
  height: 21px;
  display: block;
}

.dsh-astra-hold-ring {
  position: absolute;
  inset: 0;
  width: 44px;
  height: 44px;
  pointer-events: none;
}

/* Compact Active Controls Bar */
.dsh-astra-active-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  flex-wrap: wrap;
}

.dsh-astra-chip-btn {
  height: 26px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: #e5e7eb;
  font-size: 11.5px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.dsh-astra-chip-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12);
}

.dsh-astra-chip-btn--violet {
  background: rgba(139, 92, 246, 0.26);
  border-color: rgba(167, 139, 250, 0.45);
  color: #ede9fe;
}

.dsh-astra-chip-btn--danger {
  border-color: rgba(248, 113, 113, 0.4);
  color: #fca5a5;
}

.dsh-astra-chip-btn--danger:hover:not(:disabled) {
  background: rgba(239, 68, 68, 0.16);
}

/* Collapsible Model & Budget Drawers inside Astra Card */
.dsh-astra-drawer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dsh-astra-drawer-title {
  font-size: 11.5px;
  font-weight: 600;
  color: #9ca3af;
}

.dsh-astra-drawer-label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  color: #9ca3af;
  margin-bottom: 5px;
}

.dsh-astra-model-list {
  max-height: 210px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-right: 2px;
}

.dsh-astra-model-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dsh-astra-model-provider {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: #71717a;
  padding: 2px 6px;
}

.dsh-astra-model-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 6px 8px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #e5e7eb;
  font-size: 12px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.dsh-astra-model-item:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.08);
}

.dsh-astra-model-item--selected {
  background: rgba(139, 92, 246, 0.22);
  color: #ddd6fe;
  font-weight: 600;
}

.dsh-astra-model-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.dsh-astra-model-tiers {
  flex: none;
  font-size: 10.5px;
  color: #9ca3af;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
}

.dsh-astra-empty {
  font-size: 12px;
  color: #9ca3af;
  padding: 6px 2px;
}

.dsh-astra-presets {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 5px;
}

.dsh-astra-preset-btn {
  height: 26px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: #e5e7eb;
  font-size: 11.5px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.12s ease;
}

.dsh-astra-preset-btn:hover {
  border-color: rgba(167, 139, 250, 0.65);
  color: #ddd6fe;
}

.dsh-astra-preset-btn--selected {
  background: rgba(139, 92, 246, 0.28);
  border-color: #a78bfa;
  color: #f5f3ff;
  font-weight: 600;
}

.dsh-astra-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.dsh-astra-input {
  width: 100%;
  box-sizing: border-box;
  height: 28px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #f3f4f6;
  font-size: 12px;
  font-family: inherit;
}

.dsh-astra-check {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 11.5px;
  color: #d1d5db;
  cursor: pointer;
}

.dsh-astra-check-hint {
  display: block;
  font-size: 10.5px;
  color: #9ca3af;
  margin-top: 2px;
}

.dsh-astra-cta {
  width: 100%;
  height: 32px;
  border: none;
  border-radius: 9px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 52%, #a855f7 100%);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(139, 92, 246, 0.35);
  transition: opacity 0.14s ease, transform 0.12s ease;
}

.dsh-astra-cta:hover:not(:disabled) {
  opacity: 0.94;
}

.dsh-astra-cta:disabled {
  opacity: 0.55;
  cursor: default;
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

/* Shared form controls (used by Settings page & controls) */
.dsh-pm-label {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary, #6b7280);
  margin-bottom: 6px;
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
var import_jsx_runtime5 = require("react/jsx-runtime");
var inject = ["slots"];
function ToggleSlotAdapter({ sessionId, store, getLocale, modelBridge }) {
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
    PersistentTogglePill,
    {
      sessionId,
      store,
      locale: getLocale(),
      modelBridge
    }
  );
}
function DockSlotAdapter({ sessionId, store, getLocale, inputActions }) {
  const onSelectOption = typeof inputActions?.setDraft === "function" ? (optionText) => {
    inputActions.setDraft(optionText);
  } : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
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
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
    PersistentSettingsSection,
    {
      store,
      locale: getLocale()
    }
  );
}
function SettingsIconAdapter({ size }) {
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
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
var DIRECTORY_OPTIONAL_SERVICES = ["remote", "remote.session", "remote.models", "remote.subagents"];
function apply(ctx) {
  const getLocale = () => resolveClientLocale(ctx);
  const store = new PersistentClientStore({ getLocale });
  const disposeStyles = mountPersistentStyles();
  let modelScope = null;
  ctx.effect(() => () => {
    modelScope = null;
    store.dispose();
    disposeStyles();
  }, "persistent-mode-client: store and styles");
  if (typeof ctx.inject === "function") {
    try {
      ctx.inject(["modelDirectories"], (scope) => {
        const getter = scope.get;
        const extra = typeof getter === "function" ? DIRECTORY_OPTIONAL_SERVICES.filter((s) => getter.call(scope, s) !== void 0) : [];
        if (extra.length === 0) {
          modelScope = scope;
          scope.effect?.(() => () => {
            if (modelScope === scope) modelScope = null;
          });
          return;
        }
        scope.inject(extra, (fullScope) => {
          modelScope = fullScope;
          fullScope.effect?.(() => () => {
            if (modelScope === fullScope) modelScope = null;
          });
        });
      });
    } catch {
    }
  }
  const resolveModelBridge = (sessionId) => {
    if (!modelScope) return void 0;
    try {
      const getter = modelScope.get;
      const models = getter?.call(modelScope, "modelDirectories");
      if (!models || typeof models.directoryFor !== "function") return void 0;
      const sessions = ctx.get?.("sessions");
      const address = sessions?.subagentAddress?.(sessionId);
      const supportsSubagentModel = typeof getter?.call(modelScope, "remote.subagents")?.selectModelByUser === "function";
      const available = address === void 0 || address?.mode === "continuable" && supportsSubagentModel;
      const directory = models.directoryFor(sessionId);
      return createSessionModelBridge(directory, available, getLocale);
    } catch {
      return void 0;
    }
  };
  ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
    name: "conversation.input.right",
    id: "persistent-mode",
    order: 20,
    inject: (sessionId) => ({
      sessionId,
      store,
      getLocale,
      modelBridge: resolveModelBridge(sessionId)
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