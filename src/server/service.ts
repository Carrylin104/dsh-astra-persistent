/**
 * Core Persistent Mode state machine, budget/phase engine, guardrails,
 * hard-deadline timers, persistence, and live SSE event dispatcher.
 */

import { randomUUID } from 'node:crypto';
import {
  ABSOLUTE_MAX_DURATION_MINUTES,
  clampDurationMinutes,
  formatDurationMs,
} from '../shared/duration.ts';
import {
  DEFAULT_PERSISTENT_CONFIG,
  isActivePersistentStatus,
  type ArmPersistentInput,
  type ErrorCategory,
  type ExtendPersistentInput,
  type FinishPersistentInput,
  type FinishPersistentResult,
  type NeedInputPayload,
  type PersistentCheckpoint,
  type PersistentClockSnapshot,
  type PersistentPhase,
  type PersistentPluginConfig,
  type PersistentSessionState,
  type PersistentSseEvent,
  type PersistentStatus,
  type RecordCheckpointInput,
  type StartPersistentInput,
} from '../shared/types.ts';
import { classifyTurnEndReason, computeBackoffDelayMs } from './error-classifier.ts';
import { evaluateStagnation, type TurnProgressObservation } from './stagnation.ts';
import { PersistentStorage } from './storage.ts';

export type ContinuationDecision =
  | { readonly action: 'none'; readonly reason: string }
  | { readonly action: 'pause_user'; readonly reason: string }
  | {
      readonly action: 'continue';
      readonly delayMs: number;
      readonly reason: string;
      readonly stagnationWarning: boolean;
    }
  | { readonly action: 'continue_truncation'; readonly delayMs: number; readonly reason: string }
  | { readonly action: 'compact_and_continue'; readonly delayMs: number; readonly reason: string }
  | {
      readonly action: 'retry_after_backoff';
      readonly delayMs: number;
      readonly attempt: number;
      readonly maxAttempts: number;
      readonly category: ErrorCategory;
      readonly reason: string;
    }
  | { readonly action: 'stop_budget'; readonly reason: string }
  | { readonly action: 'stop_circuit_breaker'; readonly reason: string };

export interface PersistentServiceOptions {
  readonly config?: Partial<PersistentPluginConfig>;
  readonly now?: () => number;
  readonly random?: () => number;
  readonly storage?: PersistentStorage | null;
  readonly onHardDeadline?: (sessionId: string, state: PersistentSessionState) => void;
}

export type PersistentEventListener = (event: PersistentSseEvent) => void;

const SELF_AUDIT_INSTRUCTIONS = [
  'SELF-AUDIT GATE TRIGGERED (required before finalizing):',
  '1. Re-read the original goal and every user steering instruction carefully.',
  '2. Verify EVERY claimed requirement with real checks, tests, builds, or file reads — do not rely on assumptions.',
  '3. Inspect edge cases, regressions, error handling, and leftover temporary artifacts.',
  '4. Fix any gap or imperfection you discover.',
  '5. Once fully verified, call `persistent_finish` again with `auditConfirmed: true` and concrete verification evidence.',
].join('\n');

export function sanitizeConfig(
  base: PersistentPluginConfig,
  patch: Partial<PersistentPluginConfig>,
): PersistentPluginConfig {
  const maxDurationMinutes = patch.maxDurationMinutes !== undefined
    ? clampDurationMinutes(patch.maxDurationMinutes, ABSOLUTE_MAX_DURATION_MINUTES)
    : clampDurationMinutes(base.maxDurationMinutes, ABSOLUTE_MAX_DURATION_MINUTES);

  const defaultDurationMinutes = patch.defaultDurationMinutes !== undefined
    ? clampDurationMinutes(patch.defaultDurationMinutes, maxDurationMinutes)
    : clampDurationMinutes(base.defaultDurationMinutes, maxDurationMinutes);

  const maxTurns = patch.maxTurns !== undefined && Number.isFinite(patch.maxTurns)
    ? Math.max(1, Math.min(500, Math.round(patch.maxTurns)))
    : base.maxTurns;

  const wrapUpLeadMinutes = patch.wrapUpLeadMinutes !== undefined && Number.isFinite(patch.wrapUpLeadMinutes)
    ? Math.max(1, Math.min(180, Math.round(patch.wrapUpLeadMinutes)))
    : base.wrapUpLeadMinutes;

  const wrapUpLeadRatio = patch.wrapUpLeadRatio !== undefined && Number.isFinite(patch.wrapUpLeadRatio)
    ? Math.max(0.05, Math.min(0.45, patch.wrapUpLeadRatio))
    : base.wrapUpLeadRatio;

  const cooldownMs = patch.cooldownMs !== undefined && Number.isFinite(patch.cooldownMs)
    ? Math.max(250, Math.min(60_000, Math.round(patch.cooldownMs)))
    : base.cooldownMs;

  const maxConsecutiveErrors = patch.maxConsecutiveErrors !== undefined && Number.isFinite(patch.maxConsecutiveErrors)
    ? Math.max(1, Math.min(20, Math.round(patch.maxConsecutiveErrors)))
    : base.maxConsecutiveErrors;

  const maxStagnantTurns = patch.maxStagnantTurns !== undefined && Number.isFinite(patch.maxStagnantTurns)
    ? Math.max(2, Math.min(20, Math.round(patch.maxStagnantTurns)))
    : base.maxStagnantTurns;

  const baseRetryDelayMs = patch.baseRetryDelayMs !== undefined && Number.isFinite(patch.baseRetryDelayMs)
    ? Math.max(500, Math.min(60_000, Math.round(patch.baseRetryDelayMs)))
    : base.baseRetryDelayMs;

  const maxRetryDelayMs = patch.maxRetryDelayMs !== undefined && Number.isFinite(patch.maxRetryDelayMs)
    ? Math.max(baseRetryDelayMs, Math.min(600_000, Math.round(patch.maxRetryDelayMs)))
    : Math.max(baseRetryDelayMs, base.maxRetryDelayMs);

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
    stateDir: patch.stateDir ?? base.stateDir,
  };
}

export class PersistentModeService {
  private config: PersistentPluginConfig;
  private readonly now: () => number;
  private readonly random: () => number;
  private readonly storage: PersistentStorage | null;
  private readonly onHardDeadline?: (sessionId: string, state: PersistentSessionState) => void;
  private readonly sessions = new Map<string, PersistentSessionState>();
  private readonly deadlineTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly listeners = new Set<PersistentEventListener>();
  private readonly compactedThisRun = new Set<string>();
  private disposed = false;

  constructor(options: PersistentServiceOptions = {}) {
    this.now = options.now ?? (() => Date.now());
    this.random = options.random ?? Math.random;
    this.onHardDeadline = options.onHardDeadline;

    const initialConfig = sanitizeConfig(DEFAULT_PERSISTENT_CONFIG, options.config ?? {});
    this.storage = options.storage === null
      ? null
      : (options.storage ?? new PersistentStorage(initialConfig.stateDir));

    const persistedOverride = this.storage?.loadConfigOverride();
    this.config = persistedOverride
      ? sanitizeConfig(initialConfig, persistedOverride)
      : initialConfig;

    this.restorePersistedSessions();
  }

  getConfig(): PersistentPluginConfig {
    return { ...this.config };
  }

  updateConfig(patch: Partial<PersistentPluginConfig>): PersistentPluginConfig {
    this.config = sanitizeConfig(this.config, patch);
    this.storage?.saveConfigOverride(this.config);
    this.broadcast({
      type: 'config',
      config: this.getConfig(),
      serverTime: this.now(),
    });
    return this.getConfig();
  }

  resetConfig(): PersistentPluginConfig {
    return this.updateConfig({
      ...DEFAULT_PERSISTENT_CONFIG,
      stateDir: this.config.stateDir,
    });
  }

  subscribe(listener: PersistentEventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  listSessions(): PersistentSessionState[] {
    return [...this.sessions.values()].sort((a, b) => b.updatedAt - a.updatedAt);
  }

  listActiveSessions(): PersistentSessionState[] {
    return this.listSessions().filter(s => isActivePersistentStatus(s.status));
  }

  getState(sessionId: string): PersistentSessionState {
    const existing = this.sessions.get(sessionId);
    if (existing !== undefined) return existing;
    return this.createInactiveState(sessionId);
  }

  isSessionActive(sessionId: string): boolean {
    const state = this.sessions.get(sessionId);
    return state !== undefined && isActivePersistentStatus(state.status);
  }

  isSessionPromptEnabled(sessionId: string): boolean {
    const state = this.sessions.get(sessionId);
    if (!state) return false;
    return state.status === 'running'
      || state.status === 'recovering'
      || state.status === 'paused_need_input';
  }

  isUltraActive(sessionId: string): boolean {
    return this.sessions.get(sessionId)?.ultraMode === true;
  }

  setUltraMode(sessionId: string, enabled: boolean, effort?: string): PersistentSessionState {
    const existing = this.sessions.get(sessionId) ?? this.createInactiveState(sessionId);
    const normalizedEffort = effort !== undefined
      ? (effort.trim().toLowerCase() || 'auto')
      : existing.ultraEffort;
    const nextEffort = normalizedEffort === 'auto' ? undefined : normalizedEffort;

    if (Boolean(existing.ultraMode) === enabled && existing.ultraEffort === nextEffort) {
      return existing;
    }
    const now = this.now();
    if (!enabled && existing.status === 'inactive' && nextEffort === undefined) {
      this.sessions.delete(sessionId);
      this.storage?.deleteSession(sessionId);
      const inactive = this.createInactiveState(sessionId);
      this.broadcast({
        type: 'state',
        sessionId,
        state: inactive,
        serverTime: now,
      });
      return inactive;
    }
    return this.commit({
      ...existing,
      ultraMode: enabled,
      ultraEffort: nextEffort,
      updatedAt: now,
    });
  }

  /**
   * Arm persistent mode before the user sends their goal message.
   */
  arm(sessionId: string, input: ArmPersistentInput = {}): PersistentSessionState {
    this.clearDeadlineTimer(sessionId);
    this.compactedThisRun.delete(sessionId);
    const previousSession = this.sessions.get(sessionId);
    const previousUltra = previousSession?.ultraMode === true;
    const previousUltraEffort = previousSession?.ultraEffort;
    const durationMin = clampDurationMinutes(
      input.durationMinutes ?? this.config.defaultDurationMinutes,
      this.config.maxDurationMinutes,
    );
    const maxTurns = this.normalizeMaxTurns(input.maxTurns);
    const now = this.now();

    const next: PersistentSessionState = {
      sessionId,
      goal: '',
      status: 'armed',
      phase: 'planning',
      budgetMs: durationMin * 60_000,
      totalPausedMs: 0,
      turnCount: 0,
      maxTurns,
      requireSelfAudit: input.requireSelfAudit ?? this.config.requireSelfAudit,
      auditRequested: false,
      checkpoints: [],
      steeringHistory: [],
      consecutiveErrors: 0,
      stagnationCount: 0,
      ...(previousUltra ? { ultraMode: true } : {}),
      ...(previousUltraEffort ? { ultraEffort: previousUltraEffort } : {}),
      updatedAt: now,
    };
    return this.commit(next);
  }

  /**
   * Immediately start persistent mode on a session.
   */
  start(sessionId: string, input: StartPersistentInput = {}): PersistentSessionState {
    this.clearDeadlineTimer(sessionId);
    this.compactedThisRun.delete(sessionId);
    const existing = this.sessions.get(sessionId);
    const durationMin = clampDurationMinutes(
      input.durationMinutes ?? (existing?.status === 'armed' ? Math.round(existing.budgetMs / 60_000) : this.config.defaultDurationMinutes),
      this.config.maxDurationMinutes,
    );
    const budgetMs = durationMin * 60_000;
    const maxTurns = this.normalizeMaxTurns(input.maxTurns ?? (existing?.status === 'armed' ? existing.maxTurns : undefined));
    const requireSelfAudit = input.requireSelfAudit ?? (existing?.status === 'armed' ? existing.requireSelfAudit : this.config.requireSelfAudit);
    const now = this.now();
    const deadlineAt = now + budgetMs;

    const next: PersistentSessionState = {
      sessionId,
      goal: (input.goal ?? existing?.goal ?? '').trim(),
      status: 'running',
      phase: this.computePhase({
        budgetMs,
        remainingMs: budgetMs,
        turnCount: 0,
        maxTurns,
        auditRequested: false,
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
      ...(existing?.ultraMode ? { ultraMode: true } : {}),
      ...(existing?.ultraEffort ? { ultraEffort: existing.ultraEffort } : {}),
      updatedAt: now,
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
  onUserMessage(sessionId: string, text: string): PersistentSessionState {
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status === 'inactive') {
      return this.getState(sessionId);
    }

    const trimmed = text.trim();
    const now = this.now();

    if (existing.status === 'armed') {
      return this.start(sessionId, {
        goal: trimmed,
        durationMinutes: Math.round(existing.budgetMs / 60_000),
        maxTurns: existing.maxTurns,
        requireSelfAudit: existing.requireSelfAudit,
      });
    }

    if (existing.status === 'paused_need_input' || existing.status === 'paused_user') {
      const source = existing.status === 'paused_need_input' ? 'input_reply' : 'chat';
      const resumed = this.resumeInternal(existing, now, trimmed.length > 0 ? { text: trimmed, source } : undefined);
      return resumed;
    }

    if (existing.status === 'running' || existing.status === 'recovering') {
      if (!existing.goal && trimmed.length > 0) {
        return this.commit({
          ...existing,
          goal: trimmed,
          status: 'running',
          recovery: undefined,
          stagnationCount: 0,
          updatedAt: now,
        });
      }
      if (trimmed.length > 0) {
        return this.commit({
          ...existing,
          status: 'running',
          recovery: undefined,
          stagnationCount: 0,
          steeringHistory: [
            ...existing.steeringHistory,
            { id: randomUUID(), text: trimmed, source: 'chat', timestamp: now },
          ],
          updatedAt: now,
        });
      }
    }

    return existing;
  }

  pause(sessionId: string, reason?: string): PersistentSessionState {
    const existing = this.sessions.get(sessionId);
    if (!existing) return this.getState(sessionId);
    if (existing.status !== 'running' && existing.status !== 'recovering' && existing.status !== 'paused_need_input') {
      return existing;
    }

    this.clearDeadlineTimer(sessionId);
    const now = this.now();
    return this.commit({
      ...existing,
      status: 'paused_user',
      pausedAt: existing.pausedAt ?? now,
      recovery: undefined,
      stopReason: reason ?? 'Paused by user',
      updatedAt: now,
    });
  }

  resume(sessionId: string): PersistentSessionState {
    const existing = this.sessions.get(sessionId);
    if (!existing) {
      throw new Error(`Persistent mode is not active for session "${sessionId}".`);
    }
    if (existing.status === 'running') return existing;
    if (
      existing.status !== 'paused_user'
      && existing.status !== 'paused_need_input'
      && existing.status !== 'stopped_circuit_breaker'
      && existing.status !== 'recovering'
    ) {
      throw new Error(`Cannot resume persistent mode from status "${existing.status}". Extend or start a new run.`);
    }
    return this.resumeInternal(existing, this.now());
  }

  extend(sessionId: string, input: ExtendPersistentInput): PersistentSessionState {
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status === 'inactive') {
      throw new Error(`Persistent mode is not active for session "${sessionId}".`);
    }

    const now = this.now();
    const addMinutes = input.addMinutes !== undefined && Number.isFinite(input.addMinutes)
      ? Math.max(0, Math.round(input.addMinutes))
      : 0;
    const addTurns = input.addTurns !== undefined && Number.isFinite(input.addTurns)
      ? Math.max(0, Math.round(input.addTurns))
      : 0;

    const addMs = addMinutes * 60_000;
    const maxBudgetMs = this.config.maxDurationMinutes * 60_000;
    const nextBudgetMs = Math.min(maxBudgetMs, existing.budgetMs + addMs);
    const actualAddedMs = Math.max(0, nextBudgetMs - existing.budgetMs);

    const baseDeadline = existing.deadlineAt !== undefined
      ? Math.max(existing.deadlineAt, now)
      : now + existing.budgetMs;
    const nextDeadlineAt = existing.status === 'armed'
      ? undefined
      : baseDeadline + (actualAddedMs > 0 ? actualAddedMs : addMs);

    const nextMaxTurns = Math.min(500, existing.maxTurns + addTurns);
    const nextStatus: PersistentStatus =
      existing.status === 'stopped_budget' ? 'paused_user' : existing.status;

    const remainingMs = nextDeadlineAt !== undefined ? Math.max(0, nextDeadlineAt - now) : nextBudgetMs;
    const nextPhase = this.computePhase({
      budgetMs: nextBudgetMs,
      remainingMs,
      turnCount: existing.turnCount,
      maxTurns: nextMaxTurns,
      auditRequested: existing.auditRequested,
    });

    const next: PersistentSessionState = {
      ...existing,
      status: nextStatus,
      phase: nextPhase,
      budgetMs: nextBudgetMs,
      deadlineAt: nextDeadlineAt,
      pausedAt: nextStatus === 'paused_user' ? (existing.pausedAt ?? now) : existing.pausedAt,
      maxTurns: nextMaxTurns,
      stopReason: nextStatus === 'paused_user' && existing.status === 'stopped_budget'
        ? 'Budget extended — ready to resume'
        : existing.stopReason,
      updatedAt: now,
    };

    const committed = this.commit(next);
    if (committed.status === 'running') {
      this.scheduleHardDeadline(committed);
    }
    return committed;
  }

  steer(sessionId: string, instruction: string, source: 'command' | 'ui' = 'command'): PersistentSessionState {
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status === 'inactive') {
      throw new Error(`Persistent mode is not active for session "${sessionId}".`);
    }
    const trimmed = instruction.trim();
    if (!trimmed) {
      throw new Error('Steering instruction cannot be empty.');
    }
    const now = this.now();
    const next: PersistentSessionState = {
      ...existing,
      goal: existing.goal || trimmed,
      steeringHistory: [
        ...existing.steeringHistory,
        { id: randomUUID(), text: trimmed, source, timestamp: now },
      ],
      stagnationCount: 0,
      updatedAt: now,
    };
    return this.commit(next);
  }

  stop(sessionId: string, reason = 'Stopped by user'): PersistentSessionState {
    this.clearDeadlineTimer(sessionId);
    this.compactedThisRun.delete(sessionId);
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status === 'inactive') {
      return this.getState(sessionId);
    }
    if (existing.status === 'armed') {
      return this.dismiss(sessionId);
    }
    return this.commit({
      ...existing,
      status: 'stopped_user',
      pendingInput: undefined,
      recovery: undefined,
      stopReason: reason,
      updatedAt: this.now(),
    });
  }

  dismiss(sessionId: string): PersistentSessionState {
    this.clearDeadlineTimer(sessionId);
    this.compactedThisRun.delete(sessionId);
    const prev = this.sessions.get(sessionId);
    const preserveUltra = prev?.ultraMode === true;
    const preserveUltraEffort = prev?.ultraEffort;
    const now = this.now();
    if (preserveUltra || preserveUltraEffort) {
      return this.commit({
        ...this.createInactiveState(sessionId),
        ...(preserveUltra ? { ultraMode: true } : {}),
        ...(preserveUltraEffort ? { ultraEffort: preserveUltraEffort } : {}),
        updatedAt: now,
      });
    }
    this.sessions.delete(sessionId);
    this.storage?.deleteSession(sessionId);
    const inactive = this.createInactiveState(sessionId);
    this.broadcast({
      type: 'state',
      sessionId,
      state: inactive,
      serverTime: now,
    });
    return inactive;
  }

  /**
   * Tool handler: `persistent_clock`
   */
  getClockSnapshot(sessionId: string): PersistentClockSnapshot {
    const now = this.now();
    const state = this.getState(sessionId);
    const active = this.isSessionPromptEnabled(sessionId);

    if (!active || state.startedAt === undefined || state.deadlineAt === undefined) {
      return {
        active: false,
        nowIso: new Date(now).toISOString(),
        nowUnixMs: now,
        status: state.status,
        phase: state.phase,
        elapsedMs: 0,
        elapsedHuman: '0s',
        remainingMs: 0,
        remainingHuman: '0s',
        budgetMs: state.budgetMs,
        budgetUsedPercent: 0,
        currentTurn: state.turnCount,
        maxTurns: state.maxTurns,
        remainingTurns: Math.max(0, state.maxTurns - state.turnCount),
        auditRequested: state.auditRequested,
        checkpointCount: state.checkpoints.length,
        lastCheckpointSummary: state.checkpoints.at(-1)?.summary,
        guidance: 'Persistent mode is not currently running for this session.',
      };
    }

    const effectiveNow = state.pausedAt ?? now;
    const remainingMs = Math.max(0, state.deadlineAt - effectiveNow);
    const elapsedMs = Math.max(0, effectiveNow - state.startedAt - state.totalPausedMs);
    const budgetUsedPercent = state.budgetMs > 0
      ? Math.min(100, Math.round(((state.budgetMs - remainingMs) / state.budgetMs) * 100))
      : 100;
    const phase = this.computePhase({
      budgetMs: state.budgetMs,
      remainingMs,
      turnCount: state.turnCount,
      maxTurns: state.maxTurns,
      auditRequested: state.auditRequested,
    });

    if (phase !== state.phase && state.status === 'running') {
      this.commit({ ...state, phase, updatedAt: now });
    }

    const remainingTurns = Math.max(0, state.maxTurns - state.turnCount);
    const remainingHuman = formatDurationMs(remainingMs);
    const elapsedHuman = formatDurationMs(elapsedMs);

    let guidance: string;
    if (remainingMs === 0 || remainingTurns === 0) {
      guidance = 'BUDGET EXHAUSTED: Immediately summarize completed work, document remaining gaps, and call persistent_finish.';
    } else if (phase === 'auditing') {
      guidance = `SELF-AUDIT PHASE (${remainingHuman} / ${remainingTurns} turns left): Verify every requirement against actual evidence, fix any remaining issues, then call persistent_finish with auditConfirmed: true.`;
    } else if (phase === 'wrapping_up') {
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
      guidance,
    };
  }

  /**
   * Tool handler: `persistent_checkpoint`
   */
  recordCheckpoint(sessionId: string, input: RecordCheckpointInput): PersistentCheckpoint {
    const existing = this.sessions.get(sessionId);
    const now = this.now();
    const checkpoint: PersistentCheckpoint = {
      id: randomUUID(),
      turn: (existing?.turnCount ?? 0) + 1,
      timestamp: now,
      summary: input.summary.trim(),
      completedItems: input.completedItems.map(s => s.trim()).filter(Boolean),
      nextSteps: input.nextSteps.map(s => s.trim()).filter(Boolean),
      verificationStatus: input.verificationStatus,
      ...(input.blockers && input.blockers.length > 0
        ? { blockers: input.blockers.map(s => s.trim()).filter(Boolean) }
        : {}),
    };

    if (existing && isActivePersistentStatus(existing.status)) {
      this.commit({
        ...existing,
        checkpoints: [...existing.checkpoints, checkpoint],
        stagnationCount: 0,
        updatedAt: now,
      });
    }
    return checkpoint;
  }

  /**
   * Tool handler: `persistent_finish`
   * Implements dual-gate Self-Audit challenge when requireSelfAudit === true.
   */
  handleFinishRequest(sessionId: string, input: FinishPersistentInput): FinishPersistentResult {
    const existing = this.sessions.get(sessionId);
    const now = this.now();

    if (!existing || !isActivePersistentStatus(existing.status)) {
      return {
        accepted: false,
        status: existing?.status ?? 'inactive',
        phase: existing?.phase ?? 'working',
        message: 'Persistent mode is not active for this session.',
      };
    }

    const remainingMs = existing.deadlineAt !== undefined ? Math.max(0, existing.deadlineAt - now) : 0;
    const isNearHardCutoff = remainingMs <= 60_000 || existing.turnCount >= existing.maxTurns - 1;

    // Gate 1: require adversarial self-audit before accepting completion (unless hard cutoff imminent)
    if (existing.requireSelfAudit && !existing.auditRequested && !isNearHardCutoff) {
      const updated = this.commit({
        ...existing,
        status: 'running',
        phase: 'auditing',
        auditRequested: true,
        stagnationCount: 0,
        updatedAt: now,
      });
      return {
        accepted: false,
        status: updated.status,
        phase: updated.phase,
        message: 'Completion deferred for mandatory self-audit pass. Verify all requirements with real checks, fix any gaps, and call persistent_finish again with auditConfirmed: true.',
        auditInstructions: SELF_AUDIT_INSTRUCTIONS,
      };
    }

    // Gate 2: finalize run cleanly
    this.clearDeadlineTimer(sessionId);
    this.compactedThisRun.delete(sessionId);
    const completed = this.commit({
      ...existing,
      status: 'completed',
      phase: existing.auditRequested ? 'auditing' : existing.phase,
      pendingInput: undefined,
      recovery: undefined,
      stopReason: 'Goal verified and completed',
      finalReport: {
        summary: input.summary.trim(),
        verifiedCriteria: input.verifiedCriteria.map(c => ({
          criterion: c.criterion.trim(),
          evidence: c.evidence.trim(),
        })),
        remainingCaveats: (input.remainingCaveats ?? []).map(s => s.trim()).filter(Boolean),
        completedAt: now,
        audited: existing.auditRequested || Boolean(input.auditConfirmed),
      },
      updatedAt: now,
    });

    return {
      accepted: true,
      status: completed.status,
      phase: completed.phase,
      message: 'Persistent mode run completed and verified. Present your clear final summary to the user.',
    };
  }

  /**
   * Tool handler: `persistent_need_input`
   */
  handleNeedInput(sessionId: string, payload: NeedInputPayload): PersistentSessionState {
    const existing = this.sessions.get(sessionId);
    if (!existing || !isActivePersistentStatus(existing.status)) {
      return this.getState(sessionId);
    }

    this.clearDeadlineTimer(sessionId);
    const now = this.now();
    return this.commit({
      ...existing,
      status: 'paused_need_input',
      pausedAt: existing.pausedAt ?? now,
      recovery: undefined,
      pendingInput: {
        question: payload.question.trim(),
        context: payload.context.trim(),
        ...(payload.options && payload.options.length > 0
          ? { options: payload.options.map(o => o.trim()).filter(Boolean) }
          : {}),
        requestedAt: now,
      },
      stopReason: 'Waiting for user input',
      updatedAt: now,
    });
  }

  /**
   * Core decision engine called at `turn/end`.
   * Evaluates errors, user aborts, budgets, stagnation, and returns exact next action.
   */
  evaluateTurnEnd(
    sessionId: string,
    turnEndReason: unknown,
    observation: TurnProgressObservation,
    options: { readonly compactionAvailable?: boolean } = {},
  ): ContinuationDecision {
    const existing = this.sessions.get(sessionId);
    if (!existing || (existing.status !== 'running' && existing.status !== 'recovering')) {
      return { action: 'none', reason: `Session is ${existing?.status ?? 'inactive'}` };
    }

    const now = this.now();
    const classified = classifyTurnEndReason(turnEndReason);

    // 1. Agent disposed (host shutting down or session closed) — do not mark paused_user
    if (classified.category === 'disposed') {
      this.clearDeadlineTimer(sessionId);
      return { action: 'none', reason: 'Agent disposed' };
    }

    // 2. User-initiated abort — NEVER fight the user; pause immediately!
    if (classified.category === 'user_abort') {
      this.pause(sessionId, 'Paused after turn was aborted');
      return { action: 'pause_user', reason: classified.summary };
    }

    // 3. Hard time budget check
    const remainingMs = existing.deadlineAt !== undefined ? Math.max(0, existing.deadlineAt - now) : 0;
    if (remainingMs <= 0) {
      return this.tripBudgetStop(existing, 'Time budget reached', now);
    }

    // 4. Max-tokens truncation recovery
    if (classified.category === 'truncation') {
      const nextTurnCount = existing.turnCount + 1;
      if (nextTurnCount >= existing.maxTurns) {
        return this.tripBudgetStop(existing, `Maximum turns (${existing.maxTurns}) reached`, now);
      }
      const nextPhase = this.computePhase({
        budgetMs: existing.budgetMs,
        remainingMs,
        turnCount: nextTurnCount,
        maxTurns: existing.maxTurns,
        auditRequested: existing.auditRequested,
      });
      this.commit({
        ...existing,
        status: 'running',
        phase: nextPhase,
        turnCount: nextTurnCount,
        recovery: undefined,
        consecutiveErrors: 0,
        updatedAt: now,
      });
      return {
        action: 'continue_truncation',
        delayMs: Math.min(this.config.cooldownMs, remainingMs),
        reason: classified.summary,
      };
    }

    // 5. Context overflow: try compaction once if available, otherwise circuit break
    if (classified.category === 'context_overflow') {
      if (options.compactionAvailable && !this.compactedThisRun.has(sessionId)) {
        this.compactedThisRun.add(sessionId);
        return {
          action: 'compact_and_continue',
          delayMs: Math.min(this.config.cooldownMs, remainingMs),
          reason: classified.summary,
        };
      }
      return this.tripCircuitBreaker(existing, classified.summary, now);
    }

    // 6. Permanent provider errors -> immediate circuit breaker
    if (classified.category === 'permanent') {
      return this.tripCircuitBreaker(existing, classified.summary, now);
    }

    // 7. Transient / rate-limit errors -> exponential backoff up to maxConsecutiveErrors
    if (classified.category === 'rate_limit' || classified.category === 'transient') {
      const nextErrors = existing.consecutiveErrors + 1;
      if (nextErrors > this.config.maxConsecutiveErrors) {
        return this.tripCircuitBreaker(
          existing,
          `Circuit breaker tripped after ${this.config.maxConsecutiveErrors} consecutive errors: ${classified.summary}`,
          now,
        );
      }
      const delayMs = computeBackoffDelayMs({
        attempt: nextErrors,
        baseDelayMs: this.config.baseRetryDelayMs,
        maxDelayMs: this.config.maxRetryDelayMs,
        retryAfterMs: classified.retryAfterMs,
        random: this.random,
      });
      if (delayMs >= remainingMs) {
        return this.tripBudgetStop(existing, 'Time budget would expire during error recovery backoff', now);
      }
      this.commit({
        ...existing,
        status: 'recovering',
        consecutiveErrors: nextErrors,
        recovery: {
          attempt: nextErrors,
          maxAttempts: this.config.maxConsecutiveErrors,
          nextRetryAt: now + delayMs,
          reason: classified.summary,
          errorCategory: classified.category,
        },
        updatedAt: now,
      });
      return {
        action: 'retry_after_backoff',
        delayMs,
        attempt: nextErrors,
        maxAttempts: this.config.maxConsecutiveErrors,
        category: classified.category,
        reason: classified.summary,
      };
    }

    // 8. Healthy completed turn — evaluate maxTurns, stagnation, and schedule next autonomous turn
    const nextTurnCount = existing.turnCount + 1;
    if (nextTurnCount >= existing.maxTurns) {
      return this.tripBudgetStop(existing, `Maximum turns (${existing.maxTurns}) reached`, now);
    }

    const stagnation = evaluateStagnation({
      previousFingerprint: existing.lastTurnFingerprint,
      currentCount: existing.stagnationCount,
      maxStagnantTurns: this.config.maxStagnantTurns,
      observation,
    });

    if (stagnation.shouldTrip) {
      return this.tripCircuitBreaker(
        existing,
        `Stagnation circuit breaker tripped after ${stagnation.nextStagnationCount} consecutive turns with no measurable progress`,
        now,
      );
    }

    const nextPhase = this.computePhase({
      budgetMs: existing.budgetMs,
      remainingMs,
      turnCount: nextTurnCount,
      maxTurns: existing.maxTurns,
      auditRequested: existing.auditRequested,
    });

    this.commit({
      ...existing,
      status: 'running',
      phase: nextPhase,
      turnCount: nextTurnCount,
      consecutiveErrors: 0,
      recovery: undefined,
      stagnationCount: stagnation.nextStagnationCount,
      lastTurnFingerprint: stagnation.fingerprint,
      updatedAt: now,
    });

    return {
      action: 'continue',
      delayMs: Math.min(this.config.cooldownMs, Math.max(0, remainingMs - 500)),
      reason: nextPhase === 'wrapping_up'
        ? 'Wrap-up phase continuation'
        : nextPhase === 'auditing'
          ? 'Self-audit continuation'
          : 'Autonomous loop continuation',
      stagnationWarning: stagnation.shouldWarn,
    };
  }

  /**
   * Called right before dispatching a scheduled retry so status flips back from recovering -> running.
   */
  markRecoveryDispatched(sessionId: string): PersistentSessionState | undefined {
    const existing = this.sessions.get(sessionId);
    if (!existing || existing.status !== 'recovering') return existing;
    return this.commit({
      ...existing,
      status: 'running',
      recovery: undefined,
      updatedAt: this.now(),
    });
  }

  dispose(): void {
    this.disposed = true;
    for (const timer of this.deadlineTimers.values()) {
      clearTimeout(timer);
    }
    this.deadlineTimers.clear();
    this.listeners.clear();
  }

  private resumeInternal(
    existing: PersistentSessionState,
    now: number,
    steering?: { readonly text: string; readonly source: 'chat' | 'input_reply' },
  ): PersistentSessionState {
    const pausedDelta = existing.pausedAt !== undefined ? Math.max(0, now - existing.pausedAt) : 0;
    const shiftedDeadline = existing.deadlineAt !== undefined
      ? existing.deadlineAt + pausedDelta
      : now + existing.budgetMs;

    if (shiftedDeadline <= now) {
      throw new Error('Persistent time budget has expired. Extend the deadline before resuming.');
    }

    const remainingMs = shiftedDeadline - now;
    const nextPhase = this.computePhase({
      budgetMs: existing.budgetMs,
      remainingMs,
      turnCount: existing.turnCount,
      maxTurns: existing.maxTurns,
      auditRequested: existing.auditRequested,
    });

    const next: PersistentSessionState = {
      ...existing,
      status: 'running',
      phase: nextPhase,
      deadlineAt: shiftedDeadline,
      pausedAt: undefined,
      totalPausedMs: existing.totalPausedMs + pausedDelta,
      pendingInput: undefined,
      recovery: undefined,
      consecutiveErrors: 0,
      stagnationCount: 0,
      restartedOnHostBoot: undefined,
      stopReason: undefined,
      steeringHistory: steering
        ? [
            ...existing.steeringHistory,
            { id: randomUUID(), text: steering.text, source: steering.source, timestamp: now },
          ]
        : existing.steeringHistory,
      updatedAt: now,
    };

    const committed = this.commit(next);
    this.scheduleHardDeadline(committed);
    return committed;
  }

  private tripBudgetStop(
    existing: PersistentSessionState,
    reason: string,
    now: number,
  ): ContinuationDecision {
    this.clearDeadlineTimer(existing.sessionId);
    this.commit({
      ...existing,
      status: 'stopped_budget',
      phase: 'wrapping_up',
      recovery: undefined,
      stopReason: reason,
      updatedAt: now,
    });
    return { action: 'stop_budget', reason };
  }

  private tripCircuitBreaker(
    existing: PersistentSessionState,
    reason: string,
    now: number,
  ): ContinuationDecision {
    this.clearDeadlineTimer(existing.sessionId);
    this.commit({
      ...existing,
      status: 'stopped_circuit_breaker',
      recovery: undefined,
      stopReason: reason,
      updatedAt: now,
    });
    return { action: 'stop_circuit_breaker', reason };
  }

  private computePhase(input: {
    readonly budgetMs: number;
    readonly remainingMs: number;
    readonly turnCount: number;
    readonly maxTurns: number;
    readonly auditRequested: boolean;
  }): PersistentPhase {
    const remainingTurns = Math.max(0, input.maxTurns - input.turnCount);
    const wrapUpThresholdMs = Math.min(
      Math.round(input.budgetMs * 0.5),
      Math.max(
        this.config.wrapUpLeadMinutes * 60_000,
        Math.round(input.budgetMs * this.config.wrapUpLeadRatio),
      ),
    );

    if (input.auditRequested) {
      // Keep auditing unless hard cutoff is within 60s
      return input.remainingMs <= 60_000 ? 'wrapping_up' : 'auditing';
    }
    if (input.remainingMs <= wrapUpThresholdMs || remainingTurns <= 2) {
      return 'wrapping_up';
    }
    if (input.turnCount === 0) {
      return 'planning';
    }
    return 'working';
  }

  private scheduleHardDeadline(state: PersistentSessionState): void {
    this.clearDeadlineTimer(state.sessionId);
    if (this.disposed || state.status !== 'running' || state.deadlineAt === undefined) return;
    const delayMs = state.deadlineAt - this.now();
    // Cap individual setTimeout to 2^31 - 1 (approx 24.8 days; max budget is 24h so always safe)
    const boundedDelay = Math.max(0, Math.min(delayMs, 2_147_483_647));

    const timer = setTimeout(() => {
      this.deadlineTimers.delete(state.sessionId);
      if (this.disposed) return;
      const latest = this.sessions.get(state.sessionId);
      if (!latest || (latest.status !== 'running' && latest.status !== 'recovering')) return;
      if (latest.deadlineAt !== undefined && latest.deadlineAt > this.now() + 50) {
        this.scheduleHardDeadline(latest);
        return;
      }
      const stopped = this.commit({
        ...latest,
        status: 'stopped_budget',
        phase: 'wrapping_up',
        recovery: undefined,
        stopReason: 'Hard time deadline reached',
        updatedAt: this.now(),
      });
      this.onHardDeadline?.(state.sessionId, stopped);
    }, boundedDelay);

    if (typeof timer.unref === 'function') {
      timer.unref();
    }
    this.deadlineTimers.set(state.sessionId, timer);
  }

  private clearDeadlineTimer(sessionId: string): void {
    const existing = this.deadlineTimers.get(sessionId);
    if (existing !== undefined) {
      clearTimeout(existing);
      this.deadlineTimers.delete(sessionId);
    }
  }

  private restorePersistedSessions(): void {
    if (!this.storage) return;
    const now = this.now();
    for (const loaded of this.storage.loadAllSessions()) {
      if (loaded.status === 'running' || loaded.status === 'recovering') {
        if (loaded.deadlineAt !== undefined && loaded.deadlineAt <= now) {
          this.commit({
            ...loaded,
            status: 'stopped_budget',
            phase: 'wrapping_up',
            recovery: undefined,
            stopReason: 'Time budget expired while DSH host was offline',
            updatedAt: now,
          });
        } else if (this.config.resumeOnStartup) {
          const restored = this.commit({
            ...loaded,
            status: 'running',
            recovery: undefined,
            updatedAt: now,
          });
          this.scheduleHardDeadline(restored);
        } else {
          this.commit({
            ...loaded,
            status: 'paused_user',
            pausedAt: now,
            recovery: undefined,
            restartedOnHostBoot: true,
            stopReason: 'Paused safely after DSH host restart',
            updatedAt: now,
          });
        }
      } else {
        this.sessions.set(loaded.sessionId, loaded);
      }
    }
  }

  private normalizeMaxTurns(override?: number): number {
    if (override === undefined || !Number.isFinite(override)) return this.config.maxTurns;
    return Math.max(1, Math.min(500, Math.round(override)));
  }

  private createInactiveState(sessionId: string): PersistentSessionState {
    return {
      sessionId,
      goal: '',
      status: 'inactive',
      phase: 'planning',
      budgetMs: this.config.defaultDurationMinutes * 60_000,
      totalPausedMs: 0,
      turnCount: 0,
      maxTurns: this.config.maxTurns,
      requireSelfAudit: this.config.requireSelfAudit,
      auditRequested: false,
      checkpoints: [],
      steeringHistory: [],
      consecutiveErrors: 0,
      stagnationCount: 0,
      updatedAt: this.now(),
    };
  }

  private commit(state: PersistentSessionState): PersistentSessionState {
    this.sessions.set(state.sessionId, state);
    this.storage?.saveSession(state);
    this.broadcast({
      type: 'state',
      sessionId: state.sessionId,
      state,
      serverTime: this.now(),
    });
    return state;
  }

  private broadcast(event: PersistentSseEvent): void {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch {
        // Isolate subscriber exceptions
      }
    }
  }
}
