import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PersistentSettingsSection } from '../../src/client/components/PersistentSettingsSection.tsx';
import { PersistentStatusDock } from '../../src/client/components/PersistentStatusDock.tsx';
import { PersistentTogglePill } from '../../src/client/components/PersistentTogglePill.tsx';
import { PersistentClientStore } from '../../src/client/store.ts';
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

    // Open portal popover
    fireEvent.click(toggle);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeTruthy();

    // Select 2h preset and click Enable
    fireEvent.click(screen.getByText('2h'));
    fireEvent.click(screen.getByText(/Enable Persistent Mode/i));

    await waitFor(() => {
      expect(store.getSessionSnapshot('sess-ui-1').status).toBe('armed');
      expect(store.getSessionSnapshot('sess-ui-1').budgetMs).toBe(120 * 60_000);
    });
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
});
