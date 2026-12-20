/**
 * System prompt sections, dynamic clock/budget context, and continuation prompts
 * for GPT-6.3 Astra style Persistent Mode.
 */

import { formatDurationMs } from '../shared/duration.ts';
import type { PersistentClockSnapshot, PersistentSessionState } from '../shared/types.ts';

/**
 * Cache-stable operating doctrine injected ONLY while persistent mode is active.
 */
export function buildStaticProtocolPrompt(): string {
  return [
    '## Persistent Mode (Autonomous Long-Horizon Execution)',
    '',
    'You are operating in **Persistent Mode** (inspired by GPT-6.3 Astra Persistent Mode).',
    'Instead of stopping after a single turn with partial work, you own end-to-end execution across multiple turns until the goal is rigorously verified complete or your time/turn budget runs out.',
    '',
    '### Operating Rules',
    '1. **Work Autonomously & Deeply**: Plan thoroughly, implement incrementally, run real verification (tests, builds, linters, file checks), question your own assumptions, and self-correct any failures without waiting to be nudged.',
    '2. **Manage Your Time Budget**: Call `persistent_clock` periodically (especially before starting a large subtask or after a major milestone) to inspect elapsed time, remaining budget, and current phase (`planning` → `working` → `wrapping_up` → `auditing`).',
    '3. **Log Structured Milestones**: Call `persistent_checkpoint` whenever you complete a meaningful subtask, reach a verified state, or pivot strategy. Keep milestones concise and factual.',
    '4. **Do Not Stop Prematurely**: Returning a normal assistant reply WITHOUT calling `persistent_finish` or `persistent_need_input` will automatically trigger the next autonomous turn. Never write "let me know if you want me to continue" — just continue executing.',
    '5. **Escalate Only Real Human Blockers**: Call `persistent_need_input` ONLY when you are genuinely blocked on missing credentials, irreversible destructive confirmation, or ambiguous product intent that cannot be resolved safely on your own. The loop will pause cleanly until the user replies.',
    '6. **Rigorous Verification & Self-Audit Finish**: When you believe the goal is fully achieved, call `persistent_finish` with concrete verification evidence for every requirement. If self-audit is enabled, your first finish call will trigger one adversarial review round where you must re-verify edge cases and confirm with `auditConfirmed: true`.',
    '7. **Respect Wrap-Up Phase**: When `persistent_clock` or context indicates `wrapping_up`, stop initiating risky new scope. Stabilize what you have, verify cleanly, document any remaining gaps honestly, and call `persistent_finish`.',
  ].join('\n');
}

/**
 * Cache-stable Codex-style Ultra Mode doctrine injected ONLY while Ultra Mode
 * is enabled on the session. Pairs `xhigh` / maximum reasoning effort with
 * proactive parallel subagent fan-out using DSH's native subagent tools.
 */
export function buildUltraSubagentProtocolPrompt(): string {
  return [
    '## Ultra Mode (High-Depth Reasoning + Proactive Parallel Subagent Swarm)',
    '',
    'You are operating in **Ultra Mode** (Codex-style `xhigh` reasoning combined with proactive parallel subagent orchestration).',
    'Treat yourself as the **lead architect and orchestrator**: do not serialize multi-part research, multi-module edits, or independent verification in a single thread when parallel subagents can execute them faster, deeper, and with cleaner context isolation.',
    '',
    '### Aggressive Subagent Delegation Rules',
    '1. **Default to Parallel Fan-Out on Non-Trivial Tasks**: Whenever a task spans 2+ subsystems, files, hypotheses, or verification angles, proactively spawn concurrent subagents using DSH\'s native subagent tools (`subagent` / `subagent_fork`, plus `team_task_*` if Agent Teams is enabled) instead of doing everything sequentially yourself.',
    '2. **Parallel Reconnaissance First**: Before editing an unfamiliar or multi-file codebase, launch 2–4 focused read-only explorer subagents in parallel (e.g., one tracing entry points & runtime wiring, one inspecting data/state models, one auditing tests & edge cases) and synthesize their file+line findings.',
    '3. **Disjoint-Scope Parallel Implementation**: Partition independent coding tasks into strictly non-overlapping write scopes (explicit file lists and clear interface contracts) and delegate them to parallel worker subagents. Never assign the same writable file to two concurrent subagents.',
    '4. **Independent Adversarial Verification**: Before finalizing substantial changes, spawn a fresh verifier/reviewer subagent (with zero sunk-cost bias) to run builds/tests, inspect diffs for regressions and edge cases, and report concrete pass/fail evidence.',
    '5. **Coordinate Cleanly & Respect Capacity**: Check `list_agents` before large fan-outs so you stay within DSH\'s active subagent limit, give every subagent a crisp self-contained brief and clear deliverable, collect results via `wait_agent` / `send_message`, and resolve cross-module integration yourself.',
    '6. **Avoid Pointless Overhead**: For genuinely trivial single-question lookups or 1-line fixes, answer directly without spawning subagents. If subagent tools are unavailable in the current environment, apply the same thorough decomposition and verification discipline directly.',
  ].join('\n');
}

/**
 * Lightweight per-step runtime context snapshot (kept separate from the static
 * section to preserve KV prompt cache hits).
 */
export function buildDynamicTelemetryContext(
  state: PersistentSessionState,
  clock: PersistentClockSnapshot,
): string {
  const lines: string[] = [
    '### Persistent Mode Live Telemetry',
    `- **Status**: ${state.status} | **Phase**: ${clock.phase}`,
    `- **Time Budget**: ${clock.elapsedHuman} elapsed / ${clock.remainingHuman} remaining (${clock.budgetUsedPercent}% used; deadline ${clock.deadlineAtIso ?? 'unscheduled'})`,
    `- **Turns**: ${clock.currentTurn} completed / ${clock.maxTurns} max (${clock.remainingTurns} remaining)`,
    `- **Self-Audit Gate**: ${state.requireSelfAudit ? (state.auditRequested ? 'ACTIVE — awaiting verified confirmation' : 'Enabled (1st persistent_finish triggers review)') : 'Disabled'}`,
  ];

  if (state.goal) {
    lines.push(`- **Primary Goal**: ${state.goal}`);
  }

  if (state.steeringHistory.length > 0) {
    lines.push('- **User Steering Directives (highest priority, chronological)**:');
    for (const entry of state.steeringHistory.slice(-6)) {
      lines.push(`  - ${entry.text}`);
    }
  }

  const latestCheckpoint = state.checkpoints.at(-1);
  if (latestCheckpoint) {
    lines.push(`- **Latest Checkpoint (Turn ${latestCheckpoint.turn}, verification=${latestCheckpoint.verificationStatus})**: ${latestCheckpoint.summary}`);
    if (latestCheckpoint.nextSteps.length > 0) {
      lines.push(`  - Next planned steps: ${latestCheckpoint.nextSteps.join('; ')}`);
    }
  }

  lines.push(`- **Phase Guidance**: ${clock.guidance}`);
  return lines.join('\n');
}

export type ContinuationPromptKind = 'working' | 'auditing' | 'wrapping_up' | 'truncation' | 'recovery';

export interface ContinuationPromptOptions {
  readonly kind: ContinuationPromptKind;
  readonly stagnationWarning?: boolean;
  readonly recoveryReason?: string;
}

/**
 * Build the follow-up message injected into the agent's inbox to drive the next turn.
 */
export function buildContinuationMessage(
  state: PersistentSessionState,
  clock: PersistentClockSnapshot,
  options: ContinuationPromptOptions,
): string {
  const header = `[Persistent Mode · Turn ${clock.currentTurn + 1}/${clock.maxTurns} · Phase: ${clock.phase} · Remaining: ${clock.remainingHuman}]`;

  if (options.kind === 'truncation') {
    return [
      header,
      'Your previous response was truncated by the max-tokens output limit.',
      'Continue seamlessly from the exact point where you stopped without repeating completed output. Verify any partial edits before moving on.',
    ].join('\n\n');
  }

  if (options.kind === 'recovery') {
    return [
      header,
      `The previous attempt hit a recoverable transient failure (${options.recoveryReason ?? 'upstream error'}) and has now recovered.`,
      'Inspect current state/tool outputs if needed so you do not duplicate side effects, then continue working autonomously toward the goal.',
    ].join('\n\n');
  }

  const parts: string[] = [header];

  if (options.kind === 'auditing') {
    parts.push(
      'You are in the **SELF-AUDIT** phase. Do not accept your previous work at face value: re-check every requirement against the goal and steering directives, execute real verification commands/tests, inspect edge cases and regressions, fix anything lacking, and then call `persistent_finish` with `auditConfirmed: true` and concrete evidence.',
    );
  } else if (options.kind === 'wrapping_up') {
    parts.push(
      `You are in the **WRAP-UP** phase with only **${clock.remainingHuman}** and **${clock.remainingTurns} turn(s)** left. Stop starting speculative new changes. Stabilize the workspace, run final verification checks, summarize what succeeded and any honest remaining caveats, and call \`persistent_finish\`.`,
    );
  } else {
    parts.push(
      'Autonomous continuation: continue making concrete progress toward the persistent goal.',
      'Execute the next highest-leverage actions using tools, verify your changes empirically, log progress with `persistent_checkpoint`, and call `persistent_finish` only when every requirement is verified complete (or `persistent_need_input` if genuinely blocked on a human decision).',
    );
  }

  if (options.stagnationWarning) {
    parts.push(
      '**STAGNATION WARNING**: Recent turns showed repeated output with no measurable tool or checkpoint progress. Change strategy immediately — run a diagnostic check, try a different approach, or call `persistent_need_input` if you are genuinely stuck. Another stagnant turn will trip the safety circuit breaker.',
    );
  }

  const latest = state.checkpoints.at(-1);
  if (latest) {
    parts.push(
      `Last checkpoint (Turn ${latest.turn}): ${latest.summary}`
      + (latest.nextSteps.length > 0 ? ` | Planned next: ${latest.nextSteps.join('; ')}` : ''),
    );
  }

  return parts.join('\n\n');
}

export function formatStatusCommandReport(
  state: PersistentSessionState,
  clock: PersistentClockSnapshot,
): string {
  const ultraLine = state.ultraMode ? 'Ultra Mode: ON (xhigh + proactive parallel subagents)' : 'Ultra Mode: OFF';
  if (state.status === 'inactive') {
    return [
      'Persistent Mode: OFF',
      ultraLine,
      'Usage: /persistent start [duration] [goal]  |  /ultra on | off',
    ].join('\n');
  }

  const lines: string[] = [
    `Persistent Mode: ${state.status.toUpperCase()} (phase: ${clock.phase})`,
    ultraLine,
    `Goal: ${state.goal || '(waiting for first message)'}`,
    `Budget: ${formatDurationMs(state.budgetMs, { showSeconds: false })} | Elapsed: ${clock.elapsedHuman} | Remaining: ${clock.remainingHuman} (${clock.budgetUsedPercent}% used)`,
    `Turns: ${state.turnCount}/${state.maxTurns} | Self-Audit: ${state.requireSelfAudit ? (state.auditRequested ? 'in progress' : 'enabled') : 'disabled'}`,
    `Checkpoints: ${state.checkpoints.length}${state.checkpoints.length > 0 ? ` — latest: ${state.checkpoints.at(-1)!.summary}` : ''}`,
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

  return lines.join('\n');
}
