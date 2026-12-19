/**
 * Agent-facing tools registered into `ctx.tools` via `defineTool`:
 * - persistent_clock: GPT-6.3 Astra style wall-clock + budget/phase awareness
 * - persistent_checkpoint: milestone progress logger & stagnation reset
 * - persistent_finish: dual-gate explicit finish with adversarial self-audit
 * - persistent_need_input: clean pause-for-human escalation tool
 */

import type { Context } from '@deepseek-ai/cordis';
import { defineTool, type ToolDefinition } from '@deepseek-ai/dsh-tools';
import type { PersistentModeService } from './service.ts';

function resolveSessionId(exec: { readonly agent?: { readonly id: string } }): string | undefined {
  return exec.agent?.id;
}

export function createPersistentTools(service: PersistentModeService): ToolDefinition[] {
  const clockTool = defineTool({
    name: 'persistent_clock',
    description:
      'Check the current wall-clock time, elapsed duration, remaining time budget, turn budget, and current Persistent Mode phase (planning, working, auditing, or wrapping_up). Use this periodically to pace long-running work and wrap up before the deadline.',
    host: 'independent',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          active: { type: 'boolean', required: true },
          nowIso: { type: 'string', required: true },
          nowUnixMs: { type: 'number', required: true },
          status: { type: 'string', required: true },
          phase: { type: 'string', required: true },
          startedAtIso: { type: 'string' },
          deadlineAtIso: { type: 'string' },
          elapsedMs: { type: 'number', required: true },
          elapsedHuman: { type: 'string', required: true },
          remainingMs: { type: 'number', required: true },
          remainingHuman: { type: 'string', required: true },
          budgetMs: { type: 'number', required: true },
          budgetUsedPercent: { type: 'number', required: true },
          currentTurn: { type: 'integer', required: true },
          maxTurns: { type: 'integer', required: true },
          remainingTurns: { type: 'integer', required: true },
          auditRequested: { type: 'boolean', required: true },
          checkpointCount: { type: 'integer', required: true },
          lastCheckpointSummary: { type: 'string' },
          guidance: { type: 'string', required: true },
        },
      },
      render(_args, value) {
        if (!value.active) {
          return [{ type: 'text', text: `Persistent Mode is inactive (status: ${value.status}). Current time: ${value.nowIso}.` }];
        }
        return [{
          type: 'text',
          text: [
            `Current Time: ${value.nowIso}`,
            `Status: ${value.status} | Phase: ${value.phase}`,
            `Elapsed: ${value.elapsedHuman} | Remaining: ${value.remainingHuman} (${value.budgetUsedPercent}% used, deadline: ${value.deadlineAtIso ?? 'n/a'})`,
            `Turns: ${value.currentTurn}/${value.maxTurns} (${value.remainingTurns} left) | Checkpoints: ${value.checkpointCount}`,
            `Guidance: ${value.guidance}`,
          ].join('\n'),
        }];
      },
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
          status: 'inactive',
          phase: 'working',
          elapsedMs: 0,
          elapsedHuman: '0s',
          remainingMs: 0,
          remainingHuman: '0s',
          budgetMs: 0,
          budgetUsedPercent: 0,
          currentTurn: 0,
          maxTurns: 0,
          remainingTurns: 0,
          auditRequested: false,
          checkpointCount: 0,
          guidance: 'No active agent session context.',
        };
      }
      return service.getClockSnapshot(sessionId);
    },
  });

  const checkpointTool = defineTool({
    name: 'persistent_checkpoint',
    description:
      'Record a structured progress milestone during Persistent Mode. Updates the live user status bar, persists progress across restarts, and resets stagnation tracking.',
    host: 'independent',
    parameters: {
      summary: {
        type: 'string',
        required: true,
        description: 'Concise 1-2 sentence summary of what was just accomplished or verified.',
      },
      completedItems: {
        type: 'array',
        required: true,
        items: { type: 'string' },
        description: 'Concrete items completed in this milestone.',
      },
      nextSteps: {
        type: 'array',
        required: true,
        items: { type: 'string' },
        description: 'Immediate next concrete steps planned.',
      },
      verificationStatus: {
        type: 'string',
        required: true,
        enum: ['not_started', 'in_progress', 'passing', 'failing'] as const,
        description: 'Current empirical verification / test status.',
      },
      blockers: {
        type: 'array',
        items: { type: 'string' },
        description: 'Optional list of active risks or non-fatal blockers being worked through.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          recorded: { type: 'boolean', required: true },
          checkpointId: { type: 'string', required: true },
          turn: { type: 'integer', required: true },
          remainingHuman: { type: 'string', required: true },
          phase: { type: 'string', required: true },
        },
      },
      render(_args, value) {
        return [{
          type: 'text',
          text: `Checkpoint recorded (turn ${value.turn}, phase: ${value.phase}, remaining: ${value.remainingHuman}).`,
        }];
      },
    },
    async execute(args, exec) {
      exec.signal.throwIfAborted();
      const sessionId = resolveSessionId(exec);
      if (!sessionId) {
        return {
          recorded: false,
          checkpointId: 'none',
          turn: 0,
          remainingHuman: '0s',
          phase: 'working',
        };
      }
      const checkpoint = service.recordCheckpoint(sessionId, {
        summary: args.summary,
        completedItems: args.completedItems,
        nextSteps: args.nextSteps,
        verificationStatus: args.verificationStatus,
        blockers: args.blockers,
      });
      const clock = service.getClockSnapshot(sessionId);
      return {
        recorded: true,
        checkpointId: checkpoint.id,
        turn: checkpoint.turn,
        remainingHuman: clock.remainingHuman,
        phase: clock.phase,
      };
    },
  });

  const finishTool = defineTool({
    name: 'persistent_finish',
    description:
      'Declare that the Persistent Mode goal is fully complete and empirically verified. When self-audit is enabled, the first invocation enters an adversarial self-audit round so you can verify edge cases before confirming with auditConfirmed: true.',
    host: 'independent',
    parameters: {
      summary: {
        type: 'string',
        required: true,
        description: 'Clear final summary of everything accomplished.',
      },
      verifiedCriteria: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            criterion: { type: 'string', required: true, description: 'Requirement or acceptance criterion.' },
            evidence: { type: 'string', required: true, description: 'Empirical evidence (command, test result, file check).' },
          },
        },
        description: 'Checklist of verified criteria paired with concrete proof.',
      },
      remainingCaveats: {
        type: 'array',
        items: { type: 'string' },
        description: 'Optional honest caveats, known limitations, or follow-ups.',
      },
      auditConfirmed: {
        type: 'boolean',
        description: 'Set to true after completing the mandatory self-audit review pass.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          accepted: { type: 'boolean', required: true },
          status: { type: 'string', required: true },
          phase: { type: 'string', required: true },
          message: { type: 'string', required: true },
          auditInstructions: { type: 'string' },
        },
      },
      render(_args, value) {
        const lines = [value.message];
        if (value.auditInstructions) {
          lines.push('', value.auditInstructions);
        }
        return [{ type: 'text', text: lines.join('\n') }];
      },
    },
    async execute(args, exec) {
      exec.signal.throwIfAborted();
      const sessionId = resolveSessionId(exec);
      if (!sessionId) {
        return {
          accepted: false,
          status: 'inactive',
          phase: 'working',
          message: 'No active agent session context.',
        };
      }
      return service.handleFinishRequest(sessionId, {
        summary: args.summary,
        verifiedCriteria: args.verifiedCriteria,
        remainingCaveats: args.remainingCaveats,
        auditConfirmed: args.auditConfirmed,
      });
    },
  });

  const needInputTool = defineTool({
    name: 'persistent_need_input',
    description:
      'Pause Persistent Mode cleanly to ask the user a blocking question when you cannot safely proceed without human input, credentials, or a product decision. The loop resumes automatically when the user replies.',
    host: 'independent',
    parameters: {
      question: {
        type: 'string',
        required: true,
        description: 'Clear, direct question for the user.',
      },
      context: {
        type: 'string',
        required: true,
        description: 'Brief context explaining why this decision is blocking progress.',
      },
      options: {
        type: 'array',
        items: { type: 'string' },
        description: 'Optional concise choices the user can click directly in the UI.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          paused: { type: 'boolean', required: true },
          status: { type: 'string', required: true },
          message: { type: 'string', required: true },
        },
      },
      render(_args, value) {
        return [{ type: 'text', text: value.message }];
      },
    },
    async execute(args, exec) {
      exec.signal.throwIfAborted();
      const sessionId = resolveSessionId(exec);
      if (!sessionId) {
        return {
          paused: false,
          status: 'inactive',
          message: 'No active agent session context.',
        };
      }
      const next = service.handleNeedInput(sessionId, {
        question: args.question,
        context: args.context,
        options: args.options,
      });
      return {
        paused: next.status === 'paused_need_input',
        status: next.status,
        message: 'Persistent Mode is now paused awaiting user input. Present your question clearly to the user; autonomous execution will resume automatically when they reply.',
      };
    },
  });

  return [clockTool, checkpointTool, finishTool, needInputTool];
}

export function registerPersistentTools(ctx: Context, service: PersistentModeService): () => void {
  const disposers = createPersistentTools(service).map(tool => ctx.tools.register(tool));
  return () => {
    for (const dispose of disposers.reverse()) {
      dispose();
    }
  };
}
