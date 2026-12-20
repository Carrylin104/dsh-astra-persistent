import { Context } from '@deepseek-ai/cordis';
import Schema from '@deepseek-ai/schemastery';
import { ToolDefinition } from '@deepseek-ai/dsh-tools';
import { CommandResult } from '@deepseek-ai/dsh-commands';
import { Agent } from '@deepseek-ai/dsh-agent';
import { WebServer } from '@deepseek-ai/dsh-host-webserver';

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
declare const DEFAULT_PERSISTENT_CONFIG: PersistentPluginConfig;
interface PersistentClockSnapshot {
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
interface SetUltraInput {
    readonly enabled: boolean;
    readonly effort?: string;
}
interface CompactSessionResult {
    readonly ok: boolean;
    readonly compacted: boolean;
    readonly shadowedCount?: number;
    readonly shadowedTokens?: number;
    readonly message: string;
}
interface RecordCheckpointInput {
    readonly summary: string;
    readonly completedItems: readonly string[];
    readonly nextSteps: readonly string[];
    readonly verificationStatus: VerificationStatus;
    readonly blockers?: readonly string[];
}
interface FinishPersistentInput {
    readonly summary: string;
    readonly verifiedCriteria: readonly PersistentVerifiedCriterion[];
    readonly remainingCaveats?: readonly string[];
    readonly auditConfirmed?: boolean;
}
interface FinishPersistentResult {
    readonly accepted: boolean;
    readonly status: PersistentStatus;
    readonly phase: PersistentPhase;
    readonly message: string;
    readonly auditInstructions?: string;
}
interface NeedInputPayload {
    readonly question: string;
    readonly context: string;
    readonly options?: readonly string[];
}
type PersistentSseEvent = {
    readonly type: 'state';
    readonly sessionId: string;
    readonly state: PersistentSessionState;
    readonly serverTime: number;
} | {
    readonly type: 'config';
    readonly config: PersistentPluginConfig;
    readonly serverTime: number;
} | {
    readonly type: 'heartbeat';
    readonly serverTime: number;
};
declare function isActivePersistentStatus(status: PersistentStatus): boolean;
declare function isTerminalPersistentStatus(status: PersistentStatus): boolean;

/**
 * Stagnation / infinite-loop detector for Persistent Mode.
 * Computes a normalized fingerprint per turn so repeated no-progress turns
 * issue a steering warning first and then safely trip the circuit breaker.
 */
interface TurnProgressObservation {
    readonly assistantText: string;
    readonly toolSignatures: readonly string[];
    readonly hadCheckpoint: boolean;
    readonly hadSuccessfulToolMutation: boolean;
}
interface StagnationAssessment {
    readonly fingerprint: string;
    readonly nextStagnationCount: number;
    readonly shouldWarn: boolean;
    readonly shouldTrip: boolean;
}
declare function computeTurnFingerprint(observation: Pick<TurnProgressObservation, 'assistantText' | 'toolSignatures'>): string;
declare function evaluateStagnation(options: {
    readonly previousFingerprint?: string;
    readonly currentCount: number;
    readonly maxStagnantTurns: number;
    readonly observation: TurnProgressObservation;
}): StagnationAssessment;

/**
 * Atomic JSON file persistence for Persistent Mode sessions & config overrides.
 * Uses write-to-temp + rename to avoid corrupted files on host crash.
 */

/**
 * Convert an arbitrary sessionId into a safe, collision-resistant filename stem.
 * Never allows path traversal (`..`, `/`, `\`).
 */
declare function sanitizeSessionId(sessionId: string): string;
declare class PersistentStorage {
    private readonly rootDir;
    private readonly sessionsDir;
    private readonly configPath;
    constructor(stateDir?: string);
    private ensureDirs;
    loadConfigOverride(): Partial<PersistentPluginConfig> | undefined;
    saveConfigOverride(config: Partial<PersistentPluginConfig>): void;
    loadAllSessions(): PersistentSessionState[];
    saveSession(state: PersistentSessionState): void;
    deleteSession(sessionId: string): void;
}

/**
 * Core Persistent Mode state machine, budget/phase engine, guardrails,
 * hard-deadline timers, persistence, and live SSE event dispatcher.
 */

type ContinuationDecision = {
    readonly action: 'none';
    readonly reason: string;
} | {
    readonly action: 'pause_user';
    readonly reason: string;
} | {
    readonly action: 'continue';
    readonly delayMs: number;
    readonly reason: string;
    readonly stagnationWarning: boolean;
} | {
    readonly action: 'continue_truncation';
    readonly delayMs: number;
    readonly reason: string;
} | {
    readonly action: 'compact_and_continue';
    readonly delayMs: number;
    readonly reason: string;
} | {
    readonly action: 'retry_after_backoff';
    readonly delayMs: number;
    readonly attempt: number;
    readonly maxAttempts: number;
    readonly category: ErrorCategory;
    readonly reason: string;
} | {
    readonly action: 'stop_budget';
    readonly reason: string;
} | {
    readonly action: 'stop_circuit_breaker';
    readonly reason: string;
};
interface PersistentServiceOptions {
    readonly config?: Partial<PersistentPluginConfig>;
    readonly now?: () => number;
    readonly random?: () => number;
    readonly storage?: PersistentStorage | null;
    readonly onHardDeadline?: (sessionId: string, state: PersistentSessionState) => void;
}
type PersistentEventListener = (event: PersistentSseEvent) => void;
declare function sanitizeConfig(base: PersistentPluginConfig, patch: Partial<PersistentPluginConfig>): PersistentPluginConfig;
declare class PersistentModeService {
    private config;
    private readonly now;
    private readonly random;
    private readonly storage;
    private readonly onHardDeadline?;
    private readonly sessions;
    private readonly deadlineTimers;
    private readonly listeners;
    private readonly compactedThisRun;
    private disposed;
    constructor(options?: PersistentServiceOptions);
    getConfig(): PersistentPluginConfig;
    updateConfig(patch: Partial<PersistentPluginConfig>): PersistentPluginConfig;
    resetConfig(): PersistentPluginConfig;
    subscribe(listener: PersistentEventListener): () => void;
    listSessions(): PersistentSessionState[];
    listActiveSessions(): PersistentSessionState[];
    getState(sessionId: string): PersistentSessionState;
    isSessionActive(sessionId: string): boolean;
    isSessionPromptEnabled(sessionId: string): boolean;
    isUltraActive(sessionId: string): boolean;
    setUltraMode(sessionId: string, enabled: boolean, effort?: string): PersistentSessionState;
    /**
     * Arm persistent mode before the user sends their goal message.
     */
    arm(sessionId: string, input?: ArmPersistentInput): PersistentSessionState;
    /**
     * Immediately start persistent mode on a session.
     */
    start(sessionId: string, input?: StartPersistentInput): PersistentSessionState;
    /**
     * Observe a human-submitted chat message on this session.
     * - armed -> transitions to running and captures goal
     * - paused_need_input / paused_user -> resumes with steering entry
     * - running -> records dynamic steering directive (or captures goal if blank)
     */
    onUserMessage(sessionId: string, text: string): PersistentSessionState;
    pause(sessionId: string, reason?: string): PersistentSessionState;
    resume(sessionId: string): PersistentSessionState;
    extend(sessionId: string, input: ExtendPersistentInput): PersistentSessionState;
    steer(sessionId: string, instruction: string, source?: 'command' | 'ui'): PersistentSessionState;
    stop(sessionId: string, reason?: string): PersistentSessionState;
    dismiss(sessionId: string): PersistentSessionState;
    /**
     * Tool handler: `persistent_clock`
     */
    getClockSnapshot(sessionId: string): PersistentClockSnapshot;
    /**
     * Tool handler: `persistent_checkpoint`
     */
    recordCheckpoint(sessionId: string, input: RecordCheckpointInput): PersistentCheckpoint;
    /**
     * Tool handler: `persistent_finish`
     * Implements dual-gate Self-Audit challenge when requireSelfAudit === true.
     */
    handleFinishRequest(sessionId: string, input: FinishPersistentInput): FinishPersistentResult;
    /**
     * Tool handler: `persistent_need_input`
     */
    handleNeedInput(sessionId: string, payload: NeedInputPayload): PersistentSessionState;
    /**
     * Core decision engine called at `turn/end`.
     * Evaluates errors, user aborts, budgets, stagnation, and returns exact next action.
     */
    evaluateTurnEnd(sessionId: string, turnEndReason: unknown, observation: TurnProgressObservation, options?: {
        readonly compactionAvailable?: boolean;
    }): ContinuationDecision;
    /**
     * Called right before dispatching a scheduled retry so status flips back from recovering -> running.
     */
    markRecoveryDispatched(sessionId: string): PersistentSessionState | undefined;
    dispose(): void;
    private resumeInternal;
    private tripBudgetStop;
    private tripCircuitBreaker;
    private computePhase;
    private scheduleHardDeadline;
    private clearDeadlineTimer;
    private restorePersistedSessions;
    private normalizeMaxTurns;
    private createInactiveState;
    private commit;
    private broadcast;
}

/**
 * Duration parsing and human-readable formatting helpers for Persistent Mode.
 */
declare const DURATION_PRESETS_MINUTES: readonly [30, 60, 120, 360, 720, 1440];
declare const MIN_DURATION_MINUTES = 1;
declare const ABSOLUTE_MAX_DURATION_MINUTES = 1440;
/**
 * Parse a human duration token into whole minutes.
 * Accepts: "30m", "2h", "1h30m", "1.5h", "+30m", "90", "90min", "24hr".
 * Returns null if the token cannot be parsed or is <= 0.
 */
declare function parseDurationMinutes(raw: string, maxMinutes?: number): number | null;
declare function clampDurationMinutes(minutes: number, maxMinutes?: number): number;
interface FormatDurationOptions {
    /** Include seconds when under 1 hour (default: true). */
    readonly showSeconds?: boolean;
    /** Compact representation without spaces (default: false). */
    readonly compact?: boolean;
}
/**
 * Format milliseconds into a concise countdown/elapsed label (e.g. "2h 15m", "14m 32s", "45s").
 */
declare function formatDurationMs(ms: number, options?: FormatDurationOptions): string;
/**
 * Format preset minutes into a clean pill label ("30m", "1h", "24h").
 */
declare function formatPresetMinutes(minutes: number): string;

/**
 * Bilingual (zh-CN / en-US) copy dictionary for dsh-astra-persistent.
 */
type PersistentLocale = 'zh' | 'en';
declare const MESSAGES: {
    readonly zh: {
        readonly 'brand.name': "持续模式";
        readonly 'brand.short': "持续";
        readonly 'pill.enableTitle': "开启持续模式（GPT-6.3a 风格自主长时循环）";
        readonly 'pill.activeTitle': "持续模式已激活 — 点击查看或调整预算";
        readonly 'pill.armed': "待命";
        readonly 'popover.title': "持续模式 (Persistent Mode)";
        readonly 'popover.subtitle': "设定时间预算，让 AI 跨轮自主规划、验证、纠错直至完成验收";
        readonly 'popover.duration': "时间预算";
        readonly 'popover.customMinutes': "自定义 (分钟)";
        readonly 'popover.maxTurns': "最大轮次";
        readonly 'popover.selfAudit': "完结前强制自检复核";
        readonly 'popover.selfAuditHint': "首次调用完结工具时触发一次批判式复核，防止过早交卷";
        readonly 'popover.armBtn': "激活持续模式";
        readonly 'popover.startNowBtn': "立即启动";
        readonly 'popover.disarmBtn': "取消持续模式";
        readonly 'popover.stopBtn': "停止持续模式";
        readonly 'popover.pauseBtn': "暂停";
        readonly 'popover.resumeBtn': "继续运行";
        readonly 'popover.extend30': "+30m";
        readonly 'popover.extend60': "+1h";
        readonly 'popover.costNotice': "提示：持续模式会连续多轮消耗 Token，建议明确目标并合理设定预算。";
        readonly 'astra.persistent': "Persistent";
        readonly 'astra.quotaWarning': "使用额度消耗更快";
        readonly 'astra.holdToEnable': "继续按住即可启用";
        readonly 'astra.dragToDisable': "向左拖出 ∞ 即可关闭持续模式";
        readonly 'astra.budgetSubtitle': "持续预算 {budget} · 最多 {turns} 轮";
        readonly 'astra.selectModel': "切换模型";
        readonly 'astra.searchModels': "搜索模型…";
        readonly 'astra.noModels': "暂无可切换模型";
        readonly 'astra.noMatchingModels': "没有匹配的模型";
        readonly 'astra.loadingModels': "正在加载模型…";
        readonly 'astra.chooseModel': "选择模型";
        readonly 'astra.effortPillAria': "推理强度与持续模式，当前 {label}";
        readonly 'astra.modelTriggerAria': "切换模型，当前 {model}";
        readonly 'astra.tuneTooltip': "调整持续模式预算、轮次与自检设置";
        readonly 'astra.resetTooltip': "恢复默认预算";
        readonly 'astra.extendTooltip': "延长 30 分钟预算";
        readonly 'astra.orbAriaEnable': "拖动至此按住或点击以启用持续模式";
        readonly 'astra.orbAriaDisable': "持续模式已启用，向左拖动或点击以关闭";
        readonly 'effort.off': "关闭";
        readonly 'effort.minimal': "极低";
        readonly 'effort.low': "低";
        readonly 'effort.medium': "中";
        readonly 'effort.high': "高";
        readonly 'effort.xhigh': "极高";
        readonly 'effort.max': "最高";
        readonly 'status.inactive': "未开启";
        readonly 'status.armed': "已待命 · 发送首条消息即启动";
        readonly 'status.running': "持续攻坚中";
        readonly 'status.paused_user': "已暂停";
        readonly 'status.paused_need_input': "等待你的回复";
        readonly 'status.recovering': "故障恢复中";
        readonly 'status.completed': "已验收完成";
        readonly 'status.stopped_budget': "预算已耗尽";
        readonly 'status.stopped_circuit_breaker': "安全熔断已触发";
        readonly 'status.stopped_user': "已手动停止";
        readonly 'phase.planning': "规划阶段";
        readonly 'phase.working': "执行攻坚";
        readonly 'phase.auditing': "自检复核";
        readonly 'phase.wrapping_up': "收尾冲刺";
        readonly 'dock.turn': "轮次";
        readonly 'dock.remaining': "剩余";
        readonly 'dock.elapsed': "已用";
        readonly 'dock.details': "详情";
        readonly 'dock.collapse': "收起";
        readonly 'dock.dismiss': "关闭";
        readonly 'dock.goalLabel': "持续目标";
        readonly 'dock.noGoalYet': "发送下一条消息即可锁定持续目标并开始自主循环";
        readonly 'dock.checkpointsTitle': "进度里程碑";
        readonly 'dock.noCheckpoints': "尚未记录里程碑";
        readonly 'dock.steeringTitle': "动态转向记录";
        readonly 'dock.verifiedTitle': "验收证据清单";
        readonly 'dock.caveatsTitle': "遗留注意事项";
        readonly 'dock.needInputTitle': "Agent 需要你的决策以继续推进";
        readonly 'dock.recoveringMsg': "遇到瞬时异常（{reason}），将在 {delay} 后重试（第 {attempt}/{max} 次）";
        readonly 'dock.restartedNotice': "检测到 DSH 宿主重启，为防止意外扣费已自动安全暂停，点击“继续运行”恢复。";
        readonly 'settings.title': "持续模式";
        readonly 'settings.subtitle': "配置 GPT-6.3a 风格持续运行引擎的默认预算、自检门禁与安全熔断策略";
        readonly 'settings.defaultDuration': "默认时间预算（分钟）";
        readonly 'settings.maxDuration': "最大允许时长（分钟，最高 1440）";
        readonly 'settings.maxTurns': "默认最大轮次";
        readonly 'settings.wrapUpLeadMinutes': "收尾预警提前量（分钟）";
        readonly 'settings.cooldownMs': "轮次间冷却延迟（毫秒）";
        readonly 'settings.maxConsecutiveErrors': "连续错误熔断阈值";
        readonly 'settings.maxStagnantTurns': "连续停滞空转熔断轮次";
        readonly 'settings.requireSelfAudit': "默认开启“完结前强制自检复核”";
        readonly 'settings.resumeOnStartup': "DSH 重启后自动恢复运行中会话（谨慎开启）";
        readonly 'settings.notifications': "完成 / 需人工确认 / 熔断时发送浏览器通知";
        readonly 'settings.save': "保存设置";
        readonly 'settings.saved': "已保存";
        readonly 'settings.reset': "恢复默认";
        readonly 'settings.activeSessions': "当前活跃持续会话";
        readonly 'settings.noActiveSessions': "当前没有运行中的持续模式会话";
        readonly 'notify.completedTitle': "持续模式已完成验收";
        readonly 'notify.needInputTitle': "持续模式需要你的确认";
        readonly 'notify.stoppedTitle': "持续模式已停止";
    };
    readonly en: {
        readonly 'brand.name': "Persistent Mode";
        readonly 'brand.short': "Persistent";
        readonly 'pill.enableTitle': "Enable Persistent Mode (GPT-6.3a style autonomous loop)";
        readonly 'pill.activeTitle': "Persistent Mode active — click to inspect or adjust budget";
        readonly 'pill.armed': "Armed";
        readonly 'popover.title': "Persistent Mode";
        readonly 'popover.subtitle': "Set a time budget for autonomous multi-turn planning, verification, and self-correction.";
        readonly 'popover.duration': "Time Budget";
        readonly 'popover.customMinutes': "Custom (min)";
        readonly 'popover.maxTurns': "Max Turns";
        readonly 'popover.selfAudit': "Require Self-Audit before finish";
        readonly 'popover.selfAuditHint': "Challenges the first finish call with an adversarial review pass";
        readonly 'popover.armBtn': "Enable Persistent Mode";
        readonly 'popover.startNowBtn': "Start Now";
        readonly 'popover.disarmBtn': "Turn Off";
        readonly 'popover.stopBtn': "Stop Persistent Mode";
        readonly 'popover.pauseBtn': "Pause";
        readonly 'popover.resumeBtn': "Resume";
        readonly 'popover.extend30': "+30m";
        readonly 'popover.extend60': "+1h";
        readonly 'popover.costNotice': "Note: Persistent mode executes autonomously across turns and increases token usage.";
        readonly 'astra.persistent': "Persistent";
        readonly 'astra.quotaWarning': "Uses quota faster";
        readonly 'astra.holdToEnable': "Keep holding to enable";
        readonly 'astra.dragToDisable': "Drag left out of ∞ to turn off";
        readonly 'astra.budgetSubtitle': "Budget {budget} · up to {turns} turns";
        readonly 'astra.selectModel': "Switch Model";
        readonly 'astra.searchModels': "Search models…";
        readonly 'astra.noModels': "No selectable models";
        readonly 'astra.noMatchingModels': "No matching models";
        readonly 'astra.loadingModels': "Loading models…";
        readonly 'astra.chooseModel': "Select model";
        readonly 'astra.effortPillAria': "Reasoning effort & Persistent Mode, current {label}";
        readonly 'astra.modelTriggerAria': "Switch model, current {model}";
        readonly 'astra.tuneTooltip': "Configure time budget, max turns & self-audit";
        readonly 'astra.resetTooltip': "Reset default budget";
        readonly 'astra.extendTooltip': "Extend budget by +30m";
        readonly 'astra.orbAriaEnable': "Drag and hold or click to enable Persistent Mode";
        readonly 'astra.orbAriaDisable': "Persistent Mode active — drag left or click to disable";
        readonly 'effort.off': "Off";
        readonly 'effort.minimal': "Minimal";
        readonly 'effort.low': "Low";
        readonly 'effort.medium': "Medium";
        readonly 'effort.high': "High";
        readonly 'effort.xhigh': "Extra High";
        readonly 'effort.max': "Max";
        readonly 'status.inactive': "Off";
        readonly 'status.armed': "Armed · Send prompt to begin";
        readonly 'status.running': "Persistent";
        readonly 'status.paused_user': "Paused";
        readonly 'status.paused_need_input': "Needs Input";
        readonly 'status.recovering': "Recovering";
        readonly 'status.completed': "Completed";
        readonly 'status.stopped_budget': "Budget Reached";
        readonly 'status.stopped_circuit_breaker': "Circuit Breaker";
        readonly 'status.stopped_user': "Stopped";
        readonly 'phase.planning': "Planning";
        readonly 'phase.working': "Working";
        readonly 'phase.auditing': "Self-Auditing";
        readonly 'phase.wrapping_up': "Wrapping Up";
        readonly 'dock.turn': "Turn";
        readonly 'dock.remaining': "Left";
        readonly 'dock.elapsed': "Elapsed";
        readonly 'dock.details': "Details";
        readonly 'dock.collapse': "Hide";
        readonly 'dock.dismiss': "Dismiss";
        readonly 'dock.goalLabel': "Persistent Goal";
        readonly 'dock.noGoalYet': "Send your next message to lock in the goal and start the autonomous loop.";
        readonly 'dock.checkpointsTitle': "Checkpoints";
        readonly 'dock.noCheckpoints': "No checkpoints recorded yet";
        readonly 'dock.steeringTitle': "Steering History";
        readonly 'dock.verifiedTitle': "Verified Criteria";
        readonly 'dock.caveatsTitle': "Remaining Caveats";
        readonly 'dock.needInputTitle': "Agent needs your input to continue";
        readonly 'dock.recoveringMsg': "Transient issue ({reason}) — retrying in {delay} (attempt {attempt}/{max})";
        readonly 'dock.restartedNotice': "Host restarted while this run was active. Safely paused to prevent surprise spend — click Resume to continue.";
        readonly 'settings.title': "Persistent Mode";
        readonly 'settings.subtitle': "Configure default time budgets, self-audit gates, and safety circuit breakers for autonomous loops.";
        readonly 'settings.defaultDuration': "Default Time Budget (minutes)";
        readonly 'settings.maxDuration': "Max Allowed Duration (minutes, up to 1440)";
        readonly 'settings.maxTurns': "Default Max Turns";
        readonly 'settings.wrapUpLeadMinutes': "Wrap-Up Lead Time (minutes)";
        readonly 'settings.cooldownMs': "Turn Cooldown (ms)";
        readonly 'settings.maxConsecutiveErrors': "Max Consecutive Errors";
        readonly 'settings.maxStagnantTurns': "Max Stagnant Turns";
        readonly 'settings.requireSelfAudit': "Require Self-Audit before persistent_finish";
        readonly 'settings.resumeOnStartup': "Auto-resume active sessions after host restart (use with caution)";
        readonly 'settings.notifications': "Desktop notifications on completion, input requests, or stops";
        readonly 'settings.save': "Save Settings";
        readonly 'settings.saved': "Saved";
        readonly 'settings.reset': "Reset Defaults";
        readonly 'settings.activeSessions': "Active Persistent Sessions";
        readonly 'settings.noActiveSessions': "No active persistent sessions";
        readonly 'notify.completedTitle': "Persistent Mode Completed";
        readonly 'notify.needInputTitle': "Persistent Mode Needs Your Input";
        readonly 'notify.stoppedTitle': "Persistent Mode Stopped";
    };
};
type MessageKey = keyof typeof MESSAGES.en;
declare function detectBrowserLocale(explicitLocale?: string): PersistentLocale;
declare function translate(locale: PersistentLocale, key: MessageKey, params?: Record<string, string | number>): string;

/**
 * Error & turn-end classifier + exponential backoff calculator.
 * Distinguishes recoverable transient issues, max-tokens truncations,
 * context overflows, permanent auth/quota failures, and user aborts.
 */

interface ClassifiedTurnEnd {
    readonly category: ErrorCategory | 'completed' | 'other';
    readonly recoverable: boolean;
    readonly retryAfterMs?: number;
    readonly summary: string;
}
declare function classifyErrorObject(error: unknown): ClassifiedTurnEnd;
declare function classifyTurnEndReason(reason: unknown): ClassifiedTurnEnd;
declare function computeBackoffDelayMs(options: {
    readonly attempt: number;
    readonly baseDelayMs: number;
    readonly maxDelayMs: number;
    readonly retryAfterMs?: number;
    /** Deterministic random provider for tests (default Math.random). */
    readonly random?: () => number;
}): number;

/**
 * Agent-facing tools registered into `ctx.tools` via `defineTool`:
 * - persistent_clock: GPT-6.3 Astra style wall-clock + budget/phase awareness
 * - persistent_checkpoint: milestone progress logger & stagnation reset
 * - persistent_finish: dual-gate explicit finish with adversarial self-audit
 * - persistent_need_input: clean pause-for-human escalation tool
 */

declare function createPersistentTools(service: PersistentModeService): ToolDefinition[];

/**
 * DSH runtime integration driver:
 * - Hooks `session/event`, `agent/status`, and `agent/disposed`
 * - Injects cache-friendly static protocol + dynamic clock telemetry via `ctx.systemPrompt`
 * - Eliminates the DSH `turn/end` -> `agent.status === 'running'` race condition (#14607)
 * - Coordinates wakeups, steering, graceful aborts, and hard-deadline enforcement
 */

declare module '@deepseek-ai/dsh-llm' {
    interface MessageSourceMap {
        'persistent-mode': {
            readonly kind: 'persistent-mode';
            readonly round: number;
            readonly reason: 'continuation' | 'truncation' | 'recovery' | 'steer' | 'start';
        };
    }
}
interface PersistentRuntimeController {
    wakeAgentWithGoal(sessionId: string, goal: string): Promise<boolean>;
    wakeAgentForResume(sessionId: string): Promise<boolean>;
    steerAgent(sessionId: string, instruction: string): Promise<boolean>;
    compactSession?(sessionId: string): Promise<CompactSessionResult>;
    cancelActiveTurn(sessionId: string, keepInbox?: boolean): void;
    cancelScheduled(sessionId: string): void;
    dispose(): void;
}
/**
 * Wait safely until `agent.status === 'idle'` (eliminating the 0-3ms window
 * after `turn/end` where calling `agent.followup()` would throw).
 */
declare function waitForAgentIdle(agent: Agent, signal: AbortSignal, timeoutMs?: number): Promise<boolean>;

/**
 * `/persistent` slash command registration for DSH CLI and Web UI.
 * Supports: start/on, stop/off, pause, resume, extend, steer, status, help.
 */

declare function executeUltraCommand(service: PersistentModeService, sessionId: string, rawInput: string): CommandResult;
declare function executePersistentCommand(service: PersistentModeService, controller: PersistentRuntimeController, sessionId: string, rawInput: string): Promise<CommandResult>;

/**
 * System prompt sections, dynamic clock/budget context, and continuation prompts
 * for GPT-6.3 Astra style Persistent Mode.
 */

/**
 * Cache-stable Codex-style Ultra Mode doctrine injected ONLY while Ultra Mode
 * is enabled on the session. Pairs `xhigh` / maximum reasoning effort with
 * proactive parallel subagent fan-out using DSH's native subagent tools.
 */
declare function buildUltraSubagentProtocolPrompt(): string;

/**
 * HTTP REST + Server-Sent Events (SSE) bridge mounted onto `@deepseek-ai/dsh-host-webserver`.
 * Uses prefix path `/api/plugins/persistent-mode` and strictly validates all payloads with Zod.
 */

declare const API_PREFIX = "/api/plugins/persistent-mode";
declare function mountPersistentHttpBridge(webServer: WebServer, service: PersistentModeService, controller: PersistentRuntimeController): () => void;

/**
 * DeepSeek Harness (DSH) host-side plugin entry for `dsh-astra-persistent`.
 * Brings GPT-6.3 Astra style Persistent Mode to any model running inside DSH.
 *
 * @module dsh-astra-persistent
 */

declare module '@deepseek-ai/cordis' {
    interface Context {
        persistentMode: PersistentModeService;
    }
}
declare const name = "persistent-mode";
/** Required core DSH services; webServer and commands are attached optionally when present. */
declare const inject: readonly ["agents", "tools", "systemPrompt"];
declare const Config: Schema<Schemastery.ObjectS<NoInfer<{
    defaultDurationMinutes: Schema<number, number, "defined">;
    maxDurationMinutes: Schema<number, number, "defined">;
    maxTurns: Schema<number, number, "defined">;
    wrapUpLeadMinutes: Schema<number, number, "defined">;
    wrapUpLeadRatio: Schema<number, number, "defined">;
    requireSelfAudit: Schema<boolean, boolean, "defined">;
    cooldownMs: Schema<number, number, "defined">;
    maxConsecutiveErrors: Schema<number, number, "defined">;
    maxStagnantTurns: Schema<number, number, "defined">;
    baseRetryDelayMs: Schema<number, number, "defined">;
    maxRetryDelayMs: Schema<number, number, "defined">;
    resumeOnStartup: Schema<boolean, boolean, "defined">;
    enableBrowserNotifications: Schema<boolean, boolean, "defined">;
    stateDir: Schema<string, string, "plain">;
}>>, Schemastery.ObjectT<NoInfer<{
    defaultDurationMinutes: Schema<number, number, "defined">;
    maxDurationMinutes: Schema<number, number, "defined">;
    maxTurns: Schema<number, number, "defined">;
    wrapUpLeadMinutes: Schema<number, number, "defined">;
    wrapUpLeadRatio: Schema<number, number, "defined">;
    requireSelfAudit: Schema<boolean, boolean, "defined">;
    cooldownMs: Schema<number, number, "defined">;
    maxConsecutiveErrors: Schema<number, number, "defined">;
    maxStagnantTurns: Schema<number, number, "defined">;
    baseRetryDelayMs: Schema<number, number, "defined">;
    maxRetryDelayMs: Schema<number, number, "defined">;
    resumeOnStartup: Schema<boolean, boolean, "defined">;
    enableBrowserNotifications: Schema<boolean, boolean, "defined">;
    stateDir: Schema<string, string, "plain">;
}>>, "plain">;
declare function apply(ctx: Context, config?: Partial<PersistentPluginConfig>): void;
declare const _default: {
    name: string;
    inject: readonly ["agents", "tools", "systemPrompt"];
    Config: Schema<Schemastery.ObjectS<NoInfer<{
        defaultDurationMinutes: Schema<number, number, "defined">;
        maxDurationMinutes: Schema<number, number, "defined">;
        maxTurns: Schema<number, number, "defined">;
        wrapUpLeadMinutes: Schema<number, number, "defined">;
        wrapUpLeadRatio: Schema<number, number, "defined">;
        requireSelfAudit: Schema<boolean, boolean, "defined">;
        cooldownMs: Schema<number, number, "defined">;
        maxConsecutiveErrors: Schema<number, number, "defined">;
        maxStagnantTurns: Schema<number, number, "defined">;
        baseRetryDelayMs: Schema<number, number, "defined">;
        maxRetryDelayMs: Schema<number, number, "defined">;
        resumeOnStartup: Schema<boolean, boolean, "defined">;
        enableBrowserNotifications: Schema<boolean, boolean, "defined">;
        stateDir: Schema<string, string, "plain">;
    }>>, Schemastery.ObjectT<NoInfer<{
        defaultDurationMinutes: Schema<number, number, "defined">;
        maxDurationMinutes: Schema<number, number, "defined">;
        maxTurns: Schema<number, number, "defined">;
        wrapUpLeadMinutes: Schema<number, number, "defined">;
        wrapUpLeadRatio: Schema<number, number, "defined">;
        requireSelfAudit: Schema<boolean, boolean, "defined">;
        cooldownMs: Schema<number, number, "defined">;
        maxConsecutiveErrors: Schema<number, number, "defined">;
        maxStagnantTurns: Schema<number, number, "defined">;
        baseRetryDelayMs: Schema<number, number, "defined">;
        maxRetryDelayMs: Schema<number, number, "defined">;
        resumeOnStartup: Schema<boolean, boolean, "defined">;
        enableBrowserNotifications: Schema<boolean, boolean, "defined">;
        stateDir: Schema<string, string, "plain">;
    }>>, "plain">;
    apply: typeof apply;
};

export { ABSOLUTE_MAX_DURATION_MINUTES, API_PREFIX, type ArmPersistentInput, type CompactSessionResult, Config, type ContinuationDecision, DEFAULT_PERSISTENT_CONFIG, DURATION_PRESETS_MINUTES, type ErrorCategory, type ExtendPersistentInput, type FinishPersistentInput, type FinishPersistentResult, type FormatDurationOptions, MESSAGES, MIN_DURATION_MINUTES, type MessageKey, type NeedInputPayload, type PersistentCheckpoint, type PersistentClockSnapshot, type PersistentFinalReport, type PersistentLocale, PersistentModeService, type PersistentPendingInput, type PersistentPhase, type PersistentPluginConfig, type PersistentRecoveryInfo, type PersistentRuntimeController, type PersistentServiceOptions, type PersistentSessionState, type PersistentSseEvent, type PersistentStatus, type PersistentSteeringEntry, PersistentStorage, type PersistentVerifiedCriterion, type RecordCheckpointInput, type SetUltraInput, type StartPersistentInput, type VerificationStatus, apply, buildUltraSubagentProtocolPrompt, clampDurationMinutes, classifyErrorObject, classifyTurnEndReason, computeBackoffDelayMs, computeTurnFingerprint, createPersistentTools, _default as default, detectBrowserLocale, evaluateStagnation, executePersistentCommand, executeUltraCommand, formatDurationMs, formatPresetMinutes, inject, isActivePersistentStatus, isTerminalPersistentStatus, mountPersistentHttpBridge, name, parseDurationMinutes, sanitizeConfig, sanitizeSessionId, translate, waitForAgentIdle };
