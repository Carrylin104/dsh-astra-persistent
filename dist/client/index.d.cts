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
    /** Codex-style Ultra Mode: pairs xhigh/top reasoning with aggressive parallel subagent orchestration. */
    readonly ultraMode?: boolean;
    /** Optional custom reasoning effort for Ultra Mode (`'auto'` = xhigh or max tier, or an explicit effort id). */
    readonly ultraEffort?: string;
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
interface CompactSessionResult {
    readonly ok: boolean;
    readonly compacted: boolean;
    readonly shadowedCount?: number;
    readonly shadowedTokens?: number;
    readonly message: string;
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
    setUltra(sessionId: string, enabled: boolean, effort?: string): Promise<PersistentSessionState>;
    compactSession(sessionId: string): Promise<CompactSessionResult>;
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

/**
 * Client-side reactive bridge for DSH session token & context projections:
 * - `contextPressure` (projectedTokens, pressureTokens, contextWindow)
 * - `contextBreakdown` (systemTokens, toolsTokens, messageTokens)
 * - `tokenUsage` (uncachedInputTokens, outputTokens, cacheReadTokens, cacheWriteTokens)
 *
 * Uses structural caching so React 19 `useSyncExternalStore` stays referentially
 * stable and never triggers unnecessary re-renders.
 */
type ContextHealthLevel = 'idle' | 'healthy' | 'moderate' | 'high' | 'critical';
interface ContextBreakdownStats {
    readonly systemTokens: number;
    readonly toolsTokens: number;
    readonly messageTokens: number;
    readonly totalTokens: number;
    /** Width percentages relative to the full context window (sum === occupancy percent). */
    readonly systemWidthPct: number;
    readonly toolsWidthPct: number;
    readonly messageWidthPct: number;
}
interface CumulativeUsageStats {
    readonly uncachedInputTokens: number;
    readonly outputTokens: number;
    readonly cacheReadTokens: number;
    readonly cacheWriteTokens: number;
    readonly totalInputTokens: number;
    readonly totalTokens: number;
    /** Percentage of total input served from KV cache (0..100, 1 decimal), or null when no input yet. */
    readonly cacheHitRate: number | null;
}
interface SessionContextSnapshot {
    readonly available: boolean;
    readonly hasOccupancy: boolean;
    readonly percent: number;
    readonly usedTokens: number | null;
    readonly contextWindow: number | null;
    readonly remainingTokens: number | null;
    readonly pressureTokens: number | null;
    readonly projectedTokens: number | null;
    readonly health: ContextHealthLevel;
    readonly breakdown: ContextBreakdownStats | null;
    readonly usage: CumulativeUsageStats | null;
}
interface SessionContextBridge {
    getSnapshot(): SessionContextSnapshot;
    subscribe(listener: () => void): () => void;
}
interface ProjectionFaceLike<T = unknown> {
    getSnapshot(): T | undefined;
    subscribe(listener: () => void): () => void;
}
interface SessionProjectionsLike {
    faceOf?(key: string): ProjectionFaceLike | undefined;
}
declare function formatCompactTokens(value: number): string;
declare function createSessionContextBridge(projections: SessionProjectionsLike | null | undefined): SessionContextBridge;

interface AstraContextRingProps {
    readonly sessionId: string;
    readonly store: PersistentClientStore;
    readonly locale: PersistentLocale;
    readonly contextBridge?: SessionContextBridge;
    readonly modelName?: string;
    readonly open?: boolean;
    readonly onOpenChange?: (open: boolean) => void;
}
declare function AstraContextRing({ sessionId, store, locale, contextBridge, modelName, open: controlledOpen, onOpenChange, }: AstraContextRingProps): react.JSX.Element;

/**
 * GPT-6.3 Astra style Liquid Metaball + Cosmic Starfield Slider.
 *
 * Recreates the signature interaction:
 * - Blue pill slider with discrete stops (model reasoning efforts or duration budgets)
 * - Pulling right across the gap stretches a liquid white SVG metaball bridge into the `∞` orb
 * - Track shifts into an aurora blue->violet gradient with drifting starfield particles
 * - Holding at `∞` (~550ms) latches into deep cosmic nebula Persistent Mode
 * - Dragging left out of `∞` stretches the liquid bridge back out to disengage cleanly
 * - Quick-click on `∞` or stop dots and keyboard arrows also work seamlessly
 */
interface AstraSliderStop {
    readonly id: string;
    readonly label: string;
}
type AstraSliderPhase = 'normal' | 'approaching' | 'holding' | 'persistent' | 'detaching';
interface AstraCosmicSliderProps {
    readonly stops: readonly AstraSliderStop[];
    readonly selectedIndex: number;
    readonly persistentActive: boolean;
    readonly disabled?: boolean;
    readonly orbAriaEnable: string;
    readonly orbAriaDisable: string;
    readonly onSelectStop: (index: number) => void;
    readonly onEngagePersistent: () => void;
    readonly onDisengagePersistent: (targetIndex: number) => void;
    readonly onVisualChange?: (state: {
        phase: AstraSliderPhase;
        previewIndex: number;
        holdProgress: number;
    }) => void;
}
declare function AstraCosmicSlider({ stops, selectedIndex, persistentActive, disabled, orbAriaEnable, orbAriaDisable, onSelectStop, onEngagePersistent, onDisengagePersistent, onVisualChange, }: AstraCosmicSliderProps): react.JSX.Element;

/**
 * Universal mainstream model & reasoning-effort adapter for DSH's client
 * `modelDirectories` service.
 *
 * Works across all models configured in DSH (OpenAI GPT-6.3/6.2/6.1/6/5.x,
 * Claude 5.5/5/4.x, DeepSeek V4.1/V4/R1, Gemini 4/3.x, Qwen 4/3.x, Kimi K3/K2,
 * GLM 5.x, xAI Grok 4.x, MiniMax M4/M3, StepFun, Ant Ling/Ring, Doubao, Hunyuan,
 * Mistral, local OpenAI-compatible servers, etc.).
 *
 * Gracefully degrades to budget-stop mode when `modelDirectories` is unavailable
 * or the active model exposes no reasoning-effort tiers.
 */

interface ModelEffortOption {
    readonly id: string;
    readonly label: string;
}
interface ModelCatalogChoice {
    readonly providerId: string;
    readonly providerName: string;
    readonly modelId: string;
    readonly modelName: string;
    readonly description?: string;
    readonly efforts: readonly ModelEffortOption[];
    readonly defaultEffort?: string;
    /** Whether DSH's live catalog exposed reasoning metadata for this model. */
    readonly hasLiveReasoning?: boolean;
}
interface SessionModelSnapshot {
    readonly available: boolean;
    readonly loading: boolean;
    readonly status: string;
    readonly error: string | null;
    readonly current: {
        readonly provider: string;
        readonly model: string;
        readonly reasoningEffort?: string;
    } | null;
    readonly retainedEffort?: string;
    readonly activeChoice: ModelCatalogChoice | null;
    readonly choices: readonly ModelCatalogChoice[];
}
interface SessionModelBridge {
    getSnapshot(): SessionModelSnapshot;
    subscribe(listener: () => void): () => void;
    load(): void;
    select(selection: {
        provider: string;
        model: string;
        reasoningEffort?: string;
    }): Promise<boolean>;
}
declare const ULTRA_STOP_ID = "__ultra__";
/**
 * Resolve the underlying wire `reasoningEffort` used when Codex-style Ultra Mode
 * is selected: prefers `xhigh` (matching Codex Ultra = xhigh + aggressive
 * subagents), falling back to `max`, then `high`, then the highest non-off tier.
 */
declare function resolveUltraEffortId(efforts: readonly ModelEffortOption[], preferredEffort?: string): string | undefined;
declare function formatEffortLabel(effortId: string, _locale?: PersistentLocale, rawLabel?: string): string;
declare function formatCompactEffortLabel(effortId: string, fallback?: string): string;
declare function inferMainstreamEfforts(modelId: string, locale: PersistentLocale): {
    efforts: ModelEffortOption[];
    defaultEffort?: string;
} | null;
/**
 * Raw shape returned by DSH's `modelDirectories.directoryFor(sessionId).store`.
 * Typed structurally so the client works cleanly across DSH 0.2.x and 0.3.x
 * without coupling to private runtime internals.
 */
interface RawModelDirectoryStore {
    getSnapshot(): {
        current?: {
            provider: string;
            model: string;
            reasoningEffort?: string;
        } | null;
        retainedEffort?: string;
        groups?: readonly {
            id: string;
            name?: string;
            models?: readonly {
                id: string;
                name?: string;
                description?: string;
                reasoning?: {
                    efforts?: readonly {
                        id: string;
                        name?: string;
                        label?: string;
                    }[];
                    defaultEffort?: string;
                } | null;
            }[];
        }[];
        status?: string;
        error?: string | null;
    };
    subscribe(listener: () => void): () => void;
}
interface RawModelDirectory {
    readonly store: RawModelDirectoryStore;
    load(): Promise<unknown>;
    select(selection: {
        provider: string;
        model: string;
        reasoningEffort?: string;
    }): Promise<unknown>;
}
declare function createSessionModelBridge(directory: RawModelDirectory | null | undefined, available: boolean, getLocale: () => PersistentLocale): SessionModelBridge;

interface AstraModelEffortSeatProps {
    readonly sessionId: string;
    readonly locked?: boolean;
    readonly store: PersistentClientStore;
    readonly locale: PersistentLocale;
    readonly modelBridge?: SessionModelBridge;
    readonly contextBridge?: SessionContextBridge;
}
declare function AstraModelEffortSeat({ sessionId, locked, store, locale, modelBridge, contextBridge, }: AstraModelEffortSeatProps): react.JSX.Element;

interface PersistentTogglePillProps {
    readonly sessionId: string;
    readonly store: PersistentClientStore;
    readonly locale: PersistentLocale;
    readonly modelBridge?: SessionModelBridge;
    /**
     * `'standalone'` renders the classic `∞` pill; `'effort-pill'` renders the
     * inline reasoning-effort / Persistent pill embedded right beside the model
     * name inside `conversation.input.model`.
     */
    readonly variant?: 'standalone' | 'effort-pill';
    readonly disabled?: boolean;
    readonly open?: boolean;
    readonly onOpenChange?: (open: boolean) => void;
}
declare function PersistentTogglePill({ sessionId, store, locale, modelBridge, variant, disabled, open: controlledOpen, onOpenChange, }: PersistentTogglePillProps): react.JSX.Element;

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
 *
 * Unified client plugin combining:
 * 1. `conversation.input.model` (priority: -100) -> Embedded `[Model ▾] [Effort / ∞]`
 *    seat with theme-following model picker & GPT-6.3 Astra liquid metaball +
 *    cosmic starfield reasoning/Persistent slider. Replaces native ModelSelect
 *    and cleanly signals `dsh-claude-style` to hand back the model seat.
 * 2. `conversation.input.dock` -> Live Persistent Mode countdown, phase,
 *    checkpoints & controls dock.
 * 3. `settings.section` (`id: 'reasoning'`, order: 15) -> Integrated
 *    `dsh-auto-reasoning` Settings page (auto-config, 67 mainstream model
 *    templates, protocol templates, custom effort checkboxes, upstream sync).
 * 4. `settings.section` (`id: 'persistent-mode'`, order: 85) + icon ->
 *    Persistent Mode settings & active sessions overview.
 */

declare const inject: readonly ["slots"];
declare function apply(ctx: Context): void;

export { AstraContextRing, AstraCosmicSlider, AstraModelEffortSeat, PersistentClientStore, PersistentSettingsSection, PersistentStatusDock, PersistentTogglePill, ULTRA_STOP_ID, apply, createSessionContextBridge, createSessionModelBridge, formatCompactEffortLabel, formatCompactTokens, formatEffortLabel, inferMainstreamEfforts, inject, resolveUltraEffortId };
