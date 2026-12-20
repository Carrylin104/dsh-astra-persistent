/**
 * DSH runtime integration driver:
 * - Hooks `session/event`, `agent/status`, and `agent/disposed`
 * - Injects cache-friendly static protocol + dynamic clock telemetry via `ctx.systemPrompt`
 * - Eliminates the DSH `turn/end` -> `agent.status === 'running'` race condition (#14607)
 * - Coordinates wakeups, steering, graceful aborts, and hard-deadline enforcement
 */

import type { Context } from '@deepseek-ai/cordis';
import type { Agent } from '@deepseek-ai/dsh-agent';
import { createUserMessage, type ContentBlock } from '@deepseek-ai/dsh-llm';
import type { Session, SessionEvent, SessionId } from '@deepseek-ai/dsh-session';
import type {} from '@deepseek-ai/dsh-system-prompt';
import {
  buildContinuationMessage,
  buildDynamicTelemetryContext,
  buildStaticProtocolPrompt,
  buildUltraSubagentProtocolPrompt,
} from './prompts.ts';
import type { CompactSessionResult } from '../shared/types.ts';
import type { PersistentModeService } from './service.ts';
import type { TurnProgressObservation } from './stagnation.ts';

declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    'persistent-mode': {
      readonly kind: 'persistent-mode';
      readonly round: number;
      readonly reason: 'continuation' | 'truncation' | 'recovery' | 'steer' | 'start';
    };
  }
}

interface TurnTracker {
  assistantText: string;
  toolSignatures: string[];
  hadCheckpoint: boolean;
  hadSuccessfulToolMutation: boolean;
  callNamesById: Map<string, string>;
}

interface PendingSchedule {
  readonly timer: ReturnType<typeof setTimeout>;
  readonly controller: AbortController;
}

export interface PersistentRuntimeController {
  wakeAgentWithGoal(sessionId: string, goal: string): Promise<boolean>;
  wakeAgentForResume(sessionId: string): Promise<boolean>;
  steerAgent(sessionId: string, instruction: string): Promise<boolean>;
  compactSession?(sessionId: string): Promise<CompactSessionResult>;
  cancelActiveTurn(sessionId: string, keepInbox?: boolean): void;
  cancelScheduled(sessionId: string): void;
  dispose(): void;
}

function extractPlainText(blocks: readonly ContentBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    if (block.type === 'text' && typeof block.text === 'string') {
      parts.push(block.text);
    }
  }
  return parts.join('\n').trim();
}

function compactArgsSignature(rawArgs: string): string {
  return rawArgs.replace(/\s+/g, ' ').trim().slice(0, 120);
}

/**
 * Wait safely until `agent.status === 'idle'` (eliminating the 0-3ms window
 * after `turn/end` where calling `agent.followup()` would throw).
 */
export async function waitForAgentIdle(
  agent: Agent,
  signal: AbortSignal,
  timeoutMs = 5000,
): Promise<boolean> {
  const getStatus = (): string => agent.status;
  if (signal.aborted) return false;
  if (getStatus() === 'idle') return true;

  const deadline = Date.now() + timeoutMs;

  if (typeof agent.whenIdle === 'function') {
    const abortPromise = new Promise<'aborted'>((resolve) => {
      if (signal.aborted) {
        resolve('aborted');
        return;
      }
      signal.addEventListener('abort', () => resolve('aborted'), { once: true });
    });

    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<'timeout'>((resolve) => {
      timer = setTimeout(() => resolve('timeout'), timeoutMs);
    });

    try {
      const outcome = await Promise.race([
        agent.whenIdle().then(() => 'idle' as const),
        abortPromise,
        timeoutPromise,
      ]);
      if (outcome !== 'idle' || signal.aborted) return false;
      if (getStatus() === 'idle') return true;
    } catch {
      return false;
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  }

  // Fallback short poll for custom/test agent doubles or post-whenIdle edge cases
  while (!signal.aborted && Date.now() < deadline) {
    if (getStatus() === 'idle') return true;
    await new Promise<void>((resolve) => {
      const t = setTimeout(resolve, 10);
      signal.addEventListener('abort', () => {
        clearTimeout(t);
        resolve();
      }, { once: true });
    });
  }

  return !signal.aborted && getStatus() === 'idle';
}

export function attachPersistentLoopDriver(
  ctx: Context,
  service: PersistentModeService,
): PersistentRuntimeController {
  const trackers = new Map<string, TurnTracker>();
  const schedules = new Map<string, PendingSchedule>();
  let disposed = false;

  const logger = typeof ctx.logger === 'function' ? ctx.logger('persistent-mode') : ctx.logger;

  function createTracker(): TurnTracker {
    return {
      assistantText: '',
      toolSignatures: [],
      hadCheckpoint: false,
      hadSuccessfulToolMutation: false,
      callNamesById: new Map(),
    };
  }

  function getTracker(sessionId: string): TurnTracker {
    let tracker = trackers.get(sessionId);
    if (!tracker) {
      tracker = createTracker();
      trackers.set(sessionId, tracker);
    }
    return tracker;
  }

  function cancelScheduled(sessionId: string): void {
    const pending = schedules.get(sessionId);
    if (!pending) return;
    clearTimeout(pending.timer);
    pending.controller.abort();
    schedules.delete(sessionId);
  }

  function resolveAgent(sessionId: string): Agent | undefined {
    try {
      return ctx.agents.get(sessionId as SessionId);
    } catch {
      return undefined;
    }
  }

  function runWithoutInitiator<T>(fn: () => T): T {
    if (typeof ctx.agents.withoutInitiator === 'function') {
      return ctx.agents.withoutInitiator(fn);
    }
    return fn();
  }

  function hasCompetingHumanQueue(agent: Agent): boolean {
    const nextTurn = agent.inbox?.nextTurn;
    if (!Array.isArray(nextTurn)) return false;
    return nextTurn.some(msg => msg.source?.kind !== 'persistent-mode');
  }

  async function dispatchFollowup(
    sessionId: string,
    text: string,
    reason: 'continuation' | 'truncation' | 'recovery' | 'steer' | 'start',
    signal: AbortSignal,
    expectedStatuses: readonly string[],
  ): Promise<boolean> {
    if (disposed || signal.aborted) return false;
    const agent = resolveAgent(sessionId);
    if (!agent) return false;

    const isIdle = await waitForAgentIdle(agent, signal);
    if (!isIdle || disposed || signal.aborted) return false;

    // Re-verify live agent & session state after async idle settle
    if (resolveAgent(sessionId) !== agent) return false;
    const latest = service.getState(sessionId);
    if (!expectedStatuses.includes(latest.status)) return false;
    if (hasCompetingHumanQueue(agent)) return false;

    if (latest.status === 'recovering') {
      service.markRecoveryDispatched(sessionId);
    }

    const message = createUserMessage({
      content: [{ type: 'text', text }],
      source: {
        kind: 'persistent-mode',
        round: latest.turnCount + 1,
        reason,
      },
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

  async function tryCompactionIfAvailable(agent: Agent): Promise<boolean> {
    try {
      const compaction = (ctx as unknown as { get?: (name: string) => unknown }).get?.('compaction') as
        | { compact?: (target: Agent) => Promise<unknown> }
        | undefined;
      if (compaction && typeof compaction.compact === 'function') {
        await compaction.compact(agent);
        return true;
      }
    } catch (error) {
      logger?.warn?.(`Compaction attempt failed during persistent recovery: ${error instanceof Error ? error.message : String(error)}`);
    }
    return false;
  }

  function scheduleContinuation(
    sessionId: string,
    delayMs: number,
    runner: (signal: AbortSignal) => Promise<void>,
  ): void {
    cancelScheduled(sessionId);
    if (disposed) return;

    const controller = new AbortController();
    const boundedDelay = Math.max(0, Math.round(delayMs));
    const timer = setTimeout(() => {
      if (schedules.get(sessionId)?.controller === controller) {
        schedules.delete(sessionId);
      }
      if (disposed || controller.signal.aborted) return;
      void runWithoutInitiator(() => runner(controller.signal)).catch((error) => {
        logger?.warn?.(`Persistent scheduler error for "${sessionId}": ${error instanceof Error ? error.message : String(error)}`);
      });
    }, boundedDelay);

    if (typeof timer.unref === 'function') {
      timer.unref();
    }
    schedules.set(sessionId, { timer, controller });
  }

  // 1. Register static protocol section, Ultra subagent section & dynamic telemetry context
  const disposeSection = ctx.systemPrompt.section({
    name: 'persistent-mode:protocol',
    order: 2450, // Immediately after TOOL_GOAL (2400)
    interpolate: false,
    text: (context) => {
      const sessionId = context.session?.id ?? context.agent?.id;
      if (!sessionId || !service.isSessionPromptEnabled(sessionId)) return '';
      return buildStaticProtocolPrompt();
    },
  });

  const disposeUltraSection = ctx.systemPrompt.section({
    name: 'persistent-mode:ultra-subagents',
    order: 2455,
    interpolate: false,
    text: (context) => {
      const sessionId = context.session?.id ?? context.agent?.id;
      if (!sessionId || !service.isUltraActive(sessionId)) return '';
      return buildUltraSubagentProtocolPrompt();
    },
  });

  const disposeContext = ctx.systemPrompt.context({
    name: 'persistent-mode:telemetry',
    order: 130,
    interpolate: false,
    required: true,
    text: (context) => {
      const sessionId = context.session?.id ?? context.agent?.id;
      if (!sessionId || !service.isSessionPromptEnabled(sessionId)) return '';
      const state = service.getState(sessionId);
      const clock = service.getClockSnapshot(sessionId);
      return buildDynamicTelemetryContext(state, clock);
    },
  });

  // 2. Listen to durable session events for progress tracking, user steering, and turn completion
  const disposeSessionListener = ctx.on('session/event', (session: Session, event: SessionEvent) => {
    if (disposed) return;
    const sessionId = session.id;

    switch (event.type) {
      case 'turn/start':
        cancelScheduled(sessionId);
        trackers.set(sessionId, createTracker());
        return;

      case 'user/message': {
        const sourceKind = event.data.source?.kind;
        if (sourceKind === 'user') {
          cancelScheduled(sessionId);
          const text = extractPlainText(event.data.content);
          service.onUserMessage(sessionId, text);
        }
        return;
      }

      case 'assistant/message': {
        const tracker = getTracker(sessionId);
        const text = extractPlainText(event.data.message.content);
        if (text) {
          tracker.assistantText = tracker.assistantText ? `${tracker.assistantText}\n${text}` : text;
        }
        return;
      }

      case 'tool/call': {
        const tracker = getTracker(sessionId);
        const toolName = event.data.name;
        tracker.callNamesById.set(event.data.callId, toolName);
        if (toolName === 'persistent_checkpoint') {
          tracker.hadCheckpoint = true;
        }
        if (toolName !== 'persistent_clock') {
          tracker.toolSignatures.push(`${toolName}:${compactArgsSignature(event.data.arguments)}`);
        }
        return;
      }

      case 'tool/result': {
        const tracker = getTracker(sessionId);
        const toolName = tracker.callNamesById.get(event.data.message.toolCallId);
        if (!event.data.message.isError && toolName !== 'persistent_clock') {
          tracker.hadSuccessfulToolMutation = true;
        }
        return;
      }

      case 'turn/end': {
        const tracker = trackers.get(sessionId) ?? createTracker();
        trackers.delete(sessionId);

        const observation: TurnProgressObservation = {
          assistantText: tracker.assistantText,
          toolSignatures: tracker.toolSignatures,
          hadCheckpoint: tracker.hadCheckpoint,
          hadSuccessfulToolMutation: tracker.hadSuccessfulToolMutation,
        };

        const hasCompaction = Boolean((ctx as unknown as { get?: (name: string) => unknown }).get?.('compaction'));
        const decision = service.evaluateTurnEnd(sessionId, event.data.reason, observation, {
          compactionAvailable: hasCompaction,
        });

        if (decision.action === 'continue') {
          scheduleContinuation(sessionId, decision.delayMs, async (signal) => {
            const state = service.getState(sessionId);
            const clock = service.getClockSnapshot(sessionId);
            const kind = clock.phase === 'auditing'
              ? 'auditing'
              : clock.phase === 'wrapping_up'
                ? 'wrapping_up'
                : 'working';
            const text = buildContinuationMessage(state, clock, {
              kind,
              stagnationWarning: decision.stagnationWarning,
            });
            await dispatchFollowup(sessionId, text, 'continuation', signal, ['running']);
          });
        } else if (decision.action === 'continue_truncation') {
          scheduleContinuation(sessionId, decision.delayMs, async (signal) => {
            const state = service.getState(sessionId);
            const clock = service.getClockSnapshot(sessionId);
            const text = buildContinuationMessage(state, clock, { kind: 'truncation' });
            await dispatchFollowup(sessionId, text, 'truncation', signal, ['running']);
          });
        } else if (decision.action === 'retry_after_backoff') {
          scheduleContinuation(sessionId, decision.delayMs, async (signal) => {
            const state = service.getState(sessionId);
            const clock = service.getClockSnapshot(sessionId);
            const text = buildContinuationMessage(state, clock, {
              kind: 'recovery',
              recoveryReason: decision.reason,
            });
            await dispatchFollowup(sessionId, text, 'recovery', signal, ['recovering', 'running']);
          });
        } else if (decision.action === 'compact_and_continue') {
          scheduleContinuation(sessionId, decision.delayMs, async (signal) => {
            const agent = resolveAgent(sessionId);
            if (!agent || signal.aborted) return;
            const idle = await waitForAgentIdle(agent, signal);
            if (!idle || signal.aborted) return;
            await tryCompactionIfAvailable(agent);
            const state = service.getState(sessionId);
            const clock = service.getClockSnapshot(sessionId);
            const text = buildContinuationMessage(state, clock, {
              kind: 'recovery',
              recoveryReason: 'context compacted after length limit',
            });
            await dispatchFollowup(sessionId, text, 'recovery', signal, ['running', 'recovering']);
          });
        }
        return;
      }

      default:
        return;
    }
  });

  // 3. Clean up session timers when agent disposes
  const disposeAgentDisposed = ctx.on('agent/disposed', ({ agent }) => {
    cancelScheduled(agent.id);
    trackers.delete(agent.id);
  });

  // 4. Cancel scheduled timers whenever user pauses/stops/completes via UI or commands
  const disposeServiceSub = service.subscribe((evt) => {
    if (evt.type !== 'state') return;
    if (evt.state.status !== 'running' && evt.state.status !== 'recovering') {
      cancelScheduled(evt.sessionId);
    }
  });

  const controller: PersistentRuntimeController = {
    async wakeAgentWithGoal(sessionId: string, goal: string): Promise<boolean> {
      const state = service.getState(sessionId);
      const clock = service.getClockSnapshot(sessionId);
      const text = [
        `[Persistent Mode Activated · Budget: ${clock.remainingHuman} · Max Turns: ${clock.maxTurns}]`,
        goal,
        'Work autonomously end-to-end. Use `persistent_clock` to pace your budget, `persistent_checkpoint` to log milestones, `persistent_need_input` only for genuine human blockers, and `persistent_finish` once all requirements are empirically verified.',
      ].join('\n\n');
      const ac = new AbortController();
      return dispatchFollowup(sessionId, text, 'start', ac.signal, ['running']);
    },

    async wakeAgentForResume(sessionId: string): Promise<boolean> {
      const state = service.getState(sessionId);
      const clock = service.getClockSnapshot(sessionId);
      const kind = clock.phase === 'auditing'
        ? 'auditing'
        : clock.phase === 'wrapping_up'
          ? 'wrapping_up'
          : 'working';
      const text = buildContinuationMessage(state, clock, { kind });
      const ac = new AbortController();
      return dispatchFollowup(sessionId, text, 'continuation', ac.signal, ['running']);
    },

    async steerAgent(sessionId: string, instruction: string): Promise<boolean> {
      const agent = resolveAgent(sessionId);
      if (!agent) return false;
      const state = service.getState(sessionId);
      const message = createUserMessage({
        content: [{
          type: 'text',
          text: `[Persistent Mode Steering Directive]\n${instruction}`,
        }],
        source: {
          kind: 'persistent-mode',
          round: state.turnCount + 1,
          reason: 'steer',
        },
      });
      try {
        runWithoutInitiator(() => {
          if (agent.status === 'running' && typeof agent.steer === 'function') {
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

    async compactSession(sessionId: string): Promise<CompactSessionResult> {
      const agent = resolveAgent(sessionId);
      if (!agent) {
        return { ok: false, compacted: false, message: 'No active agent for this session yet.' };
      }
      if (agent.status === 'running') {
        return { ok: false, compacted: false, message: 'Agent is currently running; wait until idle before compacting.' };
      }
      const compaction = (ctx as unknown as { get?: (name: string) => unknown }).get?.('compaction') as
        | {
            compactNow?: (target: Agent, signal: AbortSignal) => Promise<{
              shadowedSeqs?: readonly unknown[];
              shadowedTokenCount?: number;
            } | null>;
            compact?: (target: Agent) => Promise<unknown>;
          }
        | undefined;
      if (!compaction || (typeof compaction.compactNow !== 'function' && typeof compaction.compact !== 'function')) {
        return { ok: false, compacted: false, message: 'Compaction service is not enabled on this host.' };
      }
      try {
        if (typeof compaction.compactNow === 'function') {
          const ac = new AbortController();
          const result = await compaction.compactNow(agent, ac.signal);
          if (result === null) {
            return { ok: true, compacted: false, message: 'No compactable history yet.' };
          }
          const shadowedCount = Array.isArray(result.shadowedSeqs) ? result.shadowedSeqs.length : undefined;
          const shadowedTokens = typeof result.shadowedTokenCount === 'number' ? result.shadowedTokenCount : undefined;
          return {
            ok: true,
            compacted: true,
            shadowedCount,
            shadowedTokens,
            message: shadowedCount !== undefined && shadowedTokens !== undefined
              ? `Compacted ${shadowedCount} items (~${Math.round(shadowedTokens)} tokens)`
              : 'Context compacted.',
          };
        }
        await compaction.compact!(agent);
        return { ok: true, compacted: true, message: 'Context compacted.' };
      } catch (error) {
        const code = (error as { code?: string } | null)?.code;
        if (code === 'busy') {
          return { ok: false, compacted: false, message: 'Compaction busy or agent not idle.' };
        }
        return {
          ok: false,
          compacted: false,
          message: error instanceof Error ? error.message : String(error),
        };
      }
    },

    cancelActiveTurn(sessionId: string, keepInbox = true): void {
      cancelScheduled(sessionId);
      const agent = resolveAgent(sessionId);
      if (agent && agent.status === 'running' && typeof agent.cancel === 'function') {
        try {
          agent.cancel({ kind: 'user' }, { keepInbox });
        } catch {
          // ignore if already settled
        }
      }
    },

    cancelScheduled,

    dispose(): void {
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
    },
  };

  return controller;
}
