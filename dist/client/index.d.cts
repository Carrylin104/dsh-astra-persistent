import { Context } from '@deepseek-ai/cordis';
import * as react from 'react';

/**
 * Shared types and defaults for dsh-astra-persistent (Node Host + Web Client).
 */
type PersistentStatus = 'inactive' | 'armed' | 'running' | 'paused_user' | 'paused_need_input' | 'recovering' | 'completed' | 'stopped_budget' | 'stopped_circuit_breaker' | 'stopped_user';
type PersistentPhase = 'planning' | 'working' | 'auditing' | 'wrapping_up';
type VerificationStatus = 'not_started' | 'in_progress' | 'passing' | 'failing';
interface PersistentCheckpoint {
    readonly id: string;
    readonly turn: number;
    readonly timestamp: number;
    readonly summary: string;
    readonly completedItems: readonly string[];
    readonly nextSteps: readonly string[];
    readonly verificationStatus: VerificationStatus;
    readonly blockers?: readonly string[];
}
interface PersistentVerifiedCriterion {
    readonly criterion: string;
    readonly evidence: string;
}
interface PersistentFinalReport {
    readonly summary: string;
    readonly verifiedCriteria: readonly PersistentVerifiedCriterion[];
    readonly remainingCaveats: readonly string[];
    readonly completedAt: number;
    readonly audited: boolean;
}
interface PersistentPendingInput {
    readonly question: string;
    readonly context: string;
    readonly options?: readonly string[];
    readonly requestedAt: number;
}
type ErrorCategory = 'user_abort' | 'disposed' | 'truncation' | 'rate_limit' | 'context_overflow' | 'transient' | 'permanent';
interface PersistentRecoveryInfo {
    readonly attempt: number;
    readonly maxAttempts: number;
    readonly nextRetryAt: number;
    readonly reason: string;
    readonly errorCategory: ErrorCategory;
}
interface PersistentSteeringEntry {
    readonly id: string;
    readonly text: string;
    readonly source: 'chat' | 'command' | 'ui' | 'input_reply';
    readonly timestamp: number;
}
interface PersistentSessionState {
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
    /** Last mutation timestamp (epoch ms). */
    readonly updatedAt: number;
}
interface PersistentPluginConfig {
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
interface ArmPersistentInput {
    readonly durationMinutes?: number;
    readonly maxTurns?: number;
    readonly requireSelfAudit?: boolean;
}
interface StartPersistentInput extends ArmPersistentInput {
    readonly goal?: string;
}
interface ExtendPersistentInput {
    readonly addMinutes?: number;
    readonly addTurns?: number;
}

/**
 * Bilingual (zh-CN / en-US) copy dictionary for dsh-astra-persistent.
 */
type PersistentLocale = 'zh' | 'en';

/**
 * Client-side reactive store for Persistent Mode.
 * Syncs with `/api/plugins/persistent-mode` over REST + EventSource SSE,
 * manages a shared 1-second local countdown tick, and optionally triggers
 * desktop notifications on terminal or blocking transitions.
 */

interface PersistentClientStoreOptions {
    readonly baseUrl?: string;
    readonly fetchImpl?: typeof fetch;
    readonly enableSse?: boolean;
    readonly getLocale?: () => PersistentLocale;
}
declare class PersistentClientStore {
    private readonly baseUrl;
    private readonly fetchFn;
    private readonly enableSse;
    private readonly getLocale;
    private config;
    private readonly sessions;
    private readonly fetchedSessions;
    private activeSessionsCache;
    private configLoaded;
    private serverOffsetMs;
    private readonly listeners;
    private eventSource;
    private reconnectTimer;
    private reconnectAttempt;
    private disposed;
    private tickNow;
    private tickTimer;
    private readonly tickListeners;
    constructor(options?: PersistentClientStoreOptions);
    subscribe: (listener: () => void) => (() => void);
    subscribeTick: (listener: () => void) => (() => void);
    getAdjustedNow: () => number;
    getConfigSnapshot: () => PersistentPluginConfig;
    getActiveSessionsSnapshot: () => PersistentSessionState[];
    getSessionSnapshot: (sessionId: string) => PersistentSessionState;
    ensureSessionLoaded(sessionId: string): void;
    ensureConfigLoaded(): void;
    fetchConfig(): Promise<PersistentPluginConfig>;
    fetchSession(sessionId: string): Promise<PersistentSessionState>;
    fetchActiveSessions(): Promise<PersistentSessionState[]>;
    arm(sessionId: string, input?: ArmPersistentInput): Promise<PersistentSessionState>;
    start(sessionId: string, input?: StartPersistentInput): Promise<PersistentSessionState>;
    pause(sessionId: string, abortTurn?: boolean): Promise<PersistentSessionState>;
    resume(sessionId: string, wake?: boolean): Promise<PersistentSessionState>;
    extend(sessionId: string, input: ExtendPersistentInput): Promise<PersistentSessionState>;
    steer(sessionId: string, instruction: string): Promise<PersistentSessionState>;
    stop(sessionId: string, abortTurn?: boolean): Promise<PersistentSessionState>;
    dismiss(sessionId: string): Promise<PersistentSessionState>;
    saveConfig(patch: Partial<PersistentPluginConfig> & {
        reset?: boolean;
    }): Promise<PersistentPluginConfig>;
    /** Direct state injection helper useful for tests. */
    hydrateForTest(state: PersistentSessionState, config?: PersistentPluginConfig): void;
    dispose(): void;
    private postSessionAction;
    private applySessionState;
    private maybeNotifyTransition;
    private rebuildActiveCache;
    private connectSse;
    private ensureTickTimer;
    private emit;
}

interface PersistentTogglePillProps {
    readonly sessionId: string;
    readonly store: PersistentClientStore;
    readonly locale: PersistentLocale;
}
declare function PersistentTogglePill({ sessionId, store, locale, }: PersistentTogglePillProps): react.JSX.Element;

interface PersistentStatusDockProps {
    readonly sessionId: string;
    readonly store: PersistentClientStore;
    readonly locale: PersistentLocale;
    /** Optional DSH composer inputActions so clicking need-input option chips prefills the draft. */
    readonly onSelectOption?: (optionText: string) => void;
}
declare function PersistentStatusDock({ sessionId, store, locale, onSelectOption, }: PersistentStatusDockProps): react.JSX.Element | null;

interface PersistentSettingsSectionProps {
    readonly store: PersistentClientStore;
    readonly locale: PersistentLocale;
}
declare function PersistentSettingsSection({ store, locale }: PersistentSettingsSectionProps): react.JSX.Element;

/**
 * Browser client entry (`dsh-astra-persistent/client`).
 * Registers UI components into DSH's typed slot system:
 * - `conversation.input.right` -> GPT-6.3a style `∞ Persistent` toggle pill
 * - `conversation.input.dock`  -> Live countdown, phase, checkpoints & controls dock
 * - `settings.section` + `settings.section.icon` -> Settings & active sessions panel
 */

declare const inject: readonly ["slots"];
declare function apply(ctx: Context): void;

export { PersistentClientStore, PersistentSettingsSection, PersistentStatusDock, PersistentTogglePill, apply, inject };
