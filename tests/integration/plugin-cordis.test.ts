import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import vm from 'node:vm';
import { Context } from '@deepseek-ai/cordis';
import { parseDshClient } from '@deepseek-ai/dsh-client-modules/src/client/manifest.ts';
import type { Agent } from '@deepseek-ai/dsh-agent';
import type { CommandDefinition } from '@deepseek-ai/dsh-commands';
import type { UserMessage } from '@deepseek-ai/dsh-llm';
import type { PromptContext, PromptSection } from '@deepseek-ai/dsh-system-prompt';
import type { ToolDefinition } from '@deepseek-ai/dsh-tools';
import React from 'react';
import ReactDOM from 'react-dom';
import * as ReactJsxRuntime from 'react/jsx-runtime';
import { afterEach, describe, expect, it, vi } from 'vitest';
import plugin from '../../src/index.ts';

interface MockAgent extends Agent {
  status: 'idle' | 'running';
  readonly followups: UserMessage[];
  readonly steers: UserMessage[];
  setStatus(next: 'idle' | 'running'): void;
}

function createMockAgent(id: string): MockAgent {
  let status: 'idle' | 'running' = 'idle';
  let idleResolvers: Array<() => void> = [];
  const followups: UserMessage[] = [];
  const steers: UserMessage[] = [];

  const agent = {
    id,
    options: {},
    session: { id },
    inbox: { nextTurn: [], nextStep: [] },
    followups,
    steers,
    get status() {
      return status;
    },
    setStatus(next: 'idle' | 'running') {
      status = next;
      if (next === 'idle') {
        const list = idleResolvers.splice(0);
        for (const r of list) r();
      }
    },
    whenIdle() {
      if (status === 'idle') return Promise.resolve();
      return new Promise<void>((resolveIdle) => {
        idleResolvers.push(resolveIdle);
      });
    },
    followup(msg: UserMessage) {
      if (status !== 'idle') {
        throw new Error('Cannot followup while agent is still running');
      }
      followups.push(msg);
    },
    steer(msg: UserMessage) {
      steers.push(msg);
    },
    cancel: vi.fn(),
  } as unknown as MockAgent;

  return agent;
}

describe('DSH Cordis plugin integration', () => {
  const tempDirs: string[] = [];
  const contexts: Context[] = [];

  async function setupHarness(configOverrides: Record<string, unknown> = {}) {
    const dir = mkdtempSync(join(tmpdir(), 'dsh-pm-cordis-'));
    tempDirs.push(dir);

    const ctx = new Context();
    contexts.push(ctx);

    const agentsMap = new Map<string, MockAgent>();
    const toolsMap = new Map<string, ToolDefinition>();
    const sections: PromptSection[] = [];
    const promptContexts: PromptContext[] = [];
    const commandsMap = new Map<string, CommandDefinition>();

    ctx.reflect.provide('agents', {
      get: (id: string) => agentsMap.get(id),
      list: () => [...agentsMap.values()],
      withoutInitiator: <T,>(fn: () => T) => fn(),
    });

    ctx.reflect.provide('tools', {
      register: (tool: ToolDefinition) => {
        toolsMap.set(tool.name, tool);
        return () => {
          toolsMap.delete(tool.name);
        };
      },
    });

    ctx.reflect.provide('systemPrompt', {
      section: (sec: PromptSection) => {
        sections.push(sec);
        return () => {
          const idx = sections.indexOf(sec);
          if (idx >= 0) sections.splice(idx, 1);
        };
      },
      context: (pctx: PromptContext) => {
        promptContexts.push(pctx);
        return () => {
          const idx = promptContexts.indexOf(pctx);
          if (idx >= 0) promptContexts.splice(idx, 1);
        };
      },
    });

    ctx.reflect.provide('commands', {
      register: (def: CommandDefinition) => {
        commandsMap.set(def.name, def);
        return () => {
          commandsMap.delete(def.name);
        };
      },
    });

    await ctx.plugin(plugin, {
      stateDir: dir,
      cooldownMs: 250,
      ...configOverrides,
    });

    return { ctx, agentsMap, toolsMap, sections, promptContexts, commandsMap };
  }

  afterEach(async () => {
    for (const ctx of contexts.splice(0)) {
      await ctx.fiber.dispose();
    }
    for (const dir of tempDirs.splice(0)) {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('registers tools, scopes system prompts strictly to active sessions, and handles /persistent commands', async () => {
    const { ctx, agentsMap, toolsMap, sections, promptContexts, commandsMap } = await setupHarness();
    const activeAgent = createMockAgent('sess-active');
    const normalAgent = createMockAgent('sess-normal');
    agentsMap.set(activeAgent.id, activeAgent);
    agentsMap.set(normalAgent.id, normalAgent);

    expect([...toolsMap.keys()].sort()).toEqual([
      'persistent_checkpoint',
      'persistent_clock',
      'persistent_finish',
      'persistent_need_input',
    ]);
    expect(commandsMap.has('persistent')).toBe(true);

    const resolveText = (item: PromptSection | PromptContext, agent: Agent) =>
      typeof item.text === 'function' ? item.text({ agent, session: agent.session }) : item.text;

    // Inactive sessions receive empty system prompt contributions
    expect(resolveText(sections[0]!, normalAgent)).toBe('');
    expect(resolveText(promptContexts[0]!, normalAgent)).toBe('');

    // Activate via /persistent start command
    const cmd = commandsMap.get('persistent')!;
    const ac = new AbortController();
    const startRes = await cmd.handler({
      commandId: 'cmd-1' as never,
      agent: activeAgent,
      rawInput: 'start 2h Implement full test suite',
      attachments: [],
      signal: ac.signal,
    });
    expect(startRes.kind).toBe('success');

    // Active session receives protocol + telemetry; normal session still gets empty string
    expect(resolveText(sections[0]!, activeAgent)).toContain('Persistent Mode');
    expect(resolveText(promptContexts[0]!, activeAgent)).toContain('Implement full test suite');
    expect(resolveText(sections[0]!, normalAgent)).toBe('');

    // Execute all 4 tools through their real defineTool execute() handlers
    const execCtx = {
      callId: 'c1',
      rootCallId: 'c1',
      name: 'persistent_clock',
      arguments: {},
      agent: activeAgent,
      signal: ac.signal,
      token: Symbol('tok'),
      deferContext: vi.fn(),
      concludeTurn: vi.fn(),
    } as never;

    const clockVal = await toolsMap.get('persistent_clock')!.execute({}, execCtx) as { active: boolean; maxTurns: number };
    expect(clockVal.active).toBe(true);
    expect(clockVal.maxTurns).toBe(40);

    const cpVal = await toolsMap.get('persistent_checkpoint')!.execute({
      summary: 'Added initial tests',
      completedItems: ['unit tests'],
      nextSteps: ['integration tests'],
      verificationStatus: 'passing',
    }, execCtx) as { recorded: boolean };
    expect(cpVal.recorded).toBe(true);

    // Dual-gate finish: 1st call enters auditing, 2nd call completes
    const fin1 = await toolsMap.get('persistent_finish')!.execute({
      summary: 'Done',
      verifiedCriteria: [{ criterion: 'tests', evidence: 'vitest passed' }],
    }, execCtx) as { accepted: boolean; phase: string };
    expect(fin1.accepted).toBe(false);
    expect(fin1.phase).toBe('auditing');

    const fin2 = await toolsMap.get('persistent_finish')!.execute({
      summary: 'Verified done',
      verifiedCriteria: [{ criterion: 'tests', evidence: 'vitest passed' }],
      auditConfirmed: true,
    }, execCtx) as { accepted: boolean; status: string };
    expect(fin2.accepted).toBe(true);
    expect(fin2.status).toBe('completed');

    // Completed session withdraws prompt contributions cleanly
    expect(resolveText(sections[0]!, activeAgent)).toBe('');

    // Verify status command after completion
    const statusRes = await cmd.handler({
      commandId: 'cmd-2' as never,
      agent: activeAgent,
      rawInput: 'status',
      attachments: [],
      signal: ac.signal,
    });
    expect(statusRes.kind).toBe('success');
    expect(statusRes.text).toContain('COMPLETED');
    expect(ctx.persistentMode.getState(activeAgent.id).status).toBe('completed');
  });

  it('eliminates the DSH turn/end vs agent.status==="running" race condition (#14607)', async () => {
    const { ctx, agentsMap } = await setupHarness({ cooldownMs: 250 });
    const agent = createMockAgent('sess-race');
    agentsMap.set(agent.id, agent);

    // Arm and send initial human prompt via session/event
    ctx.persistentMode.arm(agent.id, { durationMinutes: 30, maxTurns: 10 });
    ctx.emit('session/event', agent.session, {
      type: 'user/message',
      seq: 0 as never,
      time: Date.now(),
      surfaceOp: 'append',
      data: {
        id: 'u1' as never,
        role: 'user',
        content: [{ type: 'text', text: 'Solve complex migration' }],
        source: { kind: 'user' },
      },
    });
    expect(ctx.persistentMode.getState(agent.id).status).toBe('running');

    // Simulate turn/end firing WHILE agent.status is still 'running' (the #14607 race window)
    agent.setStatus('running');
    ctx.emit('session/event', agent.session, {
      type: 'turn/start',
      seq: 1 as never,
      time: Date.now(),
      data: { turn: 1 },
    });
    ctx.emit('session/event', agent.session, {
      type: 'assistant/message',
      seq: 2 as never,
      time: Date.now(),
      surfaceOp: 'append',
      data: {
        turn: 1,
        step: 1,
        stream: [],
        message: {
          id: 'a1' as never,
          role: 'assistant',
          content: [{ type: 'text', text: 'Completed phase 1, proceeding next.' }],
          source: { kind: 'model', provider: 'deepseek', model: 'deepseek-reasoner' },
        },
      },
    });
    ctx.emit('session/event', agent.session, {
      type: 'turn/end',
      seq: 3 as never,
      time: Date.now(),
      data: { turn: 1, reason: { kind: 'completed' } },
    });

    // Keep agent 'running' for 280ms (longer than 250ms cooldown), then flip to 'idle'
    await new Promise(r => setTimeout(r, 280));
    expect(agent.followups).toHaveLength(0);

    agent.setStatus('idle');
    await new Promise(r => setTimeout(r, 80));

    // Plugin waited for idle and queued exactly 1 synthetic persistent-mode followup without throwing
    expect(agent.followups).toHaveLength(1);
    expect(agent.followups[0]!.source).toMatchObject({
      kind: 'persistent-mode',
      reason: 'continuation',
    });
  });

  it('validates package.json against real @deepseek-ai/dsh-client-modules parseDshClient & client bundle loader protocol', async () => {
    const pkgPath = resolve(process.cwd(), 'package.json');
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
      name: string;
      exports: Record<string, unknown>;
      dsh: { bundle: { patch: string }; client: unknown };
    };

    // 1. Validate dsh.client manifest with DSH's own real validator
    const parsedClient = parseDshClient(pkg.name, pkg.dsh.client);
    expect(parsedClient).toBeDefined();
    expect(parsedClient?.platform).toBe('web');
    expect(parsedClient?.inject).toContain('@deepseek-ai/dsh-client-ui-conversation');
    expect(parsedClient?.inject).toContain('@deepseek-ai/dsh-client-ui-settings');

    // 2. Validate built client bundle executes cleanly inside window.__ModuleLoader__.load
    const clientBundlePath = resolve(process.cwd(), 'dist/client/index.js');
    const code = readFileSync(clientBundlePath, 'utf8');
    let registered: { id: string; factory: (req: (id: string) => unknown) => Record<string, unknown> } | undefined;

    const sandbox = {
      window: {
        __ModuleLoader__: {
          load(entry: { id: string; factory: (req: (id: string) => unknown) => Record<string, unknown> }) {
            registered = entry;
          },
        },
      },
      globalThis: {} as Record<string, unknown>,
    };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(code, sandbox);

    expect(pkg.name).toBe('dsh-astra-persistent');
    expect(registered).toBeDefined();
    expect(registered?.id).toBe(pkg.name);

    const moduleTable: Record<string, unknown> = {
      react: React,
      'react-dom': ReactDOM,
      'react/jsx-runtime': ReactJsxRuntime,
      '@deepseek-ai/dsh-client-ui-primitives': {
        Button: () => null,
        Switch: () => null,
        Menu: () => null,
        IconChevronDownOutlineRegular: () => null,
      },
    };
    const exportsObj = registered!.factory((spec) => {
      if (!(spec in moduleTable)) {
        throw new Error(`Unexpected browser require specifier: ${spec}`);
      }
      return moduleTable[spec];
    });

    expect(exportsObj.inject).toEqual(['slots']);
    expect(typeof exportsObj.apply).toBe('function');

    // Verify apply(ctx) wires embedded conversation.input.model (priority -100),
    // dock, integrated auto-reasoning settings, and persistent-mode settings cleanly
    const registeredSlots: Array<{ name: string; id?: string; priority?: number }> = [];
    const slotsApi = {
      inject: (_slotName: string, fn: () => unknown) => {
        fn();
      },
      register: vi.fn((opts: { name: string; id?: string; priority?: number }) => {
        registeredSlots.push({ name: opts.name, id: opts.id, priority: opts.priority });
        return vi.fn();
      }),
    };
    const mockClientCtx = {
      effect: vi.fn(),
      get: () => undefined,
      configForms: { describe: () => ({ subscribe: () => () => {}, getSnapshot: () => ({}), ensure: () => {}, acceptView: () => {} }) },
      remote: { settings: { mutate: vi.fn(), describe: vi.fn() } },
      inject: (_deps: string[], fn: (scope: unknown) => void) => {
        fn(mockClientCtx);
      },
      slots: slotsApi,
    };
    (exportsObj.apply as (c: unknown) => void)(mockClientCtx);
    expect(registeredSlots).toEqual([
      { name: 'conversation.input.model', id: undefined, priority: -100 },
      { name: 'settings.section', id: 'reasoning', priority: undefined },
      { name: 'conversation.input.dock', id: 'persistent-mode', priority: undefined },
      { name: 'settings.section', id: 'persistent-mode', priority: undefined },
      { name: 'settings.section.icon', id: 'persistent-mode', priority: undefined },
    ]);

    // Verify integrated auto-reasoning host entry builds & exports expected Cordis shape
    const arHost = await import('../../dist/auto-reasoning/index.js');
    expect(arHost.name).toBe('auto-reasoning');
    expect(typeof arHost.apply).toBe('function');
    expect(typeof arHost.assembleProviders).toBe('function');
    const changes = arHost.assembleProviders(
      { a12: { api: 'openai-responses', models: [{ id: 'gpt-6-astra' }] } },
      [],
      'medium',
    ) as Array<{ route: string; profile: { reasoning?: string; models: Array<{ reasoningEfforts?: Record<string, unknown> }> } }>;
    expect(changes).toHaveLength(1);
    expect(changes[0]!.profile.reasoning).toBe('medium');
    expect(changes[0]!.profile.models[0]!.reasoningEfforts).toBeTruthy();

    // 3. Validate default Config schema accepts omitted optional fields (matching cordis.patch.yml)
    const validated = plugin.Config['~standard'].validate({
      defaultDurationMinutes: 60,
      maxDurationMinutes: 1440,
      maxTurns: 40,
      requireSelfAudit: true,
    });
    expect('issues' in validated && validated.issues).toBeFalsy();
  });
});
