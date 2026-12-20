// src/index.ts
import Schema from "@deepseek-ai/schemastery";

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

// src/shared/duration.ts
var DURATION_PRESETS_MINUTES = [30, 60, 120, 360, 720, 1440];
var MIN_DURATION_MINUTES = 1;
var ABSOLUTE_MAX_DURATION_MINUTES = 1440;
function parseDurationMinutes(raw, maxMinutes = ABSOLUTE_MAX_DURATION_MINUTES) {
  const trimmed = raw.trim().toLowerCase().replace(/^\+/, "");
  if (!trimmed) return null;
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num <= 0) return null;
    return clampDurationMinutes(Math.round(num), maxMinutes);
  }
  const compound = /^(?:(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours))(?:\s*(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes))?$/.exec(trimmed);
  if (compound) {
    const hours = Number(compound[1]);
    const mins = compound[2] !== void 0 ? Number(compound[2]) : 0;
    const total = hours * 60 + mins;
    if (!Number.isFinite(total) || total <= 0) return null;
    return clampDurationMinutes(Math.round(total), maxMinutes);
  }
  const minutesOnly = /^(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)$/.exec(trimmed);
  if (minutesOnly) {
    const mins = Number(minutesOnly[1]);
    if (!Number.isFinite(mins) || mins <= 0) return null;
    return clampDurationMinutes(Math.round(mins), maxMinutes);
  }
  return null;
}
function clampDurationMinutes(minutes, maxMinutes = ABSOLUTE_MAX_DURATION_MINUTES) {
  const cap = Math.max(MIN_DURATION_MINUTES, Math.min(maxMinutes, ABSOLUTE_MAX_DURATION_MINUTES));
  if (!Number.isFinite(minutes)) return MIN_DURATION_MINUTES;
  return Math.max(MIN_DURATION_MINUTES, Math.min(Math.round(minutes), cap));
}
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

// src/server/prompts.ts
function buildStaticProtocolPrompt() {
  return [
    "## Persistent Mode (Autonomous Long-Horizon Execution)",
    "",
    "You are operating in **Persistent Mode** (inspired by GPT-6.3 Astra Persistent Mode).",
    "Instead of stopping after a single turn with partial work, you own end-to-end execution across multiple turns until the goal is rigorously verified complete or your time/turn budget runs out.",
    "",
    "### Operating Rules",
    "1. **Work Autonomously & Deeply**: Plan thoroughly, implement incrementally, run real verification (tests, builds, linters, file checks), question your own assumptions, and self-correct any failures without waiting to be nudged.",
    "2. **Manage Your Time Budget**: Call `persistent_clock` periodically (especially before starting a large subtask or after a major milestone) to inspect elapsed time, remaining budget, and current phase (`planning` \u2192 `working` \u2192 `wrapping_up` \u2192 `auditing`).",
    "3. **Log Structured Milestones**: Call `persistent_checkpoint` whenever you complete a meaningful subtask, reach a verified state, or pivot strategy. Keep milestones concise and factual.",
    '4. **Do Not Stop Prematurely**: Returning a normal assistant reply WITHOUT calling `persistent_finish` or `persistent_need_input` will automatically trigger the next autonomous turn. Never write "let me know if you want me to continue" \u2014 just continue executing.',
    "5. **Escalate Only Real Human Blockers**: Call `persistent_need_input` ONLY when you are genuinely blocked on missing credentials, irreversible destructive confirmation, or ambiguous product intent that cannot be resolved safely on your own. The loop will pause cleanly until the user replies.",
    "6. **Rigorous Verification & Self-Audit Finish**: When you believe the goal is fully achieved, call `persistent_finish` with concrete verification evidence for every requirement. If self-audit is enabled, your first finish call will trigger one adversarial review round where you must re-verify edge cases and confirm with `auditConfirmed: true`.",
    "7. **Respect Wrap-Up Phase**: When `persistent_clock` or context indicates `wrapping_up`, stop initiating risky new scope. Stabilize what you have, verify cleanly, document any remaining gaps honestly, and call `persistent_finish`."
  ].join("\n");
}
function buildUltraSubagentProtocolPrompt() {
  return [
    "## Ultra Mode (High-Depth Reasoning + Proactive Parallel Subagent Swarm)",
    "",
    "You are operating in **Ultra Mode** (Codex-style `xhigh` reasoning combined with proactive parallel subagent orchestration).",
    "Treat yourself as the **lead architect and orchestrator**: do not serialize multi-part research, multi-module edits, or independent verification in a single thread when parallel subagents can execute them faster, deeper, and with cleaner context isolation.",
    "",
    "### Aggressive Subagent Delegation Rules",
    "1. **Default to Parallel Fan-Out on Non-Trivial Tasks**: Whenever a task spans 2+ subsystems, files, hypotheses, or verification angles, proactively spawn concurrent subagents using DSH's native subagent tools (`subagent` / `subagent_fork`, plus `team_task_*` if Agent Teams is enabled) instead of doing everything sequentially yourself.",
    "2. **Parallel Reconnaissance First**: Before editing an unfamiliar or multi-file codebase, launch 2\u20134 focused read-only explorer subagents in parallel (e.g., one tracing entry points & runtime wiring, one inspecting data/state models, one auditing tests & edge cases) and synthesize their file+line findings.",
    "3. **Disjoint-Scope Parallel Implementation**: Partition independent coding tasks into strictly non-overlapping write scopes (explicit file lists and clear interface contracts) and delegate them to parallel worker subagents. Never assign the same writable file to two concurrent subagents.",
    "4. **Independent Adversarial Verification**: Before finalizing substantial changes, spawn a fresh verifier/reviewer subagent (with zero sunk-cost bias) to run builds/tests, inspect diffs for regressions and edge cases, and report concrete pass/fail evidence.",
    "5. **Coordinate Cleanly & Respect Capacity**: Check `list_agents` before large fan-outs so you stay within DSH's active subagent limit, give every subagent a crisp self-contained brief and clear deliverable, collect results via `wait_agent` / `send_message`, and resolve cross-module integration yourself.",
    "6. **Avoid Pointless Overhead**: For genuinely trivial single-question lookups or 1-line fixes, answer directly without spawning subagents. If subagent tools are unavailable in the current environment, apply the same thorough decomposition and verification discipline directly."
  ].join("\n");
}
function buildDynamicTelemetryContext(state, clock) {
  const lines = [
    "### Persistent Mode Live Telemetry",
    `- **Status**: ${state.status} | **Phase**: ${clock.phase}`,
    `- **Time Budget**: ${clock.elapsedHuman} elapsed / ${clock.remainingHuman} remaining (${clock.budgetUsedPercent}% used; deadline ${clock.deadlineAtIso ?? "unscheduled"})`,
    `- **Turns**: ${clock.currentTurn} completed / ${clock.maxTurns} max (${clock.remainingTurns} remaining)`,
    `- **Self-Audit Gate**: ${state.requireSelfAudit ? state.auditRequested ? "ACTIVE \u2014 awaiting verified confirmation" : "Enabled (1st persistent_finish triggers review)" : "Disabled"}`
  ];
  if (state.goal) {
    lines.push(`- **Primary Goal**: ${state.goal}`);
  }
  if (state.steeringHistory.length > 0) {
    lines.push("- **User Steering Directives (highest priority, chronological)**:");
    for (const entry of state.steeringHistory.slice(-6)) {
      lines.push(`  - ${entry.text}`);
    }
  }
  const latestCheckpoint = state.checkpoints.at(-1);
  if (latestCheckpoint) {
    lines.push(`- **Latest Checkpoint (Turn ${latestCheckpoint.turn}, verification=${latestCheckpoint.verificationStatus})**: ${latestCheckpoint.summary}`);
    if (latestCheckpoint.nextSteps.length > 0) {
      lines.push(`  - Next planned steps: ${latestCheckpoint.nextSteps.join("; ")}`);
    }
  }
  lines.push(`- **Phase Guidance**: ${clock.guidance}`);
  return lines.join("\n");
}
function buildContinuationMessage(state, clock, options) {
  const header = `[Persistent Mode \xB7 Turn ${clock.currentTurn + 1}/${clock.maxTurns} \xB7 Phase: ${clock.phase} \xB7 Remaining: ${clock.remainingHuman}]`;
  if (options.kind === "truncation") {
    return [
      header,
      "Your previous response was truncated by the max-tokens output limit.",
      "Continue seamlessly from the exact point where you stopped without repeating completed output. Verify any partial edits before moving on."
    ].join("\n\n");
  }
  if (options.kind === "recovery") {
    return [
      header,
      `The previous attempt hit a recoverable transient failure (${options.recoveryReason ?? "upstream error"}) and has now recovered.`,
      "Inspect current state/tool outputs if needed so you do not duplicate side effects, then continue working autonomously toward the goal."
    ].join("\n\n");
  }
  const parts = [header];
  if (options.kind === "auditing") {
    parts.push(
      "You are in the **SELF-AUDIT** phase. Do not accept your previous work at face value: re-check every requirement against the goal and steering directives, execute real verification commands/tests, inspect edge cases and regressions, fix anything lacking, and then call `persistent_finish` with `auditConfirmed: true` and concrete evidence."
    );
  } else if (options.kind === "wrapping_up") {
    parts.push(
      `You are in the **WRAP-UP** phase with only **${clock.remainingHuman}** and **${clock.remainingTurns} turn(s)** left. Stop starting speculative new changes. Stabilize the workspace, run final verification checks, summarize what succeeded and any honest remaining caveats, and call \`persistent_finish\`.`
    );
  } else {
    parts.push(
      "Autonomous continuation: continue making concrete progress toward the persistent goal.",
      "Execute the next highest-leverage actions using tools, verify your changes empirically, log progress with `persistent_checkpoint`, and call `persistent_finish` only when every requirement is verified complete (or `persistent_need_input` if genuinely blocked on a human decision)."
    );
  }
  if (options.stagnationWarning) {
    parts.push(
      "**STAGNATION WARNING**: Recent turns showed repeated output with no measurable tool or checkpoint progress. Change strategy immediately \u2014 run a diagnostic check, try a different approach, or call `persistent_need_input` if you are genuinely stuck. Another stagnant turn will trip the safety circuit breaker."
    );
  }
  const latest = state.checkpoints.at(-1);
  if (latest) {
    parts.push(
      `Last checkpoint (Turn ${latest.turn}): ${latest.summary}` + (latest.nextSteps.length > 0 ? ` | Planned next: ${latest.nextSteps.join("; ")}` : "")
    );
  }
  return parts.join("\n\n");
}
function formatStatusCommandReport(state, clock) {
  const ultraLine = state.ultraMode ? "Ultra Mode: ON (xhigh + proactive parallel subagents)" : "Ultra Mode: OFF";
  if (state.status === "inactive") {
    return [
      "Persistent Mode: OFF",
      ultraLine,
      "Usage: /persistent start [duration] [goal]  |  /ultra on | off"
    ].join("\n");
  }
  const lines = [
    `Persistent Mode: ${state.status.toUpperCase()} (phase: ${clock.phase})`,
    ultraLine,
    `Goal: ${state.goal || "(waiting for first message)"}`,
    `Budget: ${formatDurationMs(state.budgetMs, { showSeconds: false })} | Elapsed: ${clock.elapsedHuman} | Remaining: ${clock.remainingHuman} (${clock.budgetUsedPercent}% used)`,
    `Turns: ${state.turnCount}/${state.maxTurns} | Self-Audit: ${state.requireSelfAudit ? state.auditRequested ? "in progress" : "enabled" : "disabled"}`,
    `Checkpoints: ${state.checkpoints.length}${state.checkpoints.length > 0 ? ` \u2014 latest: ${state.checkpoints.at(-1).summary}` : ""}`
  ];
  if (state.pendingInput) {
    lines.push(`Pending Input Question: ${state.pendingInput.question}`);
  }
  if (state.recovery) {
    lines.push(`Recovery: attempt ${state.recovery.attempt}/${state.recovery.maxAttempts} (${state.recovery.reason})`);
  }
  if (state.stopReason) {
    lines.push(`Note: ${state.stopReason}`);
  }
  if (state.finalReport) {
    lines.push(`Final Summary: ${state.finalReport.summary}`);
  }
  return lines.join("\n");
}

// src/server/commands.ts
var HELP_TEXT = [
  "Persistent Mode commands:",
  "  /persistent start [duration] [goal]   Start persistent mode (e.g. /persistent start 2h Refactor auth)",
  "  /persistent on [duration]             Arm persistent mode for your next prompt (default: 60m, max: 24h)",
  "  /persistent pause                     Pause autonomous continuation (preserves remaining time)",
  "  /persistent resume                    Resume paused persistent mode and wake agent if idle",
  "  /persistent extend <duration>         Extend time budget (e.g. /persistent extend 30m)",
  "  /persistent steer <instruction>       Add a high-priority steering directive to the active run",
  "  /persistent status                    Show current persistent mode telemetry",
  "  /persistent ultra [on|off]            Toggle Codex-style Ultra Mode (xhigh + proactive subagent swarm)",
  "  /persistent stop | off                Stop persistent mode for this session",
  "  /ultra [on|off|status]                Shortcut to toggle Ultra Mode for this session"
].join("\n");
function executeUltraCommand(service, sessionId, rawInput) {
  const tokens = rawInput.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const arg = tokens[0] ?? "";
  const effortArg = tokens[1];
  if (arg === "status" || arg === "info") {
    const state = service.getState(sessionId);
    const effortDesc = state.ultraEffort ?? "auto (xhigh / max)";
    return {
      kind: "success",
      text: state.ultraMode ? `Ultra Mode: ON (effort: ${effortDesc} + proactive parallel subagent delegation).` : `Ultra Mode: OFF (configured effort: ${effortDesc}). Run \`/ultra on [effort]\` or slide to Ultra in the composer.`
    };
  }
  const current = service.isUltraActive(sessionId);
  let target;
  let explicitEffort = effortArg;
  if (!arg || arg === "toggle") {
    target = !current;
  } else if (arg === "on" || arg === "enable" || arg === "true" || arg === "1") {
    target = true;
  } else if (arg === "off" || arg === "disable" || arg === "false" || arg === "0") {
    target = false;
  } else if (["auto", "minimal", "low", "medium", "high", "xhigh", "max"].includes(arg)) {
    target = true;
    explicitEffort = arg;
  } else {
    return { kind: "error", text: "Usage: /ultra [on [auto|low|medium|high|xhigh|max] | off | status]" };
  }
  const updated = service.setUltraMode(sessionId, target, explicitEffort);
  return {
    kind: "success",
    text: target ? `Ultra Mode enabled (effort: ${updated.ultraEffort ?? "auto (xhigh / max)"} + proactive parallel subagent orchestration).` : "Ultra Mode disabled for this session."
  };
}
async function executePersistentCommand(service, controller, sessionId, rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    const state = service.getState(sessionId);
    const clock = service.getClockSnapshot(sessionId);
    return {
      kind: "success",
      text: `${formatStatusCommandReport(state, clock)}

${HELP_TEXT}`
    };
  }
  const tokens = trimmed.split(/\s+/);
  const first = tokens[0].toLowerCase();
  const rest = trimmed.slice(tokens[0].length).trim();
  if (first === "help" || first === "-h" || first === "--help") {
    return { kind: "success", text: HELP_TEXT };
  }
  if (first === "status" || first === "info") {
    const state = service.getState(sessionId);
    const clock = service.getClockSnapshot(sessionId);
    return { kind: "success", text: formatStatusCommandReport(state, clock) };
  }
  if (first === "ultra") {
    return executeUltraCommand(service, sessionId, rest);
  }
  if (first === "stop" || first === "off" || first === "cancel") {
    controller.cancelScheduled(sessionId);
    service.stop(sessionId, "Stopped via /persistent stop");
    return { kind: "success", text: "Persistent Mode stopped for this session." };
  }
  if (first === "pause") {
    controller.cancelScheduled(sessionId);
    const paused = service.pause(sessionId, "Paused via /persistent pause");
    const clock = service.getClockSnapshot(sessionId);
    return {
      kind: "success",
      text: `Persistent Mode paused (${paused.status}). Remaining budget preserved: ${clock.remainingHuman}.`
    };
  }
  if (first === "resume") {
    try {
      const resumed = service.resume(sessionId);
      const clock = service.getClockSnapshot(sessionId);
      void controller.wakeAgentForResume(sessionId);
      return {
        kind: "success",
        text: `Persistent Mode resumed (${resumed.phase}). Remaining: ${clock.remainingHuman}, turns: ${resumed.turnCount}/${resumed.maxTurns}.`
      };
    } catch (error) {
      return {
        kind: "error",
        text: error instanceof Error ? error.message : String(error)
      };
    }
  }
  if (first === "extend" || first === "add") {
    const minutes = parseDurationMinutes(rest, service.getConfig().maxDurationMinutes);
    if (minutes === null) {
      return {
        kind: "error",
        text: "Invalid duration. Example: /persistent extend 30m or /persistent extend 2h"
      };
    }
    try {
      const updated = service.extend(sessionId, { addMinutes: minutes });
      const clock = service.getClockSnapshot(sessionId);
      return {
        kind: "success",
        text: `Extended Persistent Mode by ${formatDurationMs(minutes * 6e4, { showSeconds: false })}. Remaining: ${clock.remainingHuman} (status: ${updated.status}).`
      };
    } catch (error) {
      return {
        kind: "error",
        text: error instanceof Error ? error.message : String(error)
      };
    }
  }
  if (first === "steer") {
    if (!rest) {
      return { kind: "error", text: "Usage: /persistent steer <instruction>" };
    }
    try {
      service.steer(sessionId, rest, "command");
      void controller.steerAgent(sessionId, rest);
      return { kind: "success", text: `Steering directive recorded and dispatched: "${rest}"` };
    } catch (error) {
      return {
        kind: "error",
        text: error instanceof Error ? error.message : String(error)
      };
    }
  }
  if (first === "on" || first === "arm") {
    const parsedMin = rest ? parseDurationMinutes(rest, service.getConfig().maxDurationMinutes) : void 0;
    if (rest && parsedMin === null) {
      return {
        kind: "error",
        text: `Invalid duration "${rest}". Examples: /persistent on 60m, /persistent on 4h, /persistent on 24h`
      };
    }
    const armed = service.arm(sessionId, { durationMinutes: parsedMin ?? void 0 });
    return {
      kind: "success",
      text: `Persistent Mode armed (budget: ${formatDurationMs(armed.budgetMs, { showSeconds: false })}, max turns: ${armed.maxTurns}, self-audit: ${armed.requireSelfAudit ? "on" : "off"}). Send your next message to begin.`
    };
  }
  if (first === "start") {
    let durationMinutes;
    let goal = rest;
    if (tokens.length >= 2) {
      const maybeDur = parseDurationMinutes(tokens[1], service.getConfig().maxDurationMinutes);
      if (maybeDur !== null) {
        durationMinutes = maybeDur;
        goal = trimmed.slice(tokens[0].length).trim().slice(tokens[1].length).trim();
      }
    }
    if (!goal) {
      const armed = service.arm(sessionId, { durationMinutes });
      return {
        kind: "success",
        text: `Persistent Mode armed (budget: ${formatDurationMs(armed.budgetMs, { showSeconds: false })}, max turns: ${armed.maxTurns}). Send your goal prompt now to begin.`
      };
    }
    const started2 = service.start(sessionId, { durationMinutes, goal });
    void controller.wakeAgentWithGoal(sessionId, goal);
    return {
      kind: "success",
      text: `Persistent Mode started (budget: ${formatDurationMs(started2.budgetMs, { showSeconds: false })}, max turns: ${started2.maxTurns}). Autonomous execution initiated.`
    };
  }
  const shorthandDuration = parseDurationMinutes(first, service.getConfig().maxDurationMinutes);
  if (shorthandDuration !== null) {
    if (!rest) {
      const armed = service.arm(sessionId, { durationMinutes: shorthandDuration });
      return {
        kind: "success",
        text: `Persistent Mode armed (budget: ${formatDurationMs(armed.budgetMs, { showSeconds: false })}). Send your goal prompt to start.`
      };
    }
    const started2 = service.start(sessionId, { durationMinutes: shorthandDuration, goal: rest });
    void controller.wakeAgentWithGoal(sessionId, rest);
    return {
      kind: "success",
      text: `Persistent Mode started (budget: ${formatDurationMs(started2.budgetMs, { showSeconds: false })}). Autonomous execution initiated.`
    };
  }
  const started = service.start(sessionId, { goal: trimmed });
  void controller.wakeAgentWithGoal(sessionId, trimmed);
  return {
    kind: "success",
    text: `Persistent Mode started (budget: ${formatDurationMs(started.budgetMs, { showSeconds: false })}). Autonomous execution initiated.`
  };
}
function registerPersistentCommand(ctx, service, controller) {
  const disposePersistent = ctx.commands.register({
    name: "persistent",
    description: "Control GPT-6.3a style Persistent Mode & Codex Ultra Mode (start, on, ultra, pause, resume, extend, status, stop)",
    input: { hint: "start [duration] [goal] | on [duration] | ultra [on|off] | pause | resume | status | stop" },
    handler: async ({ agent, rawInput, signal }) => {
      signal.throwIfAborted();
      return executePersistentCommand(service, controller, agent.id, rawInput);
    }
  });
  const disposeUltra = ctx.commands.register({
    name: "ultra",
    description: "Toggle Codex-style Ultra Mode (xhigh/top reasoning + proactive parallel subagent orchestration)",
    input: { hint: "on | off | status" },
    handler: async ({ agent, rawInput, signal }) => {
      signal.throwIfAborted();
      return executeUltraCommand(service, agent.id, rawInput);
    }
  });
  return () => {
    disposeUltra();
    disposePersistent();
  };
}

// src/server/http-bridge.ts
import { z } from "zod";
var API_PREFIX = "/api/plugins/persistent-mode";
var MAX_BODY_BYTES = 64 * 1024;
var SSE_HEARTBEAT_MS = 25e3;
var ArmSchema = z.object({
  durationMinutes: z.number().finite().positive().max(1440).optional(),
  maxTurns: z.number().int().min(1).max(500).optional(),
  requireSelfAudit: z.boolean().optional()
});
var StartSchema = ArmSchema.extend({
  goal: z.string().max(16e3).optional(),
  wake: z.boolean().optional()
});
var ExtendSchema = z.object({
  addMinutes: z.number().finite().nonnegative().max(1440).optional(),
  addTurns: z.number().int().nonnegative().max(500).optional()
});
var SteerSchema = z.object({
  instruction: z.string().trim().min(1).max(16e3),
  dispatch: z.boolean().optional()
});
var PauseSchema = z.object({
  reason: z.string().max(500).optional(),
  abortTurn: z.boolean().optional()
});
var StopSchema = z.object({
  reason: z.string().max(500).optional(),
  abortTurn: z.boolean().optional()
});
var ResumeSchema = z.object({
  wake: z.boolean().optional()
});
var UltraSchema = z.object({
  enabled: z.boolean(),
  effort: z.string().trim().min(1).max(32).optional()
});
var ConfigPatchSchema = z.object({
  defaultDurationMinutes: z.number().finite().min(1).max(1440).optional(),
  maxDurationMinutes: z.number().finite().min(1).max(1440).optional(),
  maxTurns: z.number().int().min(1).max(500).optional(),
  wrapUpLeadMinutes: z.number().finite().min(1).max(180).optional(),
  wrapUpLeadRatio: z.number().finite().min(0.05).max(0.45).optional(),
  requireSelfAudit: z.boolean().optional(),
  cooldownMs: z.number().int().min(250).max(6e4).optional(),
  maxConsecutiveErrors: z.number().int().min(1).max(20).optional(),
  maxStagnantTurns: z.number().int().min(2).max(20).optional(),
  baseRetryDelayMs: z.number().int().min(500).max(6e4).optional(),
  maxRetryDelayMs: z.number().int().min(500).max(6e5).optional(),
  resumeOnStartup: z.boolean().optional(),
  enableBrowserNotifications: z.boolean().optional(),
  reset: z.boolean().optional()
});
function sendJson(res, status, payload) {
  if (res.writableEnded) return;
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}
async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      throw new BodyError(413, "Request body too large");
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new BodyError(400, "Malformed JSON body");
  }
}
var BodyError = class extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
  status;
};
function validateSessionId(raw) {
  let decoded;
  try {
    decoded = decodeURIComponent(raw).trim();
  } catch {
    return null;
  }
  if (!decoded || decoded.length > 256 || decoded.includes("\0")) return null;
  return decoded;
}
function mountPersistentHttpBridge(webServer, service, controller) {
  const sseClients = /* @__PURE__ */ new Set();
  const writeSse = (res, event) => {
    if (res.writableEnded || res.destroyed) return;
    res.write(`data: ${JSON.stringify(event)}

`);
  };
  const unsubscribeService = service.subscribe((event) => {
    for (const client of sseClients) {
      if (event.type === "state" && client.sessionIdFilter !== void 0 && client.sessionIdFilter !== event.sessionId) {
        continue;
      }
      writeSse(client.res, event);
    }
  });
  const handleRequest = async (req, res) => {
    const method = (req.method ?? "GET").toUpperCase();
    const url = new URL(req.url ?? "/", "http://localhost");
    const pathname = url.pathname;
    const subPath = pathname.startsWith(API_PREFIX) ? pathname.slice(API_PREFIX.length) || "/" : pathname;
    try {
      if (method === "GET" && subPath === "/events") {
        const filterParam = url.searchParams.get("sessionId");
        const sessionIdFilter = filterParam ? validateSessionId(filterParam) ?? void 0 : void 0;
        res.writeHead(200, {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no"
        });
        const heartbeat = setInterval(() => {
          writeSse(res, { type: "heartbeat", serverTime: Date.now() });
        }, SSE_HEARTBEAT_MS);
        if (typeof heartbeat.unref === "function") heartbeat.unref();
        const client = {
          res,
          sessionIdFilter,
          cleanup: () => {
            clearInterval(heartbeat);
            sseClients.delete(client);
          }
        };
        sseClients.add(client);
        req.on("close", client.cleanup);
        res.on("close", client.cleanup);
        writeSse(res, {
          type: "config",
          config: service.getConfig(),
          serverTime: Date.now()
        });
        if (sessionIdFilter) {
          writeSse(res, {
            type: "state",
            sessionId: sessionIdFilter,
            state: service.getState(sessionIdFilter),
            serverTime: Date.now()
          });
        }
        return;
      }
      if (method === "GET" && subPath === "/config") {
        sendJson(res, 200, { config: service.getConfig(), serverTime: Date.now() });
        return;
      }
      if (method === "PUT" && subPath === "/config") {
        const body = await readJsonBody(req);
        const parsed = ConfigPatchSchema.safeParse(body);
        if (!parsed.success) {
          sendJson(res, 400, { error: "Invalid config payload", details: parsed.error.issues });
          return;
        }
        const config = parsed.data.reset ? service.resetConfig() : service.updateConfig(parsed.data);
        sendJson(res, 200, { config, serverTime: Date.now() });
        return;
      }
      if (method === "GET" && subPath === "/sessions") {
        const activeOnly = url.searchParams.get("active") === "true";
        const sessions = activeOnly ? service.listActiveSessions() : service.listSessions();
        sendJson(res, 200, { sessions, serverTime: Date.now() });
        return;
      }
      const sessionMatch = /^\/sessions\/([^/]+)(?:\/([^/]+))?$/.exec(subPath);
      if (sessionMatch) {
        const sessionId = validateSessionId(sessionMatch[1]);
        const action = sessionMatch[2];
        if (!sessionId) {
          sendJson(res, 400, { error: "Invalid sessionId" });
          return;
        }
        if (method === "GET" && !action) {
          const state = service.getState(sessionId);
          const clock = service.getClockSnapshot(sessionId);
          sendJson(res, 200, { state, clock, serverTime: Date.now() });
          return;
        }
        if (method === "POST" && action === "arm") {
          const parsed = ArmSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: "Invalid arm payload", details: parsed.error.issues });
            return;
          }
          const state = service.arm(sessionId, parsed.data);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }
        if (method === "POST" && action === "start") {
          const parsed = StartSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: "Invalid start payload", details: parsed.error.issues });
            return;
          }
          const state = service.start(sessionId, parsed.data);
          if (parsed.data.wake !== false && state.goal) {
            void controller.wakeAgentWithGoal(sessionId, state.goal);
          }
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }
        if (method === "POST" && action === "pause") {
          const parsed = PauseSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: "Invalid pause payload", details: parsed.error.issues });
            return;
          }
          if (parsed.data.abortTurn) {
            controller.cancelActiveTurn(sessionId, true);
          } else {
            controller.cancelScheduled(sessionId);
          }
          const state = service.pause(sessionId, parsed.data.reason);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }
        if (method === "POST" && action === "resume") {
          const parsed = ResumeSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: "Invalid resume payload", details: parsed.error.issues });
            return;
          }
          const state = service.resume(sessionId);
          if (parsed.data.wake !== false) {
            void controller.wakeAgentForResume(sessionId);
          }
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }
        if (method === "POST" && action === "extend") {
          const parsed = ExtendSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: "Invalid extend payload", details: parsed.error.issues });
            return;
          }
          const state = service.extend(sessionId, parsed.data);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }
        if (method === "POST" && action === "steer") {
          const parsed = SteerSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: "Invalid steer payload", details: parsed.error.issues });
            return;
          }
          const state = service.steer(sessionId, parsed.data.instruction, "ui");
          if (parsed.data.dispatch !== false) {
            void controller.steerAgent(sessionId, parsed.data.instruction);
          }
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }
        if (method === "POST" && action === "stop") {
          const parsed = StopSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: "Invalid stop payload", details: parsed.error.issues });
            return;
          }
          if (parsed.data.abortTurn) {
            controller.cancelActiveTurn(sessionId, false);
          } else {
            controller.cancelScheduled(sessionId);
          }
          const state = service.stop(sessionId, parsed.data.reason);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }
        if (method === "POST" && action === "dismiss") {
          controller.cancelScheduled(sessionId);
          const state = service.dismiss(sessionId);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }
        if (method === "POST" && action === "ultra") {
          const parsed = UltraSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: "Invalid ultra payload", details: parsed.error.issues });
            return;
          }
          const state = service.setUltraMode(sessionId, parsed.data.enabled, parsed.data.effort);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }
        if (method === "POST" && action === "compact") {
          if (typeof controller.compactSession !== "function") {
            sendJson(res, 200, {
              ok: false,
              compacted: false,
              message: "Compaction service is not available on this host.",
              serverTime: Date.now()
            });
            return;
          }
          const result = await controller.compactSession(sessionId);
          sendJson(res, 200, { ...result, serverTime: Date.now() });
          return;
        }
      }
      sendJson(res, 404, { error: `Unknown persistent-mode route: ${method} ${subPath}` });
    } catch (error) {
      if (error instanceof BodyError) {
        sendJson(res, error.status, { error: error.message });
        return;
      }
      const message = error instanceof Error ? error.message : String(error);
      sendJson(res, 400, { error: message });
    }
  };
  const disposeRoute = webServer.register({
    kind: "prefix",
    path: API_PREFIX,
    handler: handleRequest
  });
  return () => {
    unsubscribeService();
    for (const client of [...sseClients]) {
      client.cleanup();
      if (!client.res.writableEnded) {
        client.res.end();
      }
    }
    sseClients.clear();
    disposeRoute();
  };
}

// src/server/loop-driver.ts
import { createUserMessage } from "@deepseek-ai/dsh-llm";
function extractPlainText(blocks) {
  const parts = [];
  for (const block of blocks) {
    if (block.type === "text" && typeof block.text === "string") {
      parts.push(block.text);
    }
  }
  return parts.join("\n").trim();
}
function compactArgsSignature(rawArgs) {
  return rawArgs.replace(/\s+/g, " ").trim().slice(0, 120);
}
async function waitForAgentIdle(agent, signal, timeoutMs = 5e3) {
  const getStatus = () => agent.status;
  if (signal.aborted) return false;
  if (getStatus() === "idle") return true;
  const deadline = Date.now() + timeoutMs;
  if (typeof agent.whenIdle === "function") {
    const abortPromise = new Promise((resolve) => {
      if (signal.aborted) {
        resolve("aborted");
        return;
      }
      signal.addEventListener("abort", () => resolve("aborted"), { once: true });
    });
    let timer;
    const timeoutPromise = new Promise((resolve) => {
      timer = setTimeout(() => resolve("timeout"), timeoutMs);
    });
    try {
      const outcome = await Promise.race([
        agent.whenIdle().then(() => "idle"),
        abortPromise,
        timeoutPromise
      ]);
      if (outcome !== "idle" || signal.aborted) return false;
      if (getStatus() === "idle") return true;
    } catch {
      return false;
    } finally {
      if (timer !== void 0) clearTimeout(timer);
    }
  }
  while (!signal.aborted && Date.now() < deadline) {
    if (getStatus() === "idle") return true;
    await new Promise((resolve) => {
      const t = setTimeout(resolve, 10);
      signal.addEventListener("abort", () => {
        clearTimeout(t);
        resolve();
      }, { once: true });
    });
  }
  return !signal.aborted && getStatus() === "idle";
}
function attachPersistentLoopDriver(ctx, service) {
  const trackers = /* @__PURE__ */ new Map();
  const schedules = /* @__PURE__ */ new Map();
  let disposed = false;
  const logger = typeof ctx.logger === "function" ? ctx.logger("persistent-mode") : ctx.logger;
  function createTracker() {
    return {
      assistantText: "",
      toolSignatures: [],
      hadCheckpoint: false,
      hadSuccessfulToolMutation: false,
      callNamesById: /* @__PURE__ */ new Map()
    };
  }
  function getTracker(sessionId) {
    let tracker = trackers.get(sessionId);
    if (!tracker) {
      tracker = createTracker();
      trackers.set(sessionId, tracker);
    }
    return tracker;
  }
  function cancelScheduled(sessionId) {
    const pending = schedules.get(sessionId);
    if (!pending) return;
    clearTimeout(pending.timer);
    pending.controller.abort();
    schedules.delete(sessionId);
  }
  function resolveAgent(sessionId) {
    try {
      return ctx.agents.get(sessionId);
    } catch {
      return void 0;
    }
  }
  function runWithoutInitiator(fn) {
    if (typeof ctx.agents.withoutInitiator === "function") {
      return ctx.agents.withoutInitiator(fn);
    }
    return fn();
  }
  function hasCompetingHumanQueue(agent) {
    const nextTurn = agent.inbox?.nextTurn;
    if (!Array.isArray(nextTurn)) return false;
    return nextTurn.some((msg) => msg.source?.kind !== "persistent-mode");
  }
  async function dispatchFollowup(sessionId, text, reason, signal, expectedStatuses) {
    if (disposed || signal.aborted) return false;
    const agent = resolveAgent(sessionId);
    if (!agent) return false;
    const isIdle = await waitForAgentIdle(agent, signal);
    if (!isIdle || disposed || signal.aborted) return false;
    if (resolveAgent(sessionId) !== agent) return false;
    const latest = service.getState(sessionId);
    if (!expectedStatuses.includes(latest.status)) return false;
    if (hasCompetingHumanQueue(agent)) return false;
    if (latest.status === "recovering") {
      service.markRecoveryDispatched(sessionId);
    }
    const message = createUserMessage({
      content: [{ type: "text", text }],
      source: {
        kind: "persistent-mode",
        round: latest.turnCount + 1,
        reason
      }
    });
    try {
      runWithoutInitiator(() => {
        agent.followup(message);
      });
      return true;
    } catch (error) {
      logger?.warn?.(`Failed to queue persistent followup for "${sessionId}": ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }
  async function tryCompactionIfAvailable(agent) {
    try {
      const compaction = ctx.get?.("compaction");
      if (compaction && typeof compaction.compact === "function") {
        await compaction.compact(agent);
        return true;
      }
    } catch (error) {
      logger?.warn?.(`Compaction attempt failed during persistent recovery: ${error instanceof Error ? error.message : String(error)}`);
    }
    return false;
  }
  function scheduleContinuation(sessionId, delayMs, runner) {
    cancelScheduled(sessionId);
    if (disposed) return;
    const controller2 = new AbortController();
    const boundedDelay = Math.max(0, Math.round(delayMs));
    const timer = setTimeout(() => {
      if (schedules.get(sessionId)?.controller === controller2) {
        schedules.delete(sessionId);
      }
      if (disposed || controller2.signal.aborted) return;
      void runWithoutInitiator(() => runner(controller2.signal)).catch((error) => {
        logger?.warn?.(`Persistent scheduler error for "${sessionId}": ${error instanceof Error ? error.message : String(error)}`);
      });
    }, boundedDelay);
    if (typeof timer.unref === "function") {
      timer.unref();
    }
    schedules.set(sessionId, { timer, controller: controller2 });
  }
  const disposeSection = ctx.systemPrompt.section({
    name: "persistent-mode:protocol",
    order: 2450,
    // Immediately after TOOL_GOAL (2400)
    interpolate: false,
    text: (context) => {
      const sessionId = context.session?.id ?? context.agent?.id;
      if (!sessionId || !service.isSessionPromptEnabled(sessionId)) return "";
      return buildStaticProtocolPrompt();
    }
  });
  const disposeUltraSection = ctx.systemPrompt.section({
    name: "persistent-mode:ultra-subagents",
    order: 2455,
    interpolate: false,
    text: (context) => {
      const sessionId = context.session?.id ?? context.agent?.id;
      if (!sessionId || !service.isUltraActive(sessionId)) return "";
      return buildUltraSubagentProtocolPrompt();
    }
  });
  const disposeContext = ctx.systemPrompt.context({
    name: "persistent-mode:telemetry",
    order: 130,
    interpolate: false,
    required: true,
    text: (context) => {
      const sessionId = context.session?.id ?? context.agent?.id;
      if (!sessionId || !service.isSessionPromptEnabled(sessionId)) return "";
      const state = service.getState(sessionId);
      const clock = service.getClockSnapshot(sessionId);
      return buildDynamicTelemetryContext(state, clock);
    }
  });
  const disposeSessionListener = ctx.on("session/event", (session, event) => {
    if (disposed) return;
    const sessionId = session.id;
    switch (event.type) {
      case "turn/start":
        cancelScheduled(sessionId);
        trackers.set(sessionId, createTracker());
        return;
      case "user/message": {
        const sourceKind = event.data.source?.kind;
        if (sourceKind === "user") {
          cancelScheduled(sessionId);
          const text = extractPlainText(event.data.content);
          service.onUserMessage(sessionId, text);
        }
        return;
      }
      case "assistant/message": {
        const tracker = getTracker(sessionId);
        const text = extractPlainText(event.data.message.content);
        if (text) {
          tracker.assistantText = tracker.assistantText ? `${tracker.assistantText}
${text}` : text;
        }
        return;
      }
      case "tool/call": {
        const tracker = getTracker(sessionId);
        const toolName = event.data.name;
        tracker.callNamesById.set(event.data.callId, toolName);
        if (toolName === "persistent_checkpoint") {
          tracker.hadCheckpoint = true;
        }
        if (toolName !== "persistent_clock") {
          tracker.toolSignatures.push(`${toolName}:${compactArgsSignature(event.data.arguments)}`);
        }
        return;
      }
      case "tool/result": {
        const tracker = getTracker(sessionId);
        const toolName = tracker.callNamesById.get(event.data.message.toolCallId);
        if (!event.data.message.isError && toolName !== "persistent_clock") {
          tracker.hadSuccessfulToolMutation = true;
        }
        return;
      }
      case "turn/end": {
        const tracker = trackers.get(sessionId) ?? createTracker();
        trackers.delete(sessionId);
        const observation = {
          assistantText: tracker.assistantText,
          toolSignatures: tracker.toolSignatures,
          hadCheckpoint: tracker.hadCheckpoint,
          hadSuccessfulToolMutation: tracker.hadSuccessfulToolMutation
        };
        const hasCompaction = Boolean(ctx.get?.("compaction"));
        const decision = service.evaluateTurnEnd(sessionId, event.data.reason, observation, {
          compactionAvailable: hasCompaction
        });
        if (decision.action === "continue") {
          scheduleContinuation(sessionId, decision.delayMs, async (signal) => {
            const state = service.getState(sessionId);
            const clock = service.getClockSnapshot(sessionId);
            const kind = clock.phase === "auditing" ? "auditing" : clock.phase === "wrapping_up" ? "wrapping_up" : "working";
            const text = buildContinuationMessage(state, clock, {
              kind,
              stagnationWarning: decision.stagnationWarning
            });
            await dispatchFollowup(sessionId, text, "continuation", signal, ["running"]);
          });
        } else if (decision.action === "continue_truncation") {
          scheduleContinuation(sessionId, decision.delayMs, async (signal) => {
            const state = service.getState(sessionId);
            const clock = service.getClockSnapshot(sessionId);
            const text = buildContinuationMessage(state, clock, { kind: "truncation" });
            await dispatchFollowup(sessionId, text, "truncation", signal, ["running"]);
          });
        } else if (decision.action === "retry_after_backoff") {
          scheduleContinuation(sessionId, decision.delayMs, async (signal) => {
            const state = service.getState(sessionId);
            const clock = service.getClockSnapshot(sessionId);
            const text = buildContinuationMessage(state, clock, {
              kind: "recovery",
              recoveryReason: decision.reason
            });
            await dispatchFollowup(sessionId, text, "recovery", signal, ["recovering", "running"]);
          });
        } else if (decision.action === "compact_and_continue") {
          scheduleContinuation(sessionId, decision.delayMs, async (signal) => {
            const agent = resolveAgent(sessionId);
            if (!agent || signal.aborted) return;
            const idle = await waitForAgentIdle(agent, signal);
            if (!idle || signal.aborted) return;
            await tryCompactionIfAvailable(agent);
            const state = service.getState(sessionId);
            const clock = service.getClockSnapshot(sessionId);
            const text = buildContinuationMessage(state, clock, {
              kind: "recovery",
              recoveryReason: "context compacted after length limit"
            });
            await dispatchFollowup(sessionId, text, "recovery", signal, ["running", "recovering"]);
          });
        }
        return;
      }
      default:
        return;
    }
  });
  const disposeAgentDisposed = ctx.on("agent/disposed", ({ agent }) => {
    cancelScheduled(agent.id);
    trackers.delete(agent.id);
  });
  const disposeServiceSub = service.subscribe((evt) => {
    if (evt.type !== "state") return;
    if (evt.state.status !== "running" && evt.state.status !== "recovering") {
      cancelScheduled(evt.sessionId);
    }
  });
  const controller = {
    async wakeAgentWithGoal(sessionId, goal) {
      const state = service.getState(sessionId);
      const clock = service.getClockSnapshot(sessionId);
      const text = [
        `[Persistent Mode Activated \xB7 Budget: ${clock.remainingHuman} \xB7 Max Turns: ${clock.maxTurns}]`,
        goal,
        "Work autonomously end-to-end. Use `persistent_clock` to pace your budget, `persistent_checkpoint` to log milestones, `persistent_need_input` only for genuine human blockers, and `persistent_finish` once all requirements are empirically verified."
      ].join("\n\n");
      const ac = new AbortController();
      return dispatchFollowup(sessionId, text, "start", ac.signal, ["running"]);
    },
    async wakeAgentForResume(sessionId) {
      const state = service.getState(sessionId);
      const clock = service.getClockSnapshot(sessionId);
      const kind = clock.phase === "auditing" ? "auditing" : clock.phase === "wrapping_up" ? "wrapping_up" : "working";
      const text = buildContinuationMessage(state, clock, { kind });
      const ac = new AbortController();
      return dispatchFollowup(sessionId, text, "continuation", ac.signal, ["running"]);
    },
    async steerAgent(sessionId, instruction) {
      const agent = resolveAgent(sessionId);
      if (!agent) return false;
      const state = service.getState(sessionId);
      const message = createUserMessage({
        content: [{
          type: "text",
          text: `[Persistent Mode Steering Directive]
${instruction}`
        }],
        source: {
          kind: "persistent-mode",
          round: state.turnCount + 1,
          reason: "steer"
        }
      });
      try {
        runWithoutInitiator(() => {
          if (agent.status === "running" && typeof agent.steer === "function") {
            agent.steer(message);
          } else {
            agent.followup(message);
          }
        });
        return true;
      } catch {
        return false;
      }
    },
    async compactSession(sessionId) {
      const agent = resolveAgent(sessionId);
      if (!agent) {
        return { ok: false, compacted: false, message: "No active agent for this session yet." };
      }
      if (agent.status === "running") {
        return { ok: false, compacted: false, message: "Agent is currently running; wait until idle before compacting." };
      }
      const compaction = ctx.get?.("compaction");
      if (!compaction || typeof compaction.compactNow !== "function" && typeof compaction.compact !== "function") {
        return { ok: false, compacted: false, message: "Compaction service is not enabled on this host." };
      }
      try {
        if (typeof compaction.compactNow === "function") {
          const ac = new AbortController();
          const result = await compaction.compactNow(agent, ac.signal);
          if (result === null) {
            return { ok: true, compacted: false, message: "No compactable history yet." };
          }
          const shadowedCount = Array.isArray(result.shadowedSeqs) ? result.shadowedSeqs.length : void 0;
          const shadowedTokens = typeof result.shadowedTokenCount === "number" ? result.shadowedTokenCount : void 0;
          return {
            ok: true,
            compacted: true,
            shadowedCount,
            shadowedTokens,
            message: shadowedCount !== void 0 && shadowedTokens !== void 0 ? `Compacted ${shadowedCount} items (~${Math.round(shadowedTokens)} tokens)` : "Context compacted."
          };
        }
        await compaction.compact(agent);
        return { ok: true, compacted: true, message: "Context compacted." };
      } catch (error) {
        const code = error?.code;
        if (code === "busy") {
          return { ok: false, compacted: false, message: "Compaction busy or agent not idle." };
        }
        return {
          ok: false,
          compacted: false,
          message: error instanceof Error ? error.message : String(error)
        };
      }
    },
    cancelActiveTurn(sessionId, keepInbox = true) {
      cancelScheduled(sessionId);
      const agent = resolveAgent(sessionId);
      if (agent && agent.status === "running" && typeof agent.cancel === "function") {
        try {
          agent.cancel({ kind: "user" }, { keepInbox });
        } catch {
        }
      }
    },
    cancelScheduled,
    dispose() {
      disposed = true;
      for (const sessionId of [...schedules.keys()]) {
        cancelScheduled(sessionId);
      }
      trackers.clear();
      disposeServiceSub();
      disposeAgentDisposed();
      disposeSessionListener();
      disposeContext();
      disposeUltraSection();
      disposeSection();
    }
  };
  return controller;
}

// src/server/service.ts
import { randomUUID } from "crypto";

// src/server/error-classifier.ts
function parseRetryAfterMs(value) {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return value;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    const numeric = Number(trimmed);
    if (Number.isFinite(numeric) && numeric > 0) {
      return Math.round(numeric * 1e3);
    }
    const parsedDate = Date.parse(trimmed);
    if (!Number.isNaN(parsedDate)) {
      const delta = parsedDate - Date.now();
      if (delta > 0) return delta;
    }
  }
  return void 0;
}
function extractRetryAfterFromText(message) {
  const secMatch = /retry[\s-]*after[:\s]+(\d+(?:\.\d+)?)\s*(s|sec|secs|seconds|ms)?/i.exec(message);
  if (secMatch) {
    const raw = Number(secMatch[1]);
    const unit = (secMatch[2] ?? "s").toLowerCase();
    if (Number.isFinite(raw) && raw > 0) {
      return unit === "ms" ? Math.round(raw) : Math.round(raw * 1e3);
    }
  }
  return void 0;
}
function classifyErrorObject(error) {
  const errObj = typeof error === "object" && error !== null ? error : {};
  const message = typeof errObj.message === "string" ? errObj.message : typeof error === "string" ? error : String(error ?? "Unknown error");
  const code = typeof errObj.code === "string" ? errObj.code : "";
  const status = typeof errObj.status === "number" ? errObj.status : typeof errObj.statusCode === "number" ? errObj.statusCode : void 0;
  const combined = `${code} ${message}`.toLowerCase();
  if (errObj.name === "AbortError" || combined.includes("aborted by user") || combined.includes("user_cancelled")) {
    return { category: "user_abort", recoverable: false, summary: "Cancelled by user" };
  }
  if (combined.includes("context_length_exceeded") || combined.includes("maximum context length") || combined.includes("prompt is too long") || combined.includes("context window") || combined.includes("too many tokens")) {
    return {
      category: "context_overflow",
      recoverable: true,
      summary: `Context length exceeded: ${message}`
    };
  }
  if (status === 401 || status === 402 || status === 403 || status === 404 || combined.includes("invalid_api_key") || combined.includes("invalid api key") || combined.includes("unauthorized") || combined.includes("authentication failed") || combined.includes("insufficient_quota") || combined.includes("insufficient balance") || combined.includes("billing") || combined.includes("payment required") || combined.includes("account balance") || combined.includes("model_not_found") || combined.includes("model not found")) {
    return {
      category: "permanent",
      recoverable: false,
      summary: `Permanent provider error (${status ?? (code || "fatal")}): ${message}`
    };
  }
  if (status === 429 || combined.includes("rate_limit") || combined.includes("rate limit") || combined.includes("too many requests") || combined.includes("429")) {
    const retryAfterMs = (typeof errObj.providerRetryAfterMs === "number" && errObj.providerRetryAfterMs > 0 ? errObj.providerRetryAfterMs : void 0) ?? (typeof errObj.retryAfterMs === "number" && errObj.retryAfterMs > 0 ? errObj.retryAfterMs : void 0) ?? parseRetryAfterMs(errObj.retryAfter) ?? extractRetryAfterFromText(message);
    return {
      category: "rate_limit",
      recoverable: true,
      retryAfterMs,
      summary: `Rate limited (429): ${message}`
    };
  }
  if (status !== void 0 && status >= 500 && status <= 599 || errObj.retryable === true || combined.includes("timeout") || combined.includes("timed out") || combined.includes("etimedout") || combined.includes("econnreset") || combined.includes("econnrefused") || combined.includes("enotfound") || combined.includes("socket hang up") || combined.includes("fetch failed") || combined.includes("network error") || combined.includes("overloaded") || combined.includes("service unavailable") || combined.includes("bad gateway") || combined.includes("gateway timeout") || combined.includes("internal server error") || combined.includes("stream closed")) {
    return {
      category: "transient",
      recoverable: true,
      summary: `Transient failure (${status ?? (code || "network")}): ${message}`
    };
  }
  if (status === 400) {
    return {
      category: "permanent",
      recoverable: false,
      summary: `Bad request (400): ${message}`
    };
  }
  return {
    category: "transient",
    recoverable: true,
    summary: message
  };
}
function classifyTurnEndReason(reason) {
  const r = typeof reason === "object" && reason !== null ? reason : {};
  switch (r.kind) {
    case "completed":
      return { category: "completed", recoverable: false, summary: "Turn completed" };
    case "max-tokens":
      return {
        category: "truncation",
        recoverable: true,
        summary: "Output truncated by max-tokens ceiling"
      };
    case "aborted": {
      const cancelKind = r.reason?.kind;
      if (cancelKind === "disposed") {
        return { category: "disposed", recoverable: false, summary: "Agent disposed" };
      }
      return {
        category: "user_abort",
        recoverable: false,
        summary: `Turn aborted (${cancelKind ?? "user"})`
      };
    }
    case "error":
      return classifyErrorObject(r.error);
    case "interrupted":
      return {
        category: "transient",
        recoverable: true,
        summary: "Turn interrupted unexpectedly"
      };
    default:
      return {
        category: "other",
        recoverable: false,
        summary: `Turn ended (${String(r.kind ?? "unknown")})`
      };
  }
}
function computeBackoffDelayMs(options) {
  const attempt = Math.max(1, options.attempt);
  const exp = Math.min(options.maxDelayMs, options.baseDelayMs * Math.pow(2, attempt - 1));
  const rand = options.random ?? Math.random;
  const jittered = Math.round(exp * (0.85 + rand() * 0.3));
  const bounded = Math.min(options.maxDelayMs, Math.max(500, jittered));
  if (options.retryAfterMs !== void 0 && options.retryAfterMs > 0) {
    return Math.min(options.maxDelayMs, Math.max(bounded, options.retryAfterMs));
  }
  return bounded;
}

// src/server/stagnation.ts
import { createHash } from "crypto";
function normalizeProgressText(text) {
  return text.toLowerCase().replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/g, "<uuid>").replace(/\d{4}-\d{2}-\d{2}[t ]\d{2}:\d{2}:\d{2}(?:\.\d+)?z?/g, "<ts>").replace(/\b\d+(?:h|m|s|ms|%)\b/g, "<dur>").replace(/\s+/g, " ").trim().slice(0, 600);
}
function computeTurnFingerprint(observation) {
  const normalizedText = normalizeProgressText(observation.assistantText);
  const tools = [...observation.toolSignatures].sort().join("|");
  const payload = `${tools}::${normalizedText}`;
  return createHash("sha256").update(payload).digest("hex").slice(0, 16);
}
function evaluateStagnation(options) {
  const { previousFingerprint, currentCount, maxStagnantTurns, observation } = options;
  const fingerprint = computeTurnFingerprint(observation);
  if (observation.hadCheckpoint || observation.hadSuccessfulToolMutation) {
    return {
      fingerprint,
      nextStagnationCount: 0,
      shouldWarn: false,
      shouldTrip: false
    };
  }
  const isEmptyTurn = observation.assistantText.trim().length === 0 && observation.toolSignatures.length === 0;
  const isRepeated = previousFingerprint !== void 0 && previousFingerprint === fingerprint;
  const noToolsUsed = observation.toolSignatures.length === 0;
  if (isEmptyTurn || isRepeated) {
    const nextCount2 = currentCount + 1;
    return {
      fingerprint,
      nextStagnationCount: nextCount2,
      shouldWarn: nextCount2 >= Math.max(1, maxStagnantTurns - 1) && nextCount2 < maxStagnantTurns,
      shouldTrip: nextCount2 >= maxStagnantTurns
    };
  }
  const nextCount = noToolsUsed && currentCount > 0 ? currentCount + 1 : 0;
  return {
    fingerprint,
    nextStagnationCount: nextCount,
    shouldWarn: nextCount >= Math.max(1, maxStagnantTurns - 1) && nextCount < maxStagnantTurns,
    shouldTrip: nextCount >= maxStagnantTurns
  };
}

// src/server/storage.ts
import { createHash as createHash2 } from "crypto";
import { mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "fs";
import { homedir } from "os";
import { join } from "path";
function resolveDefaultStateDir() {
  return join(homedir(), ".dsh", "persistent-mode");
}
function sanitizeSessionId(sessionId) {
  const safePrefix = sessionId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 48) || "session";
  const digest = createHash2("sha256").update(sessionId).digest("hex").slice(0, 12);
  return `${safePrefix}-${digest}`;
}
function atomicWriteJson(filePath, data) {
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  const payload = JSON.stringify(data, null, 2);
  writeFileSync(tmpPath, payload, "utf8");
  try {
    renameSync(tmpPath, filePath);
  } catch (error) {
    try {
      unlinkSync(tmpPath);
    } catch {
    }
    throw error;
  }
}
var PersistentStorage = class {
  rootDir;
  sessionsDir;
  configPath;
  constructor(stateDir) {
    this.rootDir = stateDir && stateDir.trim().length > 0 ? stateDir : resolveDefaultStateDir();
    this.sessionsDir = join(this.rootDir, "sessions");
    this.configPath = join(this.rootDir, "config.json");
  }
  ensureDirs() {
    mkdirSync(this.sessionsDir, { recursive: true });
  }
  loadConfigOverride() {
    try {
      const raw = readFileSync(this.configPath, "utf8");
      const parsed = JSON.parse(raw);
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        return void 0;
      }
      return parsed;
    } catch {
      return void 0;
    }
  }
  saveConfigOverride(config) {
    this.ensureDirs();
    atomicWriteJson(this.configPath, config);
  }
  loadAllSessions() {
    try {
      const files = readdirSync(this.sessionsDir).filter((file) => file.endsWith(".json"));
      const sessions = [];
      for (const file of files) {
        try {
          const raw = readFileSync(join(this.sessionsDir, file), "utf8");
          const parsed = JSON.parse(raw);
          if (typeof parsed === "object" && parsed !== null && typeof parsed.sessionId === "string" && typeof parsed.status === "string") {
            sessions.push(parsed);
          }
        } catch {
        }
      }
      return sessions;
    } catch {
      return [];
    }
  }
  saveSession(state) {
    this.ensureDirs();
    const target = join(this.sessionsDir, `${sanitizeSessionId(state.sessionId)}.json`);
    atomicWriteJson(target, state);
  }
  deleteSession(sessionId) {
    const target = join(this.sessionsDir, `${sanitizeSessionId(sessionId)}.json`);
    try {
      unlinkSync(target);
    } catch {
    }
  }
};

// src/server/service.ts
var SELF_AUDIT_INSTRUCTIONS = [
  "SELF-AUDIT GATE TRIGGERED (required before finalizing):",
  "1. Re-read the original goal and every user steering instruction carefully.",
  "2. Verify EVERY claimed requirement with real checks, tests, builds, or file reads \u2014 do not rely on assumptions.",
  "3. Inspect edge cases, regressions, error handling, and leftover temporary artifacts.",
  "4. Fix any gap or imperfection you discover.",
  "5. Once fully verified, call `persistent_finish` again with `auditConfirmed: true` and concrete verification evidence."
].join("\n");
function sanitizeConfig(base, patch) {
  const maxDurationMinutes = patch.maxDurationMinutes !== void 0 ? clampDurationMinutes(patch.maxDurationMinutes, ABSOLUTE_MAX_DURATION_MINUTES) : clampDurationMinutes(base.maxDurationMinutes, ABSOLUTE_MAX_DURATION_MINUTES);
  const defaultDurationMinutes = patch.defaultDurationMinutes !== void 0 ? clampDurationMinutes(patch.defaultDurationMinutes, maxDurationMinutes) : clampDurationMinutes(base.defaultDurationMinutes, maxDurationMinutes);
  const maxTurns = patch.maxTurns !== void 0 && Number.isFinite(patch.maxTurns) ? Math.max(1, Math.min(500, Math.round(patch.maxTurns))) : base.maxTurns;
  const wrapUpLeadMinutes = patch.wrapUpLeadMinutes !== void 0 && Number.isFinite(patch.wrapUpLeadMinutes) ? Math.max(1, Math.min(180, Math.round(patch.wrapUpLeadMinutes))) : base.wrapUpLeadMinutes;
  const wrapUpLeadRatio = patch.wrapUpLeadRatio !== void 0 && Number.isFinite(patch.wrapUpLeadRatio) ? Math.max(0.05, Math.min(0.45, patch.wrapUpLeadRatio)) : base.wrapUpLeadRatio;
  const cooldownMs = patch.cooldownMs !== void 0 && Number.isFinite(patch.cooldownMs) ? Math.max(250, Math.min(6e4, Math.round(patch.cooldownMs))) : base.cooldownMs;
  const maxConsecutiveErrors = patch.maxConsecutiveErrors !== void 0 && Number.isFinite(patch.maxConsecutiveErrors) ? Math.max(1, Math.min(20, Math.round(patch.maxConsecutiveErrors))) : base.maxConsecutiveErrors;
  const maxStagnantTurns = patch.maxStagnantTurns !== void 0 && Number.isFinite(patch.maxStagnantTurns) ? Math.max(2, Math.min(20, Math.round(patch.maxStagnantTurns))) : base.maxStagnantTurns;
  const baseRetryDelayMs = patch.baseRetryDelayMs !== void 0 && Number.isFinite(patch.baseRetryDelayMs) ? Math.max(500, Math.min(6e4, Math.round(patch.baseRetryDelayMs))) : base.baseRetryDelayMs;
  const maxRetryDelayMs = patch.maxRetryDelayMs !== void 0 && Number.isFinite(patch.maxRetryDelayMs) ? Math.max(baseRetryDelayMs, Math.min(6e5, Math.round(patch.maxRetryDelayMs))) : Math.max(baseRetryDelayMs, base.maxRetryDelayMs);
  return {
    defaultDurationMinutes,
    maxDurationMinutes,
    maxTurns,
    wrapUpLeadMinutes,
    wrapUpLeadRatio,
    requireSelfAudit: patch.requireSelfAudit ?? base.requireSelfAudit,
    cooldownMs,
    maxConsecutiveErrors,
    maxStagnantTurns,
    baseRetryDelayMs,
    maxRetryDelayMs,
    resumeOnStartup: patch.resumeOnStartup ?? base.resumeOnStartup,
    enableBrowserNotifications: patch.enableBrowserNotifications ?? base.enableBrowserNotifications,
    stateDir: patch.stateDir ?? base.stateDir
  };
}
var PersistentModeService = class {
  config;
  now;
  random;
  storage;
  onHardDeadline;
  sessions = /* @__PURE__ */ new Map();
  deadlineTimers = /* @__PURE__ */ new Map();
  listeners = /* @__PURE__ */ new Set();
  compactedThisRun = /* @__PURE__ */ new Set();
  disposed = false;
  constructor(options = {}) {
    this.now = options.now ?? (() => Date.now());
    this.random = options.random ?? Math.random;
    this.onHardDeadline = options.onHardDeadline;
    const initialConfig = sanitizeConfig(DEFAULT_PERSISTENT_CONFIG, options.config ?? {});
    this.storage = options.storage === null ? null : options.storage ?? new PersistentStorage(initialConfig.stateDir);
    const persistedOverride = this.storage?.loadConfigOverride();
    this.config = persistedOverride ? sanitizeConfig(initialConfig, persistedOverride) : initialConfig;
    this.restorePersistedSessions();
  }
  getConfig() {
    return { ...this.config };
  }
  updateConfig(patch) {
    this.config = sanitizeConfig(this.config, patch);
    this.storage?.saveConfigOverride(this.config);
    this.broadcast({
      type: "config",
      config: this.getConfig(),
      serverTime: this.now()
    });
    return this.getConfig();
  }
  resetConfig() {
    return this.updateConfig({
      ...DEFAULT_PERSISTENT_CONFIG,
      stateDir: this.config.stateDir
    });
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  listSessions() {
    return [...this.sessions.values()].sort((a, b) => b.updatedAt - a.updatedAt);
  }
  listActiveSessions() {
    return this.listSessions().filter((s) => isActivePersistentStatus(s.status));
  }
  getState(sessionId) {
    const existing = this.sessions.get(sessionId);
    if (existing !== void 0) return existing;
    return this.createInactiveState(sessionId);
  }
  isSessionActive(sessionId) {
    const state = this.sessions.get(sessionId);
    return state !== void 0 && isActivePersistentStatus(state.status);
  }
  isSessionPromptEnabled(sessionId) {
    const state = this.sessions.get(sessionId);
    if (!state) return false;
    return state.status === "running" || state.status === "recovering" || state.status === "paused_need_input";
  }
  isUltraActive(sessionId) {
    return this.sessions.get(sessionId)?.ultraMode === true;
  }
  setUltraMode(sessionId, enabled, effort) {
    const existing = this.sessions.get(sessionId) ?? this.createInactiveState(sessionId);
    const normalizedEffort = effort !== void 0 ? effort.trim().toLowerCase() || "auto" : existing.ultraEffort;
    const nextEffort = normalizedEffort === "auto" ? void 0 : normalizedEffort;
    if (Boolean(existing.ultraMode) === enabled && existing.ultraEffort === nextEffort) {
      return existing;
    }
    const now = this.now();
    if (!enabled && existing.status === "inactive" && nextEffort === void 0) {
      this.sessions.delete(sessionId);
      this.storage?.deleteSession(sessionId);
      const inactive = this.createInactiveState(sessionId);
      this.broadcast({
        type: "state",
        sessionId,
        state: inactive,
        serverTime: now
      });
      return inactive;
    }
    return this.commit({
      ...existing,
      ultraMode: enabled,
      ultraEffort: nextEffort,
      updatedAt: now
    });
  }
  /**
   * Arm persistent mode before the user sends their goal message.
   */
  arm(sessionId, input = {}) {
    this.clearDeadlineTimer(sessionId);
    this.compactedThisRun.delete(sessionId);
    const previousSession = this.sessions.get(sessionId);
    const previousUltra = previousSession?.ultraMode === true;
    const previousUltraEffort = previousSession?.ultraEffort;
    const durationMin = clampDurationMinutes(
      input.durationMinutes ?? this.config.defaultDurationMinutes,
      this.config.maxDurationMinutes
    );
    const maxTurns = this.normalizeMaxTurns(input.maxTurns);
    const now = this.now();
    const next = {
      sessionId,
      goal: "",
      status: "armed",
      phase: "planning",
      budgetMs: durationMin * 6e4,
      totalPausedMs: 0,
      turnCount: 0,
      maxTurns,
      requireSelfAudit: input.requireSelfAudit ?? this.config.requireSelfAudit,
      auditRequested: false,
      checkpoints: [],
      steeringHistory: [],
      consecutiveErrors: 0,
      stagnationCount: 0,
      ...previousUltra ? { ultraMode: true } : {},
      ...previousUltraEffort ? { ultraEffort: previousUltraEffort } : {},
      updatedAt: now
    };
    return this.commit(next);
  }
  /**
   * Immediately start persistent mode on a session.
   */
  start(sessionId, input = {}) {
    this.clearDeadlineTimer(sessionId);
    this.compactedThisRun.delete(sessionId);
    const existing = this.sessions.get(sessionId);
    const durationMin = clampDurationMinutes(
      input.durationMinutes ?? (existing?.status === "armed" ? Math.round(existing.budgetMs / 6e4) : this.config.defaultDurationMinutes),
      this.config.maxDurationMinutes
    );
    const budgetMs = durationMin * 6e4;
    const maxTurns = this.normalizeMaxTurns(input.maxTurns ?? (existing?.status === "armed" ? existing.maxTurns : void 0));
    const requireSelfAudit = input.requireSelfAudit ?? (existing?.status === "armed" ? existing.requireSelfAudit : this.config.requireSelfAudit);
    const now = this.now();
    const deadlineAt = now + budgetMs;
    const next = {
      sessionId,
      goal: (input.goal ?? existing?.goal ?? "").trim(),
      status: "running",
      phase: this.computePhase({
        budgetMs,
        remainingMs: budgetMs,
        turnCount: 0,
        maxTurns,
        auditRequested: false
      }),
      budgetMs,
      startedAt: now,
      deadlineAt,
      totalPausedMs: 0,
      turnCount: 0,
      maxTurns,
      requireSelfAudit,
      auditRequested: false,
      checkpoints: [],
      steeringHistory: [],
      consecutiveErrors: 0,
      stagnationCount: 0,
      ...existing?.ultraMode ? { ultraMode: true } : {},
      ...existing?.ultraEffort ? { ultraEffort: existing.ultraEffort } : {},
      updatedAt: now
    };
    const committed = this.commit(next);
    this.scheduleHardDeadline(committed);
    return committed;
  }
  /**
   * Observe a human-submitted chat message on this session.
   * - armed -> transitions to running and captures goal
   * - paused_need_input / paused_user -> resumes with steering entry
   * - running -> records dynamic steering directive (or captures goal if blank)
   */
  onUserMessage(sessionId, text) {
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status === "inactive") {
      return this.getState(sessionId);
    }
    const trimmed = text.trim();
    const now = this.now();
    if (existing.status === "armed") {
      return this.start(sessionId, {
        goal: trimmed,
        durationMinutes: Math.round(existing.budgetMs / 6e4),
        maxTurns: existing.maxTurns,
        requireSelfAudit: existing.requireSelfAudit
      });
    }
    if (existing.status === "paused_need_input" || existing.status === "paused_user") {
      const source = existing.status === "paused_need_input" ? "input_reply" : "chat";
      const resumed = this.resumeInternal(existing, now, trimmed.length > 0 ? { text: trimmed, source } : void 0);
      return resumed;
    }
    if (existing.status === "running" || existing.status === "recovering") {
      if (!existing.goal && trimmed.length > 0) {
        return this.commit({
          ...existing,
          goal: trimmed,
          status: "running",
          recovery: void 0,
          stagnationCount: 0,
          updatedAt: now
        });
      }
      if (trimmed.length > 0) {
        return this.commit({
          ...existing,
          status: "running",
          recovery: void 0,
          stagnationCount: 0,
          steeringHistory: [
            ...existing.steeringHistory,
            { id: randomUUID(), text: trimmed, source: "chat", timestamp: now }
          ],
          updatedAt: now
        });
      }
    }
    return existing;
  }
  pause(sessionId, reason) {
    const existing = this.sessions.get(sessionId);
    if (!existing) return this.getState(sessionId);
    if (existing.status !== "running" && existing.status !== "recovering" && existing.status !== "paused_need_input") {
      return existing;
    }
    this.clearDeadlineTimer(sessionId);
    const now = this.now();
    return this.commit({
      ...existing,
      status: "paused_user",
      pausedAt: existing.pausedAt ?? now,
      recovery: void 0,
      stopReason: reason ?? "Paused by user",
      updatedAt: now
    });
  }
  resume(sessionId) {
    const existing = this.sessions.get(sessionId);
    if (!existing) {
      throw new Error(`Persistent mode is not active for session "${sessionId}".`);
    }
    if (existing.status === "running") return existing;
    if (existing.status !== "paused_user" && existing.status !== "paused_need_input" && existing.status !== "stopped_circuit_breaker" && existing.status !== "recovering") {
      throw new Error(`Cannot resume persistent mode from status "${existing.status}". Extend or start a new run.`);
    }
    return this.resumeInternal(existing, this.now());
  }
  extend(sessionId, input) {
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status === "inactive") {
      throw new Error(`Persistent mode is not active for session "${sessionId}".`);
    }
    const now = this.now();
    const addMinutes = input.addMinutes !== void 0 && Number.isFinite(input.addMinutes) ? Math.max(0, Math.round(input.addMinutes)) : 0;
    const addTurns = input.addTurns !== void 0 && Number.isFinite(input.addTurns) ? Math.max(0, Math.round(input.addTurns)) : 0;
    const addMs = addMinutes * 6e4;
    const maxBudgetMs = this.config.maxDurationMinutes * 6e4;
    const nextBudgetMs = Math.min(maxBudgetMs, existing.budgetMs + addMs);
    const actualAddedMs = Math.max(0, nextBudgetMs - existing.budgetMs);
    const baseDeadline = existing.deadlineAt !== void 0 ? Math.max(existing.deadlineAt, now) : now + existing.budgetMs;
    const nextDeadlineAt = existing.status === "armed" ? void 0 : baseDeadline + (actualAddedMs > 0 ? actualAddedMs : addMs);
    const nextMaxTurns = Math.min(500, existing.maxTurns + addTurns);
    const nextStatus = existing.status === "stopped_budget" ? "paused_user" : existing.status;
    const remainingMs = nextDeadlineAt !== void 0 ? Math.max(0, nextDeadlineAt - now) : nextBudgetMs;
    const nextPhase = this.computePhase({
      budgetMs: nextBudgetMs,
      remainingMs,
      turnCount: existing.turnCount,
      maxTurns: nextMaxTurns,
      auditRequested: existing.auditRequested
    });
    const next = {
      ...existing,
      status: nextStatus,
      phase: nextPhase,
      budgetMs: nextBudgetMs,
      deadlineAt: nextDeadlineAt,
      pausedAt: nextStatus === "paused_user" ? existing.pausedAt ?? now : existing.pausedAt,
      maxTurns: nextMaxTurns,
      stopReason: nextStatus === "paused_user" && existing.status === "stopped_budget" ? "Budget extended \u2014 ready to resume" : existing.stopReason,
      updatedAt: now
    };
    const committed = this.commit(next);
    if (committed.status === "running") {
      this.scheduleHardDeadline(committed);
    }
    return committed;
  }
  steer(sessionId, instruction, source = "command") {
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status === "inactive") {
      throw new Error(`Persistent mode is not active for session "${sessionId}".`);
    }
    const trimmed = instruction.trim();
    if (!trimmed) {
      throw new Error("Steering instruction cannot be empty.");
    }
    const now = this.now();
    const next = {
      ...existing,
      goal: existing.goal || trimmed,
      steeringHistory: [
        ...existing.steeringHistory,
        { id: randomUUID(), text: trimmed, source, timestamp: now }
      ],
      stagnationCount: 0,
      updatedAt: now
    };
    return this.commit(next);
  }
  stop(sessionId, reason = "Stopped by user") {
    this.clearDeadlineTimer(sessionId);
    this.compactedThisRun.delete(sessionId);
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status === "inactive") {
      return this.getState(sessionId);
    }
    if (existing.status === "armed") {
      return this.dismiss(sessionId);
    }
    return this.commit({
      ...existing,
      status: "stopped_user",
      pendingInput: void 0,
      recovery: void 0,
      stopReason: reason,
      updatedAt: this.now()
    });
  }
  dismiss(sessionId) {
    this.clearDeadlineTimer(sessionId);
    this.compactedThisRun.delete(sessionId);
    const prev = this.sessions.get(sessionId);
    const preserveUltra = prev?.ultraMode === true;
    const preserveUltraEffort = prev?.ultraEffort;
    const now = this.now();
    if (preserveUltra || preserveUltraEffort) {
      return this.commit({
        ...this.createInactiveState(sessionId),
        ...preserveUltra ? { ultraMode: true } : {},
        ...preserveUltraEffort ? { ultraEffort: preserveUltraEffort } : {},
        updatedAt: now
      });
    }
    this.sessions.delete(sessionId);
    this.storage?.deleteSession(sessionId);
    const inactive = this.createInactiveState(sessionId);
    this.broadcast({
      type: "state",
      sessionId,
      state: inactive,
      serverTime: now
    });
    return inactive;
  }
  /**
   * Tool handler: `persistent_clock`
   */
  getClockSnapshot(sessionId) {
    const now = this.now();
    const state = this.getState(sessionId);
    const active = this.isSessionPromptEnabled(sessionId);
    if (!active || state.startedAt === void 0 || state.deadlineAt === void 0) {
      return {
        active: false,
        nowIso: new Date(now).toISOString(),
        nowUnixMs: now,
        status: state.status,
        phase: state.phase,
        elapsedMs: 0,
        elapsedHuman: "0s",
        remainingMs: 0,
        remainingHuman: "0s",
        budgetMs: state.budgetMs,
        budgetUsedPercent: 0,
        currentTurn: state.turnCount,
        maxTurns: state.maxTurns,
        remainingTurns: Math.max(0, state.maxTurns - state.turnCount),
        auditRequested: state.auditRequested,
        checkpointCount: state.checkpoints.length,
        lastCheckpointSummary: state.checkpoints.at(-1)?.summary,
        guidance: "Persistent mode is not currently running for this session."
      };
    }
    const effectiveNow = state.pausedAt ?? now;
    const remainingMs = Math.max(0, state.deadlineAt - effectiveNow);
    const elapsedMs = Math.max(0, effectiveNow - state.startedAt - state.totalPausedMs);
    const budgetUsedPercent = state.budgetMs > 0 ? Math.min(100, Math.round((state.budgetMs - remainingMs) / state.budgetMs * 100)) : 100;
    const phase = this.computePhase({
      budgetMs: state.budgetMs,
      remainingMs,
      turnCount: state.turnCount,
      maxTurns: state.maxTurns,
      auditRequested: state.auditRequested
    });
    if (phase !== state.phase && state.status === "running") {
      this.commit({ ...state, phase, updatedAt: now });
    }
    const remainingTurns = Math.max(0, state.maxTurns - state.turnCount);
    const remainingHuman = formatDurationMs(remainingMs);
    const elapsedHuman = formatDurationMs(elapsedMs);
    let guidance;
    if (remainingMs === 0 || remainingTurns === 0) {
      guidance = "BUDGET EXHAUSTED: Immediately summarize completed work, document remaining gaps, and call persistent_finish.";
    } else if (phase === "auditing") {
      guidance = `SELF-AUDIT PHASE (${remainingHuman} / ${remainingTurns} turns left): Verify every requirement against actual evidence, fix any remaining issues, then call persistent_finish with auditConfirmed: true.`;
    } else if (phase === "wrapping_up") {
      guidance = `WRAP-UP PHASE (${remainingHuman} / ${remainingTurns} turns left): Stop starting risky new scope. Stabilize changes, run final verification, and finalize via persistent_finish.`;
    } else {
      guidance = `WORKING PHASE (${remainingHuman} remaining, ${100 - budgetUsedPercent}% budget left, ${remainingTurns} turns left): Continue deep autonomous execution, verify your work with tools, and log milestones with persistent_checkpoint.`;
    }
    return {
      active: true,
      nowIso: new Date(now).toISOString(),
      nowUnixMs: now,
      status: state.status,
      phase,
      startedAtIso: new Date(state.startedAt).toISOString(),
      deadlineAtIso: new Date(state.deadlineAt).toISOString(),
      elapsedMs,
      elapsedHuman,
      remainingMs,
      remainingHuman,
      budgetMs: state.budgetMs,
      budgetUsedPercent,
      currentTurn: state.turnCount,
      maxTurns: state.maxTurns,
      remainingTurns,
      auditRequested: state.auditRequested,
      checkpointCount: state.checkpoints.length,
      lastCheckpointSummary: state.checkpoints.at(-1)?.summary,
      guidance
    };
  }
  /**
   * Tool handler: `persistent_checkpoint`
   */
  recordCheckpoint(sessionId, input) {
    const existing = this.sessions.get(sessionId);
    const now = this.now();
    const checkpoint = {
      id: randomUUID(),
      turn: (existing?.turnCount ?? 0) + 1,
      timestamp: now,
      summary: input.summary.trim(),
      completedItems: input.completedItems.map((s) => s.trim()).filter(Boolean),
      nextSteps: input.nextSteps.map((s) => s.trim()).filter(Boolean),
      verificationStatus: input.verificationStatus,
      ...input.blockers && input.blockers.length > 0 ? { blockers: input.blockers.map((s) => s.trim()).filter(Boolean) } : {}
    };
    if (existing && isActivePersistentStatus(existing.status)) {
      this.commit({
        ...existing,
        checkpoints: [...existing.checkpoints, checkpoint],
        stagnationCount: 0,
        updatedAt: now
      });
    }
    return checkpoint;
  }
  /**
   * Tool handler: `persistent_finish`
   * Implements dual-gate Self-Audit challenge when requireSelfAudit === true.
   */
  handleFinishRequest(sessionId, input) {
    const existing = this.sessions.get(sessionId);
    const now = this.now();
    if (!existing || !isActivePersistentStatus(existing.status)) {
      return {
        accepted: false,
        status: existing?.status ?? "inactive",
        phase: existing?.phase ?? "working",
        message: "Persistent mode is not active for this session."
      };
    }
    const remainingMs = existing.deadlineAt !== void 0 ? Math.max(0, existing.deadlineAt - now) : 0;
    const isNearHardCutoff = remainingMs <= 6e4 || existing.turnCount >= existing.maxTurns - 1;
    if (existing.requireSelfAudit && !existing.auditRequested && !isNearHardCutoff) {
      const updated = this.commit({
        ...existing,
        status: "running",
        phase: "auditing",
        auditRequested: true,
        stagnationCount: 0,
        updatedAt: now
      });
      return {
        accepted: false,
        status: updated.status,
        phase: updated.phase,
        message: "Completion deferred for mandatory self-audit pass. Verify all requirements with real checks, fix any gaps, and call persistent_finish again with auditConfirmed: true.",
        auditInstructions: SELF_AUDIT_INSTRUCTIONS
      };
    }
    this.clearDeadlineTimer(sessionId);
    this.compactedThisRun.delete(sessionId);
    const completed = this.commit({
      ...existing,
      status: "completed",
      phase: existing.auditRequested ? "auditing" : existing.phase,
      pendingInput: void 0,
      recovery: void 0,
      stopReason: "Goal verified and completed",
      finalReport: {
        summary: input.summary.trim(),
        verifiedCriteria: input.verifiedCriteria.map((c) => ({
          criterion: c.criterion.trim(),
          evidence: c.evidence.trim()
        })),
        remainingCaveats: (input.remainingCaveats ?? []).map((s) => s.trim()).filter(Boolean),
        completedAt: now,
        audited: existing.auditRequested || Boolean(input.auditConfirmed)
      },
      updatedAt: now
    });
    return {
      accepted: true,
      status: completed.status,
      phase: completed.phase,
      message: "Persistent mode run completed and verified. Present your clear final summary to the user."
    };
  }
  /**
   * Tool handler: `persistent_need_input`
   */
  handleNeedInput(sessionId, payload) {
    const existing = this.sessions.get(sessionId);
    if (!existing || !isActivePersistentStatus(existing.status)) {
      return this.getState(sessionId);
    }
    this.clearDeadlineTimer(sessionId);
    const now = this.now();
    return this.commit({
      ...existing,
      status: "paused_need_input",
      pausedAt: existing.pausedAt ?? now,
      recovery: void 0,
      pendingInput: {
        question: payload.question.trim(),
        context: payload.context.trim(),
        ...payload.options && payload.options.length > 0 ? { options: payload.options.map((o) => o.trim()).filter(Boolean) } : {},
        requestedAt: now
      },
      stopReason: "Waiting for user input",
      updatedAt: now
    });
  }
  /**
   * Core decision engine called at `turn/end`.
   * Evaluates errors, user aborts, budgets, stagnation, and returns exact next action.
   */
  evaluateTurnEnd(sessionId, turnEndReason, observation, options = {}) {
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status !== "running" && existing.status !== "recovering") {
      return { action: "none", reason: `Session is ${existing?.status ?? "inactive"}` };
    }
    const now = this.now();
    const classified = classifyTurnEndReason(turnEndReason);
    if (classified.category === "disposed") {
      this.clearDeadlineTimer(sessionId);
      return { action: "none", reason: "Agent disposed" };
    }
    if (classified.category === "user_abort") {
      this.pause(sessionId, "Paused after turn was aborted");
      return { action: "pause_user", reason: classified.summary };
    }
    const remainingMs = existing.deadlineAt !== void 0 ? Math.max(0, existing.deadlineAt - now) : 0;
    if (remainingMs <= 0) {
      return this.tripBudgetStop(existing, "Time budget reached", now);
    }
    if (classified.category === "truncation") {
      const nextTurnCount2 = existing.turnCount + 1;
      if (nextTurnCount2 >= existing.maxTurns) {
        return this.tripBudgetStop(existing, `Maximum turns (${existing.maxTurns}) reached`, now);
      }
      const nextPhase2 = this.computePhase({
        budgetMs: existing.budgetMs,
        remainingMs,
        turnCount: nextTurnCount2,
        maxTurns: existing.maxTurns,
        auditRequested: existing.auditRequested
      });
      this.commit({
        ...existing,
        status: "running",
        phase: nextPhase2,
        turnCount: nextTurnCount2,
        recovery: void 0,
        consecutiveErrors: 0,
        updatedAt: now
      });
      return {
        action: "continue_truncation",
        delayMs: Math.min(this.config.cooldownMs, remainingMs),
        reason: classified.summary
      };
    }
    if (classified.category === "context_overflow") {
      if (options.compactionAvailable && !this.compactedThisRun.has(sessionId)) {
        this.compactedThisRun.add(sessionId);
        return {
          action: "compact_and_continue",
          delayMs: Math.min(this.config.cooldownMs, remainingMs),
          reason: classified.summary
        };
      }
      return this.tripCircuitBreaker(existing, classified.summary, now);
    }
    if (classified.category === "permanent") {
      return this.tripCircuitBreaker(existing, classified.summary, now);
    }
    if (classified.category === "rate_limit" || classified.category === "transient") {
      const nextErrors = existing.consecutiveErrors + 1;
      if (nextErrors > this.config.maxConsecutiveErrors) {
        return this.tripCircuitBreaker(
          existing,
          `Circuit breaker tripped after ${this.config.maxConsecutiveErrors} consecutive errors: ${classified.summary}`,
          now
        );
      }
      const delayMs = computeBackoffDelayMs({
        attempt: nextErrors,
        baseDelayMs: this.config.baseRetryDelayMs,
        maxDelayMs: this.config.maxRetryDelayMs,
        retryAfterMs: classified.retryAfterMs,
        random: this.random
      });
      if (delayMs >= remainingMs) {
        return this.tripBudgetStop(existing, "Time budget would expire during error recovery backoff", now);
      }
      this.commit({
        ...existing,
        status: "recovering",
        consecutiveErrors: nextErrors,
        recovery: {
          attempt: nextErrors,
          maxAttempts: this.config.maxConsecutiveErrors,
          nextRetryAt: now + delayMs,
          reason: classified.summary,
          errorCategory: classified.category
        },
        updatedAt: now
      });
      return {
        action: "retry_after_backoff",
        delayMs,
        attempt: nextErrors,
        maxAttempts: this.config.maxConsecutiveErrors,
        category: classified.category,
        reason: classified.summary
      };
    }
    const nextTurnCount = existing.turnCount + 1;
    if (nextTurnCount >= existing.maxTurns) {
      return this.tripBudgetStop(existing, `Maximum turns (${existing.maxTurns}) reached`, now);
    }
    const stagnation = evaluateStagnation({
      previousFingerprint: existing.lastTurnFingerprint,
      currentCount: existing.stagnationCount,
      maxStagnantTurns: this.config.maxStagnantTurns,
      observation
    });
    if (stagnation.shouldTrip) {
      return this.tripCircuitBreaker(
        existing,
        `Stagnation circuit breaker tripped after ${stagnation.nextStagnationCount} consecutive turns with no measurable progress`,
        now
      );
    }
    const nextPhase = this.computePhase({
      budgetMs: existing.budgetMs,
      remainingMs,
      turnCount: nextTurnCount,
      maxTurns: existing.maxTurns,
      auditRequested: existing.auditRequested
    });
    this.commit({
      ...existing,
      status: "running",
      phase: nextPhase,
      turnCount: nextTurnCount,
      consecutiveErrors: 0,
      recovery: void 0,
      stagnationCount: stagnation.nextStagnationCount,
      lastTurnFingerprint: stagnation.fingerprint,
      updatedAt: now
    });
    return {
      action: "continue",
      delayMs: Math.min(this.config.cooldownMs, Math.max(0, remainingMs - 500)),
      reason: nextPhase === "wrapping_up" ? "Wrap-up phase continuation" : nextPhase === "auditing" ? "Self-audit continuation" : "Autonomous loop continuation",
      stagnationWarning: stagnation.shouldWarn
    };
  }
  /**
   * Called right before dispatching a scheduled retry so status flips back from recovering -> running.
   */
  markRecoveryDispatched(sessionId) {
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status !== "recovering") return existing;
    return this.commit({
      ...existing,
      status: "running",
      recovery: void 0,
      updatedAt: this.now()
    });
  }
  dispose() {
    this.disposed = true;
    for (const timer of this.deadlineTimers.values()) {
      clearTimeout(timer);
    }
    this.deadlineTimers.clear();
    this.listeners.clear();
  }
  resumeInternal(existing, now, steering) {
    const pausedDelta = existing.pausedAt !== void 0 ? Math.max(0, now - existing.pausedAt) : 0;
    const shiftedDeadline = existing.deadlineAt !== void 0 ? existing.deadlineAt + pausedDelta : now + existing.budgetMs;
    if (shiftedDeadline <= now) {
      throw new Error("Persistent time budget has expired. Extend the deadline before resuming.");
    }
    const remainingMs = shiftedDeadline - now;
    const nextPhase = this.computePhase({
      budgetMs: existing.budgetMs,
      remainingMs,
      turnCount: existing.turnCount,
      maxTurns: existing.maxTurns,
      auditRequested: existing.auditRequested
    });
    const next = {
      ...existing,
      status: "running",
      phase: nextPhase,
      deadlineAt: shiftedDeadline,
      pausedAt: void 0,
      totalPausedMs: existing.totalPausedMs + pausedDelta,
      pendingInput: void 0,
      recovery: void 0,
      consecutiveErrors: 0,
      stagnationCount: 0,
      restartedOnHostBoot: void 0,
      stopReason: void 0,
      steeringHistory: steering ? [
        ...existing.steeringHistory,
        { id: randomUUID(), text: steering.text, source: steering.source, timestamp: now }
      ] : existing.steeringHistory,
      updatedAt: now
    };
    const committed = this.commit(next);
    this.scheduleHardDeadline(committed);
    return committed;
  }
  tripBudgetStop(existing, reason, now) {
    this.clearDeadlineTimer(existing.sessionId);
    this.commit({
      ...existing,
      status: "stopped_budget",
      phase: "wrapping_up",
      recovery: void 0,
      stopReason: reason,
      updatedAt: now
    });
    return { action: "stop_budget", reason };
  }
  tripCircuitBreaker(existing, reason, now) {
    this.clearDeadlineTimer(existing.sessionId);
    this.commit({
      ...existing,
      status: "stopped_circuit_breaker",
      recovery: void 0,
      stopReason: reason,
      updatedAt: now
    });
    return { action: "stop_circuit_breaker", reason };
  }
  computePhase(input) {
    const remainingTurns = Math.max(0, input.maxTurns - input.turnCount);
    const wrapUpThresholdMs = Math.min(
      Math.round(input.budgetMs * 0.5),
      Math.max(
        this.config.wrapUpLeadMinutes * 6e4,
        Math.round(input.budgetMs * this.config.wrapUpLeadRatio)
      )
    );
    if (input.auditRequested) {
      return input.remainingMs <= 6e4 ? "wrapping_up" : "auditing";
    }
    if (input.remainingMs <= wrapUpThresholdMs || remainingTurns <= 2) {
      return "wrapping_up";
    }
    if (input.turnCount === 0) {
      return "planning";
    }
    return "working";
  }
  scheduleHardDeadline(state) {
    this.clearDeadlineTimer(state.sessionId);
    if (this.disposed || state.status !== "running" || state.deadlineAt === void 0) return;
    const delayMs = state.deadlineAt - this.now();
    const boundedDelay = Math.max(0, Math.min(delayMs, 2147483647));
    const timer = setTimeout(() => {
      this.deadlineTimers.delete(state.sessionId);
      if (this.disposed) return;
      const latest = this.sessions.get(state.sessionId);
      if (!latest || latest.status !== "running" && latest.status !== "recovering") return;
      if (latest.deadlineAt !== void 0 && latest.deadlineAt > this.now() + 50) {
        this.scheduleHardDeadline(latest);
        return;
      }
      const stopped = this.commit({
        ...latest,
        status: "stopped_budget",
        phase: "wrapping_up",
        recovery: void 0,
        stopReason: "Hard time deadline reached",
        updatedAt: this.now()
      });
      this.onHardDeadline?.(state.sessionId, stopped);
    }, boundedDelay);
    if (typeof timer.unref === "function") {
      timer.unref();
    }
    this.deadlineTimers.set(state.sessionId, timer);
  }
  clearDeadlineTimer(sessionId) {
    const existing = this.deadlineTimers.get(sessionId);
    if (existing !== void 0) {
      clearTimeout(existing);
      this.deadlineTimers.delete(sessionId);
    }
  }
  restorePersistedSessions() {
    if (!this.storage) return;
    const now = this.now();
    for (const loaded of this.storage.loadAllSessions()) {
      if (loaded.status === "running" || loaded.status === "recovering") {
        if (loaded.deadlineAt !== void 0 && loaded.deadlineAt <= now) {
          this.commit({
            ...loaded,
            status: "stopped_budget",
            phase: "wrapping_up",
            recovery: void 0,
            stopReason: "Time budget expired while DSH host was offline",
            updatedAt: now
          });
        } else if (this.config.resumeOnStartup) {
          const restored = this.commit({
            ...loaded,
            status: "running",
            recovery: void 0,
            updatedAt: now
          });
          this.scheduleHardDeadline(restored);
        } else {
          this.commit({
            ...loaded,
            status: "paused_user",
            pausedAt: now,
            recovery: void 0,
            restartedOnHostBoot: true,
            stopReason: "Paused safely after DSH host restart",
            updatedAt: now
          });
        }
      } else {
        this.sessions.set(loaded.sessionId, loaded);
      }
    }
  }
  normalizeMaxTurns(override) {
    if (override === void 0 || !Number.isFinite(override)) return this.config.maxTurns;
    return Math.max(1, Math.min(500, Math.round(override)));
  }
  createInactiveState(sessionId) {
    return {
      sessionId,
      goal: "",
      status: "inactive",
      phase: "planning",
      budgetMs: this.config.defaultDurationMinutes * 6e4,
      totalPausedMs: 0,
      turnCount: 0,
      maxTurns: this.config.maxTurns,
      requireSelfAudit: this.config.requireSelfAudit,
      auditRequested: false,
      checkpoints: [],
      steeringHistory: [],
      consecutiveErrors: 0,
      stagnationCount: 0,
      updatedAt: this.now()
    };
  }
  commit(state) {
    this.sessions.set(state.sessionId, state);
    this.storage?.saveSession(state);
    this.broadcast({
      type: "state",
      sessionId: state.sessionId,
      state,
      serverTime: this.now()
    });
    return state;
  }
  broadcast(event) {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch {
      }
    }
  }
};

// src/server/tools.ts
import { defineTool } from "@deepseek-ai/dsh-tools";
function resolveSessionId(exec) {
  return exec.agent?.id;
}
function createPersistentTools(service) {
  const clockTool = defineTool({
    name: "persistent_clock",
    description: "Check the current wall-clock time, elapsed duration, remaining time budget, turn budget, and current Persistent Mode phase (planning, working, auditing, or wrapping_up). Use this periodically to pace long-running work and wrap up before the deadline.",
    host: "independent",
    parameters: {},
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          active: { type: "boolean", required: true },
          nowIso: { type: "string", required: true },
          nowUnixMs: { type: "number", required: true },
          status: { type: "string", required: true },
          phase: { type: "string", required: true },
          startedAtIso: { type: "string" },
          deadlineAtIso: { type: "string" },
          elapsedMs: { type: "number", required: true },
          elapsedHuman: { type: "string", required: true },
          remainingMs: { type: "number", required: true },
          remainingHuman: { type: "string", required: true },
          budgetMs: { type: "number", required: true },
          budgetUsedPercent: { type: "number", required: true },
          currentTurn: { type: "integer", required: true },
          maxTurns: { type: "integer", required: true },
          remainingTurns: { type: "integer", required: true },
          auditRequested: { type: "boolean", required: true },
          checkpointCount: { type: "integer", required: true },
          lastCheckpointSummary: { type: "string" },
          guidance: { type: "string", required: true }
        }
      },
      render(_args, value) {
        if (!value.active) {
          return [{ type: "text", text: `Persistent Mode is inactive (status: ${value.status}). Current time: ${value.nowIso}.` }];
        }
        return [{
          type: "text",
          text: [
            `Current Time: ${value.nowIso}`,
            `Status: ${value.status} | Phase: ${value.phase}`,
            `Elapsed: ${value.elapsedHuman} | Remaining: ${value.remainingHuman} (${value.budgetUsedPercent}% used, deadline: ${value.deadlineAtIso ?? "n/a"})`,
            `Turns: ${value.currentTurn}/${value.maxTurns} (${value.remainingTurns} left) | Checkpoints: ${value.checkpointCount}`,
            `Guidance: ${value.guidance}`
          ].join("\n")
        }];
      }
    },
    isConcurrencySafe: () => true,
    async execute(_args, exec) {
      exec.signal.throwIfAborted();
      const sessionId = resolveSessionId(exec);
      if (!sessionId) {
        const now = Date.now();
        return {
          active: false,
          nowIso: new Date(now).toISOString(),
          nowUnixMs: now,
          status: "inactive",
          phase: "working",
          elapsedMs: 0,
          elapsedHuman: "0s",
          remainingMs: 0,
          remainingHuman: "0s",
          budgetMs: 0,
          budgetUsedPercent: 0,
          currentTurn: 0,
          maxTurns: 0,
          remainingTurns: 0,
          auditRequested: false,
          checkpointCount: 0,
          guidance: "No active agent session context."
        };
      }
      return service.getClockSnapshot(sessionId);
    }
  });
  const checkpointTool = defineTool({
    name: "persistent_checkpoint",
    description: "Record a structured progress milestone during Persistent Mode. Updates the live user status bar, persists progress across restarts, and resets stagnation tracking.",
    host: "independent",
    parameters: {
      summary: {
        type: "string",
        required: true,
        description: "Concise 1-2 sentence summary of what was just accomplished or verified."
      },
      completedItems: {
        type: "array",
        required: true,
        items: { type: "string" },
        description: "Concrete items completed in this milestone."
      },
      nextSteps: {
        type: "array",
        required: true,
        items: { type: "string" },
        description: "Immediate next concrete steps planned."
      },
      verificationStatus: {
        type: "string",
        required: true,
        enum: ["not_started", "in_progress", "passing", "failing"],
        description: "Current empirical verification / test status."
      },
      blockers: {
        type: "array",
        items: { type: "string" },
        description: "Optional list of active risks or non-fatal blockers being worked through."
      }
    },
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          recorded: { type: "boolean", required: true },
          checkpointId: { type: "string", required: true },
          turn: { type: "integer", required: true },
          remainingHuman: { type: "string", required: true },
          phase: { type: "string", required: true }
        }
      },
      render(_args, value) {
        return [{
          type: "text",
          text: `Checkpoint recorded (turn ${value.turn}, phase: ${value.phase}, remaining: ${value.remainingHuman}).`
        }];
      }
    },
    async execute(args, exec) {
      exec.signal.throwIfAborted();
      const sessionId = resolveSessionId(exec);
      if (!sessionId) {
        return {
          recorded: false,
          checkpointId: "none",
          turn: 0,
          remainingHuman: "0s",
          phase: "working"
        };
      }
      const checkpoint = service.recordCheckpoint(sessionId, {
        summary: args.summary,
        completedItems: args.completedItems,
        nextSteps: args.nextSteps,
        verificationStatus: args.verificationStatus,
        blockers: args.blockers
      });
      const clock = service.getClockSnapshot(sessionId);
      return {
        recorded: true,
        checkpointId: checkpoint.id,
        turn: checkpoint.turn,
        remainingHuman: clock.remainingHuman,
        phase: clock.phase
      };
    }
  });
  const finishTool = defineTool({
    name: "persistent_finish",
    description: "Declare that the Persistent Mode goal is fully complete and empirically verified. When self-audit is enabled, the first invocation enters an adversarial self-audit round so you can verify edge cases before confirming with auditConfirmed: true.",
    host: "independent",
    parameters: {
      summary: {
        type: "string",
        required: true,
        description: "Clear final summary of everything accomplished."
      },
      verifiedCriteria: {
        type: "array",
        required: true,
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            criterion: { type: "string", required: true, description: "Requirement or acceptance criterion." },
            evidence: { type: "string", required: true, description: "Empirical evidence (command, test result, file check)." }
          }
        },
        description: "Checklist of verified criteria paired with concrete proof."
      },
      remainingCaveats: {
        type: "array",
        items: { type: "string" },
        description: "Optional honest caveats, known limitations, or follow-ups."
      },
      auditConfirmed: {
        type: "boolean",
        description: "Set to true after completing the mandatory self-audit review pass."
      }
    },
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          accepted: { type: "boolean", required: true },
          status: { type: "string", required: true },
          phase: { type: "string", required: true },
          message: { type: "string", required: true },
          auditInstructions: { type: "string" }
        }
      },
      render(_args, value) {
        const lines = [value.message];
        if (value.auditInstructions) {
          lines.push("", value.auditInstructions);
        }
        return [{ type: "text", text: lines.join("\n") }];
      }
    },
    async execute(args, exec) {
      exec.signal.throwIfAborted();
      const sessionId = resolveSessionId(exec);
      if (!sessionId) {
        return {
          accepted: false,
          status: "inactive",
          phase: "working",
          message: "No active agent session context."
        };
      }
      return service.handleFinishRequest(sessionId, {
        summary: args.summary,
        verifiedCriteria: args.verifiedCriteria,
        remainingCaveats: args.remainingCaveats,
        auditConfirmed: args.auditConfirmed
      });
    }
  });
  const needInputTool = defineTool({
    name: "persistent_need_input",
    description: "Pause Persistent Mode cleanly to ask the user a blocking question when you cannot safely proceed without human input, credentials, or a product decision. The loop resumes automatically when the user replies.",
    host: "independent",
    parameters: {
      question: {
        type: "string",
        required: true,
        description: "Clear, direct question for the user."
      },
      context: {
        type: "string",
        required: true,
        description: "Brief context explaining why this decision is blocking progress."
      },
      options: {
        type: "array",
        items: { type: "string" },
        description: "Optional concise choices the user can click directly in the UI."
      }
    },
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          paused: { type: "boolean", required: true },
          status: { type: "string", required: true },
          message: { type: "string", required: true }
        }
      },
      render(_args, value) {
        return [{ type: "text", text: value.message }];
      }
    },
    async execute(args, exec) {
      exec.signal.throwIfAborted();
      const sessionId = resolveSessionId(exec);
      if (!sessionId) {
        return {
          paused: false,
          status: "inactive",
          message: "No active agent session context."
        };
      }
      const next = service.handleNeedInput(sessionId, {
        question: args.question,
        context: args.context,
        options: args.options
      });
      return {
        paused: next.status === "paused_need_input",
        status: next.status,
        message: "Persistent Mode is now paused awaiting user input. Present your question clearly to the user; autonomous execution will resume automatically when they reply."
      };
    }
  });
  return [clockTool, checkpointTool, finishTool, needInputTool];
}
function registerPersistentTools(ctx, service) {
  const disposers = createPersistentTools(service).map((tool) => ctx.tools.register(tool));
  return () => {
    for (const dispose of disposers.reverse()) {
      dispose();
    }
  };
}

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
    "astra.searchModels": "\u641C\u7D22\u6A21\u578B\u2026",
    "astra.noModels": "\u6682\u65E0\u53EF\u5207\u6362\u6A21\u578B",
    "astra.noMatchingModels": "\u6CA1\u6709\u5339\u914D\u7684\u6A21\u578B",
    "astra.loadingModels": "\u6B63\u5728\u52A0\u8F7D\u6A21\u578B\u2026",
    "astra.chooseModel": "\u9009\u62E9\u6A21\u578B",
    "astra.effortPillAria": "\u63A8\u7406\u5F3A\u5EA6\u4E0E\u6301\u7EED\u6A21\u5F0F\uFF0C\u5F53\u524D {label}",
    "astra.modelTriggerAria": "\u5207\u6362\u6A21\u578B\uFF0C\u5F53\u524D {model}",
    "astra.tuneTooltip": "\u8C03\u6574\u6301\u7EED\u6A21\u5F0F\u9884\u7B97\u3001\u8F6E\u6B21\u4E0E\u81EA\u68C0\u8BBE\u7F6E",
    "astra.resetTooltip": "\u6062\u590D\u9ED8\u8BA4\u9884\u7B97",
    "astra.extendTooltip": "\u5EF6\u957F 30 \u5206\u949F\u9884\u7B97",
    "astra.orbAriaEnable": "\u62D6\u52A8\u81F3\u6B64\u6309\u4F4F\u6216\u70B9\u51FB\u4EE5\u542F\u7528\u6301\u7EED\u6A21\u5F0F",
    "astra.orbAriaDisable": "\u6301\u7EED\u6A21\u5F0F\u5DF2\u542F\u7528\uFF0C\u5411\u5DE6\u62D6\u52A8\u6216\u70B9\u51FB\u4EE5\u5173\u95ED",
    "effort.off": "\u5173\u95ED",
    "effort.minimal": "\u6781\u4F4E",
    "effort.low": "\u4F4E",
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
    "astra.searchModels": "Search models\u2026",
    "astra.noModels": "No selectable models",
    "astra.noMatchingModels": "No matching models",
    "astra.loadingModels": "Loading models\u2026",
    "astra.chooseModel": "Select model",
    "astra.effortPillAria": "Reasoning effort & Persistent Mode, current {label}",
    "astra.modelTriggerAria": "Switch model, current {model}",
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
    (_, name2) => params[name2] !== void 0 ? String(params[name2]) : `{${name2}}`
  );
}

// src/index.ts
var name = "persistent-mode";
var inject = ["agents", "tools", "systemPrompt"];
var Config = Schema.object({
  defaultDurationMinutes: Schema.number().min(1).max(1440).default(DEFAULT_PERSISTENT_CONFIG.defaultDurationMinutes).description("Default persistent mode duration in minutes (default: 60)."),
  maxDurationMinutes: Schema.number().min(1).max(1440).default(DEFAULT_PERSISTENT_CONFIG.maxDurationMinutes).description("Maximum allowed duration in minutes (up to 1440 = 24h)."),
  maxTurns: Schema.number().min(1).max(500).default(DEFAULT_PERSISTENT_CONFIG.maxTurns).description("Default maximum autonomous turns per run."),
  wrapUpLeadMinutes: Schema.number().min(1).max(180).default(DEFAULT_PERSISTENT_CONFIG.wrapUpLeadMinutes).description("Minimum minutes remaining before entering wrapping_up phase."),
  wrapUpLeadRatio: Schema.number().min(0.05).max(0.45).default(DEFAULT_PERSISTENT_CONFIG.wrapUpLeadRatio).description("Fraction of total budget remaining before entering wrapping_up phase."),
  requireSelfAudit: Schema.boolean().default(DEFAULT_PERSISTENT_CONFIG.requireSelfAudit).description("Require one adversarial self-audit review pass before persistent_finish succeeds."),
  cooldownMs: Schema.number().min(250).max(6e4).default(DEFAULT_PERSISTENT_CONFIG.cooldownMs).description("Cooldown delay in milliseconds between autonomous turns."),
  maxConsecutiveErrors: Schema.number().min(1).max(20).default(DEFAULT_PERSISTENT_CONFIG.maxConsecutiveErrors).description("Consecutive transient errors before tripping the circuit breaker."),
  maxStagnantTurns: Schema.number().min(2).max(20).default(DEFAULT_PERSISTENT_CONFIG.maxStagnantTurns).description("Consecutive stagnant turns without progress before tripping the circuit breaker."),
  baseRetryDelayMs: Schema.number().min(500).max(6e4).default(DEFAULT_PERSISTENT_CONFIG.baseRetryDelayMs).description("Initial exponential backoff delay for transient errors (ms)."),
  maxRetryDelayMs: Schema.number().min(500).max(6e5).default(DEFAULT_PERSISTENT_CONFIG.maxRetryDelayMs).description("Maximum exponential backoff delay for transient errors (ms)."),
  resumeOnStartup: Schema.boolean().default(DEFAULT_PERSISTENT_CONFIG.resumeOnStartup).description("Auto-resume previously running persistent sessions after host restart."),
  enableBrowserNotifications: Schema.boolean().default(DEFAULT_PERSISTENT_CONFIG.enableBrowserNotifications).description("Allow browser desktop notifications when a persistent run finishes or pauses."),
  stateDir: Schema.string().description("Optional custom directory for persisted persistent-mode session files.")
});
function apply(ctx, config = {}) {
  let controller;
  const service = new PersistentModeService({
    config,
    onHardDeadline: (sessionId) => {
      controller?.cancelScheduled(sessionId);
    }
  });
  ctx.reflect.provide("persistentMode", service);
  controller = attachPersistentLoopDriver(ctx, service);
  const disposeTools = registerPersistentTools(ctx, service);
  ctx.effect(() => () => {
    disposeTools();
    controller?.dispose();
    service.dispose();
  }, "persistent-mode: core lifecycle");
  ctx.inject(["commands"], (cmdCtx) => {
    const disposeCommand = registerPersistentCommand(cmdCtx, service, controller);
    cmdCtx.effect(() => disposeCommand, "persistent-mode: slash command");
  });
  ctx.inject(["webServer"], (webCtx) => {
    const webServer = webCtx.get("webServer") ?? webCtx.webServer;
    if (!webServer) return;
    const disposeHttp = mountPersistentHttpBridge(webServer, service, controller);
    webCtx.effect(() => disposeHttp, "persistent-mode: webServer bridge");
  });
}
var src_default = {
  name,
  inject,
  Config,
  apply
};
export {
  ABSOLUTE_MAX_DURATION_MINUTES,
  API_PREFIX,
  Config,
  DEFAULT_PERSISTENT_CONFIG,
  DURATION_PRESETS_MINUTES,
  MESSAGES,
  MIN_DURATION_MINUTES,
  PersistentModeService,
  PersistentStorage,
  apply,
  buildUltraSubagentProtocolPrompt,
  clampDurationMinutes,
  classifyErrorObject,
  classifyTurnEndReason,
  computeBackoffDelayMs,
  computeTurnFingerprint,
  createPersistentTools,
  src_default as default,
  detectBrowserLocale,
  evaluateStagnation,
  executePersistentCommand,
  executeUltraCommand,
  formatDurationMs,
  formatPresetMinutes,
  inject,
  isActivePersistentStatus,
  isTerminalPersistentStatus,
  mountPersistentHttpBridge,
  name,
  parseDurationMinutes,
  sanitizeConfig,
  sanitizeSessionId,
  translate,
  waitForAgentIdle
};
//# sourceMappingURL=index.js.map