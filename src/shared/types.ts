/**
 * Shared types and defaults for dsh-astra-persistent (Node Host + Web Client).
 */

export type PersistentStatus =
  | 'inactive'
  | 'armed'
  | 'running'
  | 'paused_user'
  | 'paused_need_input'
  | 'recovering'
  | 'completed'
  | 'stopped_budget'
  | 'stopped_circuit_breaker'
  | 'stopped_user';

export type PersistentPhase = 'planning' | 'working' | 'auditing' | 'wrapping_up';

export type VerificationStatus = 'not_started' | 'in_progress' | 'passing' | 'failing';

export interface PersistentCheckpoint {
  readonly id: string;
  readonly turn: number;
  readonly timestamp: number;
  readonly summary: string;
  readonly completedItems: readonly string[];
  readonly nextSteps: readonly string[];
  readonly verificationStatus: VerificationStatus;
  readonly blockers?: readonly string[];
}

export interface PersistentVerifiedCriterion {
  readonly criterion: string;
  readonly evidence: string;
}

export interface PersistentFinalReport {
  readonly summary: string;
  readonly verifiedCriteria: readonly PersistentVerifiedCriterion[];
  readonly remainingCaveats: readonly string[];
  readonly completedAt: number;
  readonly audited: boolean;
}

export interface PersistentPendingInput {
  readonly question: string;
  readonly context: string;
  readonly options?: readonly string[];
  readonly requestedAt: number;
}

export type ErrorCategory =
  | 'user_abort'
  | 'disposed'
  | 'truncation'
  | 'rate_limit'
  | 'context_overflow'
  | 'transient'
  | 'permanent';

export interface PersistentRecoveryInfo {
  readonly attempt: number;
  readonly maxAttempts: number;
  readonly nextRetryAt: number;
  readonly reason: string;
  readonly errorCategory: ErrorCategory;
}

export interface PersistentSteeringEntry {
  readonly id: string;
  readonly text: string;
  readonly source: 'chat' | 'command' | 'ui' | 'input_reply';
  readonly timestamp: number;
}

export interface PersistentSessionState {
  readonly sessionId: string;
  readonly goal: string;
  readonly status: PersistentStatus;
  readonly phase: PersistentPhase;
  /** Total active time budget in milliseconds. */
  readonly budgetMs: number;
  /** Epoch ms when the run actually started (undefined while merely armed). */
  readonly startedAt?: number;
  /** Hard deadline epoch ms (shifts forward by paused duration on resume). */
  readonly deadlineAt?: number;
  /** Epoch ms when paused (used to shift deadline on resume). */
  readonly pausedAt?: number;
  /** Cumulative paused duration in milliseconds. */
  readonly totalPausedMs: number;
  /** Completed autonomous turns + active turn count. */
  readonly turnCount: number;
  /** Maximum turns allowed for this run. */
  readonly maxTurns: number;
  /** Whether persistent_finish requires an adversarial self-audit round first. */
  readonly requireSelfAudit: boolean;
  /** Whether the first persistent_finish attempt triggered self-audit already. */
  readonly auditRequested: boolean;
  /** Checkpoints logged via persistent_checkpoint. */
  readonly checkpoints: readonly PersistentCheckpoint[];
  /** Dynamic user steering instructions collected mid-run. */
  readonly steeringHistory: readonly PersistentSteeringEntry[];
  /** Blocking question recorded via persistent_need_input. */
  readonly pendingInput?: PersistentPendingInput;
  /** Active error-recovery schedule when status === 'recovering'. */
  readonly recovery?: PersistentRecoveryInfo;
  /** Consecutive transient/recoverable error counter (resets on healthy turn). */
  readonly consecutiveErrors: number;
  /** Consecutive stagnant turns without meaningful progress. */
  readonly stagnationCount: number;
  /** Last turn progress fingerprint for stagnation detection. */
  readonly lastTurnFingerprint?: string;
  /** Whether the host restarted while this session was active. */
  readonly restartedOnHostBoot?: boolean;
  /** Final acceptance report when completed. */
  readonly finalReport?: PersistentFinalReport;
  /** Human-readable explanation when stopped or paused. */
  readonly stopReason?: string;
  /** Codex-style Ultra Mode: pairs xhigh/top reasoning with aggressive parallel subagent orchestration. */
  readonly ultraMode?: boolean;
  /** Optional custom reasoning effort for Ultra Mode (`'auto'` = xhigh or max tier, or an explicit effort id). */
  readonly ultraEffort?: string;
  /** Last mutation timestamp (epoch ms). */
  readonly updatedAt: number;
}

export interface PersistentPluginConfig {
  /** Default time budget in minutes (default: 60). */
  defaultDurationMinutes: number;
  /** Upper bound for duration in minutes (default: 1440 = 24h). */
  maxDurationMinutes: number;
  /** Default maximum turns per persistent run (default: 40). */
  maxTurns: number;
  /** Minimum minutes remaining before entering wrapping_up phase (default: 10). */
  wrapUpLeadMinutes: number;
  /** Ratio of total budget remaining to enter wrapping_up phase (default: 0.15). */
  wrapUpLeadRatio: number;
  /** Require one self-audit challenge before persistent_finish succeeds (default: true). */
  requireSelfAudit: boolean;
  /** Cooldown ms between autonomous continuation turns (default: 3000). */
  cooldownMs: number;
  /** Consecutive transient error threshold before circuit breaker trips (default: 5). */
  maxConsecutiveErrors: number;
  /** Consecutive stagnant turns before circuit breaker trips (default: 3). */
  maxStagnantTurns: number;
  /** Base exponential backoff delay ms for transient errors (default: 5000). */
  baseRetryDelayMs: number;
  /** Maximum exponential backoff delay ms (default: 120000). */
  maxRetryDelayMs: number;
  /** Whether to auto-resume active sessions on host boot; false pauses safely (default: false). */
  resumeOnStartup: boolean;
  /** Enable browser desktop notifications for completion / need-input / stop events (default: true). */
  enableBrowserNotifications: boolean;
  /** Optional custom persistence directory path (defaults to ~/.dsh/persistent-mode). */
  stateDir?: string;
}

export const DEFAULT_PERSISTENT_CONFIG: PersistentPluginConfig = {
  defaultDurationMinutes: 60,
  maxDurationMinutes: 1440,
  maxTurns: 40,
  wrapUpLeadMinutes: 10,
  wrapUpLeadRatio: 0.15,
  requireSelfAudit: true,
  cooldownMs: 3000,
  maxConsecutiveErrors: 5,
  maxStagnantTurns: 3,
  baseRetryDelayMs: 5000,
  maxRetryDelayMs: 120000,
  resumeOnStartup: false,
  enableBrowserNotifications: true,
};

export interface PersistentClockSnapshot {
  readonly active: boolean;
  readonly nowIso: string;
  readonly nowUnixMs: number;
  readonly status: PersistentStatus;
  readonly phase: PersistentPhase;
  readonly startedAtIso?: string;
  readonly deadlineAtIso?: string;
  readonly elapsedMs: number;
  readonly elapsedHuman: string;
  readonly remainingMs: number;
  readonly remainingHuman: string;
  readonly budgetMs: number;
  readonly budgetUsedPercent: number;
  readonly currentTurn: number;
  readonly maxTurns: number;
  readonly remainingTurns: number;
  readonly auditRequested: boolean;
  readonly checkpointCount: number;
  readonly lastCheckpointSummary?: string;
  readonly guidance: string;
}

export interface ArmPersistentInput {
  readonly durationMinutes?: number;
  readonly maxTurns?: number;
  readonly requireSelfAudit?: boolean;
}

export interface StartPersistentInput extends ArmPersistentInput {
  readonly goal?: string;
}

export interface ExtendPersistentInput {
  readonly addMinutes?: number;
  readonly addTurns?: number;
}

export interface SetUltraInput {
  readonly enabled: boolean;
  readonly effort?: string;
}

export interface CompactSessionResult {
  readonly ok: boolean;
  readonly compacted: boolean;
  readonly shadowedCount?: number;
  readonly shadowedTokens?: number;
  readonly message: string;
}

export interface RecordCheckpointInput {
  readonly summary: string;
  readonly completedItems: readonly string[];
  readonly nextSteps: readonly string[];
  readonly verificationStatus: VerificationStatus;
  readonly blockers?: readonly string[];
}

export interface FinishPersistentInput {
  readonly summary: string;
  readonly verifiedCriteria: readonly PersistentVerifiedCriterion[];
  readonly remainingCaveats?: readonly string[];
  readonly auditConfirmed?: boolean;
}

export interface FinishPersistentResult {
  readonly accepted: boolean;
  readonly status: PersistentStatus;
  readonly phase: PersistentPhase;
  readonly message: string;
  readonly auditInstructions?: string;
}

export interface NeedInputPayload {
  readonly question: string;
  readonly context: string;
  readonly options?: readonly string[];
}

export type PersistentSseEvent =
  | { readonly type: 'state'; readonly sessionId: string; readonly state: PersistentSessionState; readonly serverTime: number }
  | { readonly type: 'config'; readonly config: PersistentPluginConfig; readonly serverTime: number }
  | { readonly type: 'heartbeat'; readonly serverTime: number };

export function isActivePersistentStatus(status: PersistentStatus): boolean {
  return status === 'armed'
    || status === 'running'
    || status === 'paused_user'
    || status === 'paused_need_input'
    || status === 'recovering';
}

export function isTerminalPersistentStatus(status: PersistentStatus): boolean {
  return status === 'completed'
    || status === 'stopped_budget'
    || status === 'stopped_circuit_breaker'
    || status === 'stopped_user';
}
