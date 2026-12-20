/**
 * `/persistent` slash command registration for DSH CLI and Web UI.
 * Supports: start/on, stop/off, pause, resume, extend, steer, status, help.
 */

import type { Context } from '@deepseek-ai/cordis';
import type { CommandResult } from '@deepseek-ai/dsh-commands';
import { formatDurationMs, parseDurationMinutes } from '../shared/duration.ts';
import type { PersistentRuntimeController } from './loop-driver.ts';
import { formatStatusCommandReport } from './prompts.ts';
import type { PersistentModeService } from './service.ts';

const HELP_TEXT = [
  'Persistent Mode commands:',
  '  /persistent start [duration] [goal]   Start persistent mode (e.g. /persistent start 2h Refactor auth)',
  '  /persistent on [duration]             Arm persistent mode for your next prompt (default: 60m, max: 24h)',
  '  /persistent pause                     Pause autonomous continuation (preserves remaining time)',
  '  /persistent resume                    Resume paused persistent mode and wake agent if idle',
  '  /persistent extend <duration>         Extend time budget (e.g. /persistent extend 30m)',
  '  /persistent steer <instruction>       Add a high-priority steering directive to the active run',
  '  /persistent status                    Show current persistent mode telemetry',
  '  /persistent ultra [on|off]            Toggle Codex-style Ultra Mode (xhigh + proactive subagent swarm)',
  '  /persistent stop | off                Stop persistent mode for this session',
  '  /ultra [on|off|status]                Shortcut to toggle Ultra Mode for this session',
].join('\n');

export function executeUltraCommand(
  service: PersistentModeService,
  sessionId: string,
  rawInput: string,
): CommandResult {
  const tokens = rawInput.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const arg = tokens[0] ?? '';
  const effortArg = tokens[1];
  if (arg === 'status' || arg === 'info') {
    const state = service.getState(sessionId);
    const effortDesc = state.ultraEffort ?? 'auto (xhigh / max)';
    return {
      kind: 'success',
      text: state.ultraMode
        ? `Ultra Mode: ON (effort: ${effortDesc} + proactive parallel subagent delegation).`
        : `Ultra Mode: OFF (configured effort: ${effortDesc}). Run \`/ultra on [effort]\` or slide to Ultra in the composer.`,
    };
  }
  const current = service.isUltraActive(sessionId);
  let target: boolean;
  let explicitEffort: string | undefined = effortArg;
  if (!arg || arg === 'toggle') {
    target = !current;
  } else if (arg === 'on' || arg === 'enable' || arg === 'true' || arg === '1') {
    target = true;
  } else if (arg === 'off' || arg === 'disable' || arg === 'false' || arg === '0') {
    target = false;
  } else if (['auto', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'].includes(arg)) {
    target = true;
    explicitEffort = arg;
  } else {
    return { kind: 'error', text: 'Usage: /ultra [on [auto|low|medium|high|xhigh|max] | off | status]' };
  }
  const updated = service.setUltraMode(sessionId, target, explicitEffort);
  return {
    kind: 'success',
    text: target
      ? `Ultra Mode enabled (effort: ${updated.ultraEffort ?? 'auto (xhigh / max)'} + proactive parallel subagent orchestration).`
      : 'Ultra Mode disabled for this session.',
  };
}

export async function executePersistentCommand(
  service: PersistentModeService,
  controller: PersistentRuntimeController,
  sessionId: string,
  rawInput: string,
): Promise<CommandResult> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    const state = service.getState(sessionId);
    const clock = service.getClockSnapshot(sessionId);
    return {
      kind: 'success',
      text: `${formatStatusCommandReport(state, clock)}\n\n${HELP_TEXT}`,
    };
  }

  const tokens = trimmed.split(/\s+/);
  const first = tokens[0]!.toLowerCase();
  const rest = trimmed.slice(tokens[0]!.length).trim();

  if (first === 'help' || first === '-h' || first === '--help') {
    return { kind: 'success', text: HELP_TEXT };
  }

  if (first === 'status' || first === 'info') {
    const state = service.getState(sessionId);
    const clock = service.getClockSnapshot(sessionId);
    return { kind: 'success', text: formatStatusCommandReport(state, clock) };
  }

  if (first === 'ultra') {
    return executeUltraCommand(service, sessionId, rest);
  }

  if (first === 'stop' || first === 'off' || first === 'cancel') {
    controller.cancelScheduled(sessionId);
    service.stop(sessionId, 'Stopped via /persistent stop');
    return { kind: 'success', text: 'Persistent Mode stopped for this session.' };
  }

  if (first === 'pause') {
    controller.cancelScheduled(sessionId);
    const paused = service.pause(sessionId, 'Paused via /persistent pause');
    const clock = service.getClockSnapshot(sessionId);
    return {
      kind: 'success',
      text: `Persistent Mode paused (${paused.status}). Remaining budget preserved: ${clock.remainingHuman}.`,
    };
  }

  if (first === 'resume') {
    try {
      const resumed = service.resume(sessionId);
      const clock = service.getClockSnapshot(sessionId);
      void controller.wakeAgentForResume(sessionId);
      return {
        kind: 'success',
        text: `Persistent Mode resumed (${resumed.phase}). Remaining: ${clock.remainingHuman}, turns: ${resumed.turnCount}/${resumed.maxTurns}.`,
      };
    } catch (error) {
      return {
        kind: 'error',
        text: error instanceof Error ? error.message : String(error),
      };
    }
  }

  if (first === 'extend' || first === 'add') {
    const minutes = parseDurationMinutes(rest, service.getConfig().maxDurationMinutes);
    if (minutes === null) {
      return {
        kind: 'error',
        text: 'Invalid duration. Example: /persistent extend 30m or /persistent extend 2h',
      };
    }
    try {
      const updated = service.extend(sessionId, { addMinutes: minutes });
      const clock = service.getClockSnapshot(sessionId);
      return {
        kind: 'success',
        text: `Extended Persistent Mode by ${formatDurationMs(minutes * 60_000, { showSeconds: false })}. Remaining: ${clock.remainingHuman} (status: ${updated.status}).`,
      };
    } catch (error) {
      return {
        kind: 'error',
        text: error instanceof Error ? error.message : String(error),
      };
    }
  }

  if (first === 'steer') {
    if (!rest) {
      return { kind: 'error', text: 'Usage: /persistent steer <instruction>' };
    }
    try {
      service.steer(sessionId, rest, 'command');
      void controller.steerAgent(sessionId, rest);
      return { kind: 'success', text: `Steering directive recorded and dispatched: "${rest}"` };
    } catch (error) {
      return {
        kind: 'error',
        text: error instanceof Error ? error.message : String(error),
      };
    }
  }

  if (first === 'on' || first === 'arm') {
    const parsedMin = rest ? parseDurationMinutes(rest, service.getConfig().maxDurationMinutes) : undefined;
    if (rest && parsedMin === null) {
      return {
        kind: 'error',
        text: `Invalid duration "${rest}". Examples: /persistent on 60m, /persistent on 4h, /persistent on 24h`,
      };
    }
    const armed = service.arm(sessionId, { durationMinutes: parsedMin ?? undefined });
    return {
      kind: 'success',
      text: `Persistent Mode armed (budget: ${formatDurationMs(armed.budgetMs, { showSeconds: false })}, max turns: ${armed.maxTurns}, self-audit: ${armed.requireSelfAudit ? 'on' : 'off'}). Send your next message to begin.`,
    };
  }

  if (first === 'start') {
    let durationMinutes: number | undefined;
    let goal = rest;

    if (tokens.length >= 2) {
      const maybeDur = parseDurationMinutes(tokens[1]!, service.getConfig().maxDurationMinutes);
      if (maybeDur !== null) {
        durationMinutes = maybeDur;
        goal = trimmed.slice(tokens[0]!.length).trim().slice(tokens[1]!.length).trim();
      }
    }

    if (!goal) {
      const armed = service.arm(sessionId, { durationMinutes });
      return {
        kind: 'success',
        text: `Persistent Mode armed (budget: ${formatDurationMs(armed.budgetMs, { showSeconds: false })}, max turns: ${armed.maxTurns}). Send your goal prompt now to begin.`,
      };
    }

    const started = service.start(sessionId, { durationMinutes, goal });
    void controller.wakeAgentWithGoal(sessionId, goal);
    return {
      kind: 'success',
      text: `Persistent Mode started (budget: ${formatDurationMs(started.budgetMs, { showSeconds: false })}, max turns: ${started.maxTurns}). Autonomous execution initiated.`,
    };
  }

  // Shorthand: `/persistent 2h Fix all failing tests` or `/persistent Fix all failing tests`
  const shorthandDuration = parseDurationMinutes(first, service.getConfig().maxDurationMinutes);
  if (shorthandDuration !== null) {
    if (!rest) {
      const armed = service.arm(sessionId, { durationMinutes: shorthandDuration });
      return {
        kind: 'success',
        text: `Persistent Mode armed (budget: ${formatDurationMs(armed.budgetMs, { showSeconds: false })}). Send your goal prompt to start.`,
      };
    }
    const started = service.start(sessionId, { durationMinutes: shorthandDuration, goal: rest });
    void controller.wakeAgentWithGoal(sessionId, rest);
    return {
      kind: 'success',
      text: `Persistent Mode started (budget: ${formatDurationMs(started.budgetMs, { showSeconds: false })}). Autonomous execution initiated.`,
    };
  }

  // Treat any unrecognized multi-word input as `/persistent start <goal>`
  const started = service.start(sessionId, { goal: trimmed });
  void controller.wakeAgentWithGoal(sessionId, trimmed);
  return {
    kind: 'success',
    text: `Persistent Mode started (budget: ${formatDurationMs(started.budgetMs, { showSeconds: false })}). Autonomous execution initiated.`,
  };
}

export function registerPersistentCommand(
  ctx: Context,
  service: PersistentModeService,
  controller: PersistentRuntimeController,
): () => void {
  const disposePersistent = ctx.commands.register({
    name: 'persistent',
    description: 'Control GPT-6.3a style Persistent Mode & Codex Ultra Mode (start, on, ultra, pause, resume, extend, status, stop)',
    input: { hint: 'start [duration] [goal] | on [duration] | ultra [on|off] | pause | resume | status | stop' },
    handler: async ({ agent, rawInput, signal }) => {
      signal.throwIfAborted();
      return executePersistentCommand(service, controller, agent.id, rawInput);
    },
  });

  const disposeUltra = ctx.commands.register({
    name: 'ultra',
    description: 'Toggle Codex-style Ultra Mode (xhigh/top reasoning + proactive parallel subagent orchestration)',
    input: { hint: 'on | off | status' },
    handler: async ({ agent, rawInput, signal }) => {
      signal.throwIfAborted();
      return executeUltraCommand(service, agent.id, rawInput);
    },
  });

  return () => {
    disposeUltra();
    disposePersistent();
  };
}
