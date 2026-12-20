import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AstraModelEffortSeat } from '../../src/client/components/AstraModelEffortSeat.tsx';
import { PersistentSettingsSection } from '../../src/client/components/PersistentSettingsSection.tsx';
import { PersistentStatusDock } from '../../src/client/components/PersistentStatusDock.tsx';
import { PersistentTogglePill } from '../../src/client/components/PersistentTogglePill.tsx';
import {
  createSessionContextBridge,
  formatCompactTokens,
} from '../../src/client/context-bridge.ts';
import {
  createSessionModelBridge,
  inferMainstreamEfforts,
  resolveUltraEffortId,
} from '../../src/client/model-efforts.ts';
import { PersistentClientStore } from '../../src/client/store.ts';
import { PERSISTENT_MODE_CSS } from '../../src/client/styles.ts';
import { DEFAULT_PERSISTENT_CONFIG, type PersistentSessionState } from '../../src/shared/types.ts';

function makeState(overrides: Partial<PersistentSessionState> = {}): PersistentSessionState {
  const now = Date.now();
  return {
    sessionId: 'sess-ui-1',
    goal: 'Refactor authentication pipeline',
    status: 'running',
    phase: 'working',
    budgetMs: 60 * 60_000,
    startedAt: now - 10 * 60_000,
    deadlineAt: now + 50 * 60_000,
    totalPausedMs: 0,
    turnCount: 3,
    maxTurns: 40,
    requireSelfAudit: true,
    auditRequested: false,
    checkpoints: [
      {
        id: 'cp-1',
        turn: 2,
        timestamp: now - 2 * 60_000,
        summary: 'Implemented token rotation tests',
        completedItems: ['Rotation tests'],
        nextSteps: ['Verify middleware'],
        verificationStatus: 'passing',
      },
    ],
    steeringHistory: [],
    consecutiveErrors: 0,
    stagnationCount: 0,
    updatedAt: now,
    ...overrides,
  };
}

describe('Persistent Mode Web UI components', () => {
  afterEach(() => {
    cleanup();
  });

  it('PersistentTogglePill opens portal popover, selects 2h preset, and arms persistent mode', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/arm') && init?.method === 'POST') {
        const body = JSON.parse(String(init.body)) as { durationMinutes: number; maxTurns: number };
        return new Response(JSON.stringify({
          state: makeState({
            status: 'armed',
            goal: '',
            budgetMs: body.durationMinutes * 60_000,
            maxTurns: body.maxTurns,
            startedAt: undefined,
            deadlineAt: undefined,
          }),
          serverTime: Date.now(),
        }), { status: 200 });
      }
      return new Response(JSON.stringify({
        config: DEFAULT_PERSISTENT_CONFIG,
        state: makeState({ status: 'inactive', goal: '' }),
        serverTime: Date.now(),
      }), { status: 200 });
    });

    const store = new PersistentClientStore({
      fetchImpl: fetchMock as unknown as typeof fetch,
      enableSse: false,
    });
    store.hydrateForTest(makeState({ status: 'inactive', goal: '' }));

    render(<PersistentTogglePill sessionId="sess-ui-1" store={store} locale="en" />);

    const toggle = screen.getByRole('button');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');

    // Open Astra portal popover
    fireEvent.click(toggle);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeTruthy();

    // Open budget tuning drawer (`⚡`), select 2h preset, and click Enable
    const tuneBtn = dialog.querySelector('[data-persistent-tune-btn]') as HTMLButtonElement;
    expect(tuneBtn).toBeTruthy();
    fireEvent.click(tuneBtn);
    fireEvent.click(screen.getByText('2h'));
    fireEvent.click(screen.getByText(/Enable Persistent Mode/i));

    await waitFor(() => {
      expect(store.getSessionSnapshot('sess-ui-1').status).toBe('armed');
      expect(store.getSessionSnapshot('sess-ui-1').budgetMs).toBe(120 * 60_000);
    });
    store.dispose();
  });

  it('Astra slider integrates mainstream model efforts, switches effort/model, and engages Persistent via ∞ orb', async () => {
    const selectedCalls: Array<{ provider: string; model: string; reasoningEffort?: string }> = [];
    let current = { provider: 'openai', model: 'gpt-6.3-astra', reasoningEffort: 'medium' };
    const listeners = new Set<() => void>();

    const mockDirectory = {
      store: {
        getSnapshot: () => ({
          status: 'ready',
          current,
          groups: [
            {
              id: 'openai',
              name: 'OpenAI',
              models: [
                {
                  id: 'gpt-6.3-astra',
                  name: 'GPT-6.3 Astra',
                  reasoning: {
                    defaultEffort: 'medium',
                    efforts: [
                      { id: 'low' },
                      { id: 'medium' },
                      { id: 'high' },
                      { id: 'xhigh' },
                      { id: 'max' },
                    ],
                  },
                },
              ],
            },
            {
              id: 'deepseek',
              name: 'DeepSeek',
              models: [
                {
                  id: 'deepseek-v4-pro',
                  name: 'DeepSeek V4 Pro',
                  reasoning: {
                    defaultEffort: 'high',
                    efforts: [{ id: 'off' }, { id: 'low' }, { id: 'high' }, { id: 'max' }],
                  },
                },
              ],
            },
          ],
        }),
        subscribe: (fn: () => void) => {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
      },
      load: vi.fn(async () => {}),
      select: vi.fn(async (sel: { provider: string; model: string; reasoningEffort?: string }) => {
        selectedCalls.push(sel);
        current = {
          provider: sel.provider,
          model: sel.model,
          reasoningEffort: sel.reasoningEffort ?? 'high',
        };
        for (const fn of listeners) fn();
        return true;
      }),
    };

    const bridge = createSessionModelBridge(mockDirectory, true, () => 'zh');

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/arm') && init?.method === 'POST') {
        return new Response(JSON.stringify({
          state: makeState({ status: 'armed', goal: '', budgetMs: 60 * 60_000, startedAt: undefined, deadlineAt: undefined }),
          serverTime: Date.now(),
        }), { status: 200 });
      }
      return new Response(JSON.stringify({
        config: DEFAULT_PERSISTENT_CONFIG,
        state: makeState({ status: 'inactive', goal: '' }),
        serverTime: Date.now(),
      }), { status: 200 });
    });

    const store = new PersistentClientStore({
      fetchImpl: fetchMock as unknown as typeof fetch,
      enableSse: false,
    });
    store.hydrateForTest(makeState({ status: 'inactive', goal: '' }));

    render(
      <PersistentTogglePill
        sessionId="sess-ui-1"
        store={store}
        locale="zh"
        modelBridge={bridge}
      />,
    );

    fireEvent.click(screen.getByRole('button'));
    const dialog = screen.getByRole('dialog');
    expect(dialog.querySelector('[data-persistent-header-title]')?.textContent).toBe('Medium');
    expect(dialog.querySelector('[data-persistent-subtitle]')?.textContent).toContain('GPT-6.3 Astra');

    // Step effort up via ArrowRight on slider
    const slider = dialog.querySelector('[data-persistent-slider]') as HTMLElement;
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(selectedCalls).toContainEqual({
        provider: 'openai',
        model: 'gpt-6.3-astra',
        reasoningEffort: 'high',
      });
    });

    // Engage Persistent via ∞ orb keyboard/synthetic click
    const orb = dialog.querySelector('[data-persistent-orb]') as HTMLButtonElement;
    fireEvent.click(orb, { detail: 0 });
    await waitFor(() => {
      expect(store.getSessionSnapshot('sess-ui-1').status).toBe('armed');
      expect(dialog.querySelector('[data-persistent-header-title]')?.textContent).toBe('Persistent');
    });

    // Open inline model switcher and switch to DeepSeek V4 Pro
    fireEvent.click(dialog.querySelector('[data-persistent-subtitle]') as HTMLButtonElement);
    expect(dialog.querySelector('[data-persistent-model-drawer]')).toBeTruthy();
    fireEvent.click(screen.getByText('DeepSeek V4 Pro'));
    await waitFor(() => {
      expect(selectedCalls.some(c => c.model === 'deepseek-v4-pro')).toBe(true);
    });

    // Verify mainstream fallback profiles cover major model families
    expect(inferMainstreamEfforts('claude-opus-5.5', 'zh')?.efforts.map(e => e.id)).toContain('xhigh');
    expect(inferMainstreamEfforts('deepseek-v4-pro', 'zh')?.efforts.map(e => e.id)).toEqual(['off', 'low', 'high', 'max']);
    expect(inferMainstreamEfforts('deepseek-flash', 'zh')?.efforts.map(e => e.id)).toEqual(['off', 'low', 'high', 'max']);
    expect(inferMainstreamEfforts('gemini-4-neon', 'zh')?.efforts.map(e => e.id)).toContain('xhigh');
    expect(inferMainstreamEfforts('qwen4-max', 'zh')?.efforts.map(e => e.id)).toContain('xhigh');
    expect(inferMainstreamEfforts('glm-5.4', 'zh')?.efforts.map(e => e.id)).toContain('max');
    expect(inferMainstreamEfforts('grok-4.7', 'zh')?.efforts.map(e => e.id)).toContain('xhigh');

    // Verify deepseek-account / deepseek-official preserve all 4 efforts including `off`
    const dsBridge = createSessionModelBridge({
      store: {
        getSnapshot: () => ({
          status: 'ready',
          current: { provider: 'deepseek-account', model: 'deepseek-v4.1-flash', reasoningEffort: 'high' },
          groups: [
            {
              id: 'deepseek-account',
              name: 'DeepSeek',
              models: [
                {
                  id: 'deepseek-v4.1-flash',
                  name: 'DeepSeek V4.1 Flash',
                  reasoning: {
                    defaultEffort: 'high',
                    efforts: [{ id: 'off' }, { id: 'low' }, { id: 'high' }, { id: 'max' }],
                  },
                },
              ],
            },
          ],
        }),
        subscribe: () => () => {},
      },
      load: async () => {},
      select: async () => true,
    }, true, () => 'zh');
    expect(dsBridge.getSnapshot().activeChoice?.efforts).toEqual([
      { id: 'off', label: 'Off' },
      { id: 'low', label: 'Low' },
      { id: 'high', label: 'High' },
      { id: 'max', label: 'Max' },
    ]);

    store.dispose();
  });

  it('PersistentStatusDock renders nothing when inactive, expands checkpoint drawer, and handles need-input option chips', () => {
    const store = new PersistentClientStore({
      fetchImpl: vi.fn(async () => new Response('{}', { status: 200 })) as unknown as typeof fetch,
      enableSse: false,
    });

    // Inactive -> renders nothing
    store.hydrateForTest(makeState({ status: 'inactive' }));
    const { rerender, container } = render(
      <PersistentStatusDock sessionId="sess-ui-1" store={store} locale="en" />,
    );
    expect(container.innerHTML).toBe('');

    // Running -> displays badge, phase, turn count, checkpoint summary, and expandable drawer
    store.hydrateForTest(makeState({ status: 'running', phase: 'working' }));
    rerender(<PersistentStatusDock sessionId="sess-ui-1" store={store} locale="en" />);
    expect(screen.getByText(/Turn 3\/40/i)).toBeTruthy();
    expect(screen.getByText(/Implemented token rotation tests/i)).toBeTruthy();

    fireEvent.click(screen.getByText('Details'));
    expect(screen.getByText(/Refactor authentication pipeline/i)).toBeTruthy();

    // Paused for need_input -> renders question & clickable option chips
    const onSelectOption = vi.fn();
    store.hydrateForTest(makeState({
      status: 'paused_need_input',
      pendingInput: {
        question: 'Use PostgreSQL or SQLite?',
        context: 'Both drivers are installed',
        options: ['PostgreSQL', 'SQLite'],
        requestedAt: Date.now(),
      },
    }));
    rerender(
      <PersistentStatusDock
        sessionId="sess-ui-1"
        store={store}
        locale="en"
        onSelectOption={onSelectOption}
      />,
    );
    expect(screen.getByText('Use PostgreSQL or SQLite?')).toBeTruthy();
    fireEvent.click(screen.getByText('PostgreSQL'));
    expect(onSelectOption).toHaveBeenCalledWith('PostgreSQL');

    store.dispose();
  });

  it('PersistentSettingsSection saves updated config and lists active sessions', async () => {
    const savedConfigs: unknown[] = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/config') && init?.method === 'PUT') {
        const patch = JSON.parse(String(init.body));
        savedConfigs.push(patch);
        return new Response(JSON.stringify({
          config: { ...DEFAULT_PERSISTENT_CONFIG, ...patch },
          serverTime: Date.now(),
        }), { status: 200 });
      }
      if (url.includes('/sessions?active=true')) {
        return new Response(JSON.stringify({
          sessions: [makeState()],
          serverTime: Date.now(),
        }), { status: 200 });
      }
      return new Response(JSON.stringify({
        config: DEFAULT_PERSISTENT_CONFIG,
        serverTime: Date.now(),
      }), { status: 200 });
    });

    const store = new PersistentClientStore({
      fetchImpl: fetchMock as unknown as typeof fetch,
      enableSse: false,
    });

    render(<PersistentSettingsSection store={store} locale="en" />);

    await waitFor(() => {
      expect(screen.getByText('Refactor authentication pipeline')).toBeTruthy();
    });

    fireEvent.click(screen.getByText('Save Settings'));
    await waitFor(() => {
      expect(savedConfigs).toHaveLength(1);
    });

    store.dispose();
  });

  it('AstraModelEffortSeat embeds [Model] [Effort] inline, opens theme-following slider, and morphs pill on Persistent Mode', async () => {
    const selectedCalls: Array<{ provider: string; model: string; reasoningEffort?: string }> = [];
    let current = { provider: 'a12', model: 'gpt-6-astra', reasoningEffort: 'medium' };
    const listeners = new Set<() => void>();

    const mockDirectory = {
      store: {
        getSnapshot: () => ({
          status: 'ready',
          current,
          groups: [
            {
              id: 'a12',
              name: 'A12',
              models: [
                {
                  id: 'gpt-6-astra',
                  name: 'GPT-6 Astra',
                  reasoning: {
                    defaultEffort: 'medium',
                    efforts: [
                      { id: 'low', name: 'Low' },
                      { id: 'medium', name: 'Medium' },
                      { id: 'high', name: 'High' },
                      { id: 'xhigh', name: 'Extra High' },
                      { id: 'max', name: 'Max' },
                    ],
                  },
                },
                {
                  id: 'claude-opus-5.5',
                  name: 'Claude Opus 5.5',
                  reasoning: {
                    defaultEffort: 'high',
                    efforts: [
                      { id: 'off', name: 'Off' },
                      { id: 'low', name: 'Low' },
                      { id: 'medium', name: 'Medium' },
                      { id: 'high', name: 'High' },
                      { id: 'max', name: 'Max' },
                    ],
                  },
                },
              ],
            },
          ],
        }),
        subscribe: (fn: () => void) => {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
      },
      load: vi.fn(async () => {}),
      select: vi.fn(async (sel: { provider: string; model: string; reasoningEffort?: string }) => {
        selectedCalls.push(sel);
        current = {
          provider: sel.provider,
          model: sel.model,
          reasoningEffort: sel.reasoningEffort ?? 'medium',
        };
        for (const fn of listeners) fn();
        return true;
      }),
    };

    const bridge = createSessionModelBridge(mockDirectory, true, () => 'en');
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).endsWith('/arm') && init?.method === 'POST') {
        return new Response(JSON.stringify({
          state: makeState({ status: 'armed', goal: '', budgetMs: 60 * 60_000, startedAt: undefined, deadlineAt: undefined }),
          serverTime: Date.now(),
        }), { status: 200 });
      }
      return new Response(JSON.stringify({
        config: DEFAULT_PERSISTENT_CONFIG,
        state: makeState({ status: 'inactive', goal: '' }),
        serverTime: Date.now(),
      }), { status: 200 });
    });

    const store = new PersistentClientStore({
      fetchImpl: fetchMock as unknown as typeof fetch,
      enableSse: false,
    });
    store.hydrateForTest(makeState({ status: 'inactive', goal: '' }));

    const { container } = render(
      <AstraModelEffortSeat
        sessionId="sess-ui-1"
        store={store}
        locale="en"
        modelBridge={bridge}
      />,
    );

    // Inline model button + inline effort pill right beside it
    const modelBtn = container.querySelector('[data-astra-model-trigger]') as HTMLButtonElement;
    const effortBtn = container.querySelector('[data-astra-effort-trigger]') as HTMLButtonElement;
    expect(modelBtn.textContent).toContain('GPT-6 Astra');
    expect(effortBtn.textContent).toBe('Medium');

    // Clicking model button opens model picker menu and switches model
    fireEvent.click(modelBtn);
    const modelMenu = document.querySelector('[data-astra-model-menu]') as HTMLElement;
    expect(modelMenu).toBeTruthy();
    fireEvent.click(screen.getByText('Claude Opus 5.5'));
    await waitFor(() => {
      expect(selectedCalls.some(c => c.model === 'claude-opus-5.5')).toBe(true);
    });

    // Clicking effort pill opens the Astra metaball slider right above it
    fireEvent.click(effortBtn);
    const dialog = screen.getByRole('dialog');
    expect(dialog.querySelector('[data-persistent-slider]')).toBeTruthy();

    // Engaging Persistent Mode morphs the inline effort pill into `∞ Armed · 1h`
    const orb = dialog.querySelector('[data-persistent-orb]') as HTMLButtonElement;
    fireEvent.click(orb, { detail: 0 });
    await waitFor(() => {
      expect(effortBtn.textContent).toContain('∞');
      expect(effortBtn.className).toContain('dsh-astra-effort-pill--active');
    });

    // Theme-following CSS: card surface uses DSH theme variables instead of hardcoded black
    expect(PERSISTENT_MODE_CSS).toContain('--dsw-specific-menu');
    expect(PERSISTENT_MODE_CSS).toContain('.dark .dsh-astra-track');
    expect(PERSISTENT_MODE_CSS).toContain('corner-shape: round');

    store.dispose();
  });

  it('Ultra stop elevates reasoning effort to xhigh (or max fallback) and toggles Ultra subagent mode', async () => {
    expect(resolveUltraEffortId([
      { id: 'low', label: 'Low' },
      { id: 'medium', label: 'Medium' },
      { id: 'high', label: 'High' },
      { id: 'xhigh', label: 'Extra High' },
      { id: 'max', label: 'Max' },
    ])).toBe('xhigh');
    expect(resolveUltraEffortId([
      { id: 'off', label: 'Off' },
      { id: 'low', label: 'Low' },
      { id: 'high', label: 'High' },
      { id: 'max', label: 'Max' },
    ])).toBe('max');
    // Custom effort override wins when supported; falls back cleanly if unsupported
    expect(resolveUltraEffortId([
      { id: 'off', label: 'Off' },
      { id: 'low', label: 'Low' },
      { id: 'high', label: 'High' },
      { id: 'max', label: 'Max' },
    ], 'high')).toBe('high');
    expect(resolveUltraEffortId([
      { id: 'off', label: 'Off' },
      { id: 'low', label: 'Low' },
      { id: 'high', label: 'High' },
      { id: 'max', label: 'Max' },
    ], 'xhigh')).toBe('max');

    const selectedCalls: Array<{ provider: string; model: string; reasoningEffort?: string }> = [];
    const ultraCalls: boolean[] = [];
    let current = { provider: 'a12', model: 'gpt-6-astra', reasoningEffort: 'max' };
    const listeners = new Set<() => void>();

    const mockDirectory = {
      store: {
        getSnapshot: () => ({
          status: 'ready',
          current,
          groups: [
            {
              id: 'a12',
              name: 'A12',
              models: [
                {
                  id: 'gpt-6-astra',
                  name: 'GPT-6 Astra',
                  reasoning: {
                    defaultEffort: 'medium',
                    efforts: [
                      { id: 'low' },
                      { id: 'medium' },
                      { id: 'high' },
                      { id: 'xhigh' },
                      { id: 'max' },
                    ],
                  },
                },
              ],
            },
          ],
        }),
        subscribe: (fn: () => void) => {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
      },
      load: vi.fn(async () => {}),
      select: vi.fn(async (sel: { provider: string; model: string; reasoningEffort?: string }) => {
        selectedCalls.push(sel);
        current = {
          provider: sel.provider,
          model: sel.model,
          reasoningEffort: sel.reasoningEffort ?? 'medium',
        };
        for (const fn of listeners) fn();
        return true;
      }),
    };

    const bridge = createSessionModelBridge(mockDirectory, true, () => 'en');
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).endsWith('/ultra') && init?.method === 'POST') {
        const body = JSON.parse(String(init.body)) as { enabled: boolean; effort?: string };
        ultraCalls.push(body.enabled);
        return new Response(JSON.stringify({
          state: makeState({
            status: 'inactive',
            goal: '',
            ultraMode: body.enabled,
            ultraEffort: body.effort && body.effort !== 'auto' ? body.effort : undefined,
          }),
          serverTime: Date.now(),
        }), { status: 200 });
      }
      return new Response(JSON.stringify({
        config: DEFAULT_PERSISTENT_CONFIG,
        state: makeState({ status: 'inactive', goal: '' }),
        serverTime: Date.now(),
      }), { status: 200 });
    });

    const store = new PersistentClientStore({
      fetchImpl: fetchMock as unknown as typeof fetch,
      enableSse: false,
    });
    store.hydrateForTest(makeState({ status: 'inactive', goal: '' }));

    const { container } = render(
      <AstraModelEffortSeat
        sessionId="sess-ui-1"
        store={store}
        locale="en"
        modelBridge={bridge}
      />,
    );

    const effortBtn = container.querySelector('[data-astra-effort-trigger]') as HTMLButtonElement;
    expect(effortBtn.textContent).toBe('Max');

    // Open slider and step right from Max -> Ultra
    fireEvent.click(effortBtn);
    const dialog = screen.getByRole('dialog');
    const slider = dialog.querySelector('[data-persistent-slider]') as HTMLElement;
    fireEvent.keyDown(slider, { key: 'ArrowRight' });

    await waitFor(() => {
      expect(selectedCalls).toContainEqual({
        provider: 'a12',
        model: 'gpt-6-astra',
        reasoningEffort: 'xhigh',
      });
      expect(ultraCalls).toContain(true);
      expect(effortBtn.textContent).toBe('Ultra');
      expect(effortBtn.getAttribute('data-effort-tier')).toBe('ultra');
      expect(dialog.querySelector('[data-persistent-header-title]')?.textContent).toBe('Ultra');
      expect(dialog.querySelector('[data-persistent-subtitle]')?.textContent).toContain('xhigh + Subagents');
      expect(dialog.querySelector('[data-ultra-effort-picker]')).toBeTruthy();
    });

    // Pick a custom Ultra effort (`High`) right from the inline Effort picker
    const picker = dialog.querySelector('[data-ultra-effort-picker]') as HTMLElement;
    const highChip = Array.from(picker.querySelectorAll('button')).find(b => b.textContent === 'High')!;
    fireEvent.click(highChip);
    await waitFor(() => {
      expect(selectedCalls).toContainEqual({
        provider: 'a12',
        model: 'gpt-6-astra',
        reasoningEffort: 'high',
      });
      expect(dialog.querySelector('[data-persistent-subtitle]')?.textContent).toContain('high + Subagents');
    });

    // Step left from Ultra -> Max disables Ultra mode cleanly
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    await waitFor(() => {
      expect(ultraCalls).toContain(false);
      expect(effortBtn.textContent).toBe('Max');
    });

    store.dispose();
  });

  it('AstraContextRing renders enriched context breakdown, KV cache hit rate, and one-click compact action', async () => {
    expect(formatCompactTokens(842)).toBe('842');
    expect(formatCompactTokens(31_240)).toBe('31.2K');
    expect(formatCompactTokens(128_000)).toBe('128K');
    expect(formatCompactTokens(1_420_000)).toBe('1.42M');

    const faces: Record<string, unknown> = {
      contextPressure: { projectedTokens: 31_200, pressureTokens: 30_800, contextWindow: 128_000 },
      contextBreakdown: { systemTokens: 4_200, toolsTokens: 8_100, messageTokens: 18_900 },
      tokenUsage: {
        uncachedInputTokens: 21_800,
        outputTokens: 18_400,
        cacheReadTokens: 120_500,
        cacheWriteTokens: 12_100,
      },
    };

    const ctxBridge = createSessionContextBridge({
      faceOf: (key: string) => ({
        getSnapshot: () => faces[key],
        subscribe: () => () => {},
      }),
    });

    const snap = ctxBridge.getSnapshot();
    expect(snap.percent).toBe(24);
    expect(snap.health).toBe('healthy');
    expect(snap.remainingTokens).toBe(96_800);
    expect(snap.usage?.cacheHitRate).toBeCloseTo(78, 0);
    // Structural snapshot caching returns identical reference
    expect(ctxBridge.getSnapshot()).toBe(snap);

    let compactCalled = false;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).endsWith('/compact') && init?.method === 'POST') {
        compactCalled = true;
        return new Response(JSON.stringify({
          ok: true,
          compacted: true,
          shadowedCount: 14,
          shadowedTokens: 42_300,
          message: 'Compacted 14 items (~42300 tokens)',
        }), { status: 200 });
      }
      return new Response(JSON.stringify({
        config: DEFAULT_PERSISTENT_CONFIG,
        state: makeState({ status: 'inactive', goal: '' }),
        serverTime: Date.now(),
      }), { status: 200 });
    });

    const store = new PersistentClientStore({
      fetchImpl: fetchMock as unknown as typeof fetch,
      enableSse: false,
    });
    store.hydrateForTest(makeState({ status: 'inactive', goal: '', ultraMode: true }));

    const { container } = render(
      <AstraModelEffortSeat
        sessionId="sess-ui-1"
        store={store}
        locale="zh"
        contextBridge={ctxBridge}
      />,
    );

    const ringBtn = container.querySelector('[data-astra-context-trigger]') as HTMLButtonElement;
    expect(ringBtn).toBeTruthy();
    expect(ringBtn.textContent).toContain('24%');

    // Open enriched context telemetry popover
    fireEvent.click(ringBtn);
    const pop = document.querySelector('[data-astra-context-popover]') as HTMLElement;
    expect(pop).toBeTruthy();
    expect(pop.textContent).toContain('24%');
    expect(pop.textContent).toContain('充裕');
    expect(pop.textContent).toContain('系统提示词');
    expect(pop.textContent).toContain('工具定义');
    expect(pop.textContent).toContain('对话消息');
    expect(pop.textContent).toContain('缓存命中率');
    expect(pop.textContent).toContain('Ultra');

    // Trigger one-click /compact
    const compactBtn = pop.querySelector('[data-astra-context-compact]') as HTMLButtonElement;
    fireEvent.click(compactBtn);
    await waitFor(() => {
      expect(compactCalled).toBe(true);
      expect(pop.textContent).toContain('已压缩 14 条历史');
    });

    store.dispose();
  });
});
