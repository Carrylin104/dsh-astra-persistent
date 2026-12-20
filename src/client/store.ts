/**
 * Client-side reactive store for Persistent Mode.
 * Syncs with `/api/plugins/persistent-mode` over REST + EventSource SSE,
 * manages a shared 1-second local countdown tick, and optionally triggers
 * desktop notifications on terminal or blocking transitions.
 */

import { useEffect, useSyncExternalStore } from 'react';
import {
  DEFAULT_PERSISTENT_CONFIG,
  isActivePersistentStatus,
  type ArmPersistentInput,
  type CompactSessionResult,
  type ExtendPersistentInput,
  type PersistentPluginConfig,
  type PersistentSessionState,
  type PersistentSseEvent,
  type StartPersistentInput,
} from '../shared/types.ts';
import { detectBrowserLocale, translate, type PersistentLocale } from '../shared/i18n.ts';

export interface PersistentClientStoreOptions {
  readonly baseUrl?: string;
  readonly fetchImpl?: typeof fetch;
  readonly enableSse?: boolean;
  readonly getLocale?: () => PersistentLocale;
}

function makeInactive(sessionId: string, config: PersistentPluginConfig): PersistentSessionState {
  return {
    sessionId,
    goal: '',
    status: 'inactive',
    phase: 'planning',
    budgetMs: config.defaultDurationMinutes * 60_000,
    totalPausedMs: 0,
    turnCount: 0,
    maxTurns: config.maxTurns,
    requireSelfAudit: config.requireSelfAudit,
    auditRequested: false,
    checkpoints: [],
    steeringHistory: [],
    consecutiveErrors: 0,
    stagnationCount: 0,
    updatedAt: 0,
  };
}

export class PersistentClientStore {
  private readonly baseUrl: string;
  private readonly fetchFn: typeof fetch;
  private readonly enableSse: boolean;
  private readonly getLocale: () => PersistentLocale;

  private config: PersistentPluginConfig = { ...DEFAULT_PERSISTENT_CONFIG };
  private readonly sessions = new Map<string, PersistentSessionState>();
  private readonly fetchedSessions = new Set<string>();
  private activeSessionsCache: PersistentSessionState[] = [];
  private configLoaded = false;
  private serverOffsetMs = 0;

  private readonly listeners = new Set<() => void>();
  private eventSource: EventSource | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private disposed = false;

  // Shared 1-second clock tick for smooth countdown rendering
  private tickNow = Date.now();
  private tickTimer: ReturnType<typeof setInterval> | null = null;
  private readonly tickListeners = new Set<() => void>();

  constructor(options: PersistentClientStoreOptions = {}) {
    this.baseUrl = (options.baseUrl ?? '/api/plugins/persistent-mode').replace(/\/$/, '');
    this.fetchFn = options.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
    this.enableSse = options.enableSse ?? (typeof EventSource !== 'undefined');
    this.getLocale = options.getLocale ?? (() => detectBrowserLocale());

    if (this.enableSse) {
      this.connectSse();
    }
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  subscribeTick = (listener: () => void): (() => void) => {
    this.tickListeners.add(listener);
    this.ensureTickTimer();
    return () => {
      this.tickListeners.delete(listener);
      if (this.tickListeners.size === 0 && this.tickTimer !== null) {
        clearInterval(this.tickTimer);
        this.tickTimer = null;
      }
    };
  };

  getAdjustedNow = (): number => this.tickNow + this.serverOffsetMs;

  getConfigSnapshot = (): PersistentPluginConfig => this.config;

  getActiveSessionsSnapshot = (): PersistentSessionState[] => this.activeSessionsCache;

  getSessionSnapshot = (sessionId: string): PersistentSessionState => {
    const existing = this.sessions.get(sessionId);
    if (existing) return existing;
    const fallback = makeInactive(sessionId, this.config);
    this.sessions.set(sessionId, fallback);
    return fallback;
  };

  ensureSessionLoaded(sessionId: string): void {
    if (!sessionId || this.fetchedSessions.has(sessionId) || this.disposed) return;
    this.fetchedSessions.add(sessionId);
    void this.fetchSession(sessionId);
  }

  ensureConfigLoaded(): void {
    if (this.configLoaded || this.disposed) return;
    this.configLoaded = true;
    void this.fetchConfig();
  }

  async fetchConfig(): Promise<PersistentPluginConfig> {
    try {
      const res = await this.fetchFn(`${this.baseUrl}/config`, { credentials: 'same-origin' });
      if (!res.ok) return this.config;
      const data = (await res.json()) as { config?: PersistentPluginConfig; serverTime?: number };
      if (typeof data.serverTime === 'number') {
        this.serverOffsetMs = data.serverTime - Date.now();
      }
      if (data.config) {
        this.config = data.config;
        this.emit();
      }
    } catch {
      // ignore transient offline state
    }
    return this.config;
  }

  async fetchSession(sessionId: string): Promise<PersistentSessionState> {
    try {
      const res = await this.fetchFn(
        `${this.baseUrl}/sessions/${encodeURIComponent(sessionId)}`,
        { credentials: 'same-origin' },
      );
      if (!res.ok) return this.getSessionSnapshot(sessionId);
      const data = (await res.json()) as { state?: PersistentSessionState; serverTime?: number };
      if (typeof data.serverTime === 'number') {
        this.serverOffsetMs = data.serverTime - Date.now();
      }
      if (data.state) {
        this.applySessionState(data.state, false);
      }
    } catch {
      // ignore transient offline state
    }
    return this.getSessionSnapshot(sessionId);
  }

  async fetchActiveSessions(): Promise<PersistentSessionState[]> {
    try {
      const res = await this.fetchFn(`${this.baseUrl}/sessions?active=true`, {
        credentials: 'same-origin',
      });
      if (!res.ok) return this.activeSessionsCache;
      const data = (await res.json()) as { sessions?: PersistentSessionState[]; serverTime?: number };
      if (typeof data.serverTime === 'number') {
        this.serverOffsetMs = data.serverTime - Date.now();
      }
      if (Array.isArray(data.sessions)) {
        for (const s of data.sessions) {
          this.sessions.set(s.sessionId, s);
        }
        this.rebuildActiveCache();
        this.emit();
      }
    } catch {
      // ignore transient offline state
    }
    return this.activeSessionsCache;
  }

  async arm(sessionId: string, input: ArmPersistentInput = {}): Promise<PersistentSessionState> {
    return this.postSessionAction(sessionId, 'arm', input);
  }

  async start(sessionId: string, input: StartPersistentInput = {}): Promise<PersistentSessionState> {
    return this.postSessionAction(sessionId, 'start', input);
  }

  async pause(sessionId: string, abortTurn = false): Promise<PersistentSessionState> {
    return this.postSessionAction(sessionId, 'pause', { abortTurn });
  }

  async resume(sessionId: string, wake = true): Promise<PersistentSessionState> {
    return this.postSessionAction(sessionId, 'resume', { wake });
  }

  async extend(sessionId: string, input: ExtendPersistentInput): Promise<PersistentSessionState> {
    return this.postSessionAction(sessionId, 'extend', input);
  }

  async steer(sessionId: string, instruction: string): Promise<PersistentSessionState> {
    return this.postSessionAction(sessionId, 'steer', { instruction, dispatch: true });
  }

  async stop(sessionId: string, abortTurn = false): Promise<PersistentSessionState> {
    return this.postSessionAction(sessionId, 'stop', { abortTurn });
  }

  async dismiss(sessionId: string): Promise<PersistentSessionState> {
    return this.postSessionAction(sessionId, 'dismiss', {});
  }

  async setUltra(sessionId: string, enabled: boolean, effort?: string): Promise<PersistentSessionState> {
    return this.postSessionAction(sessionId, 'ultra', {
      enabled,
      ...(effort !== undefined ? { effort } : {}),
    });
  }

  async compactSession(sessionId: string): Promise<CompactSessionResult> {
    const res = await this.fetchFn(
      `${this.baseUrl}/sessions/${encodeURIComponent(sessionId)}/compact`,
      {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      },
    );
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error ?? `Context compaction failed (${res.status})`);
    }
    return (await res.json()) as CompactSessionResult;
  }

  async saveConfig(patch: Partial<PersistentPluginConfig> & { reset?: boolean }): Promise<PersistentPluginConfig> {
    const res = await this.fetchFn(`${this.baseUrl}/config`, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error ?? `Failed to update config (${res.status})`);
    }
    const data = (await res.json()) as { config: PersistentPluginConfig; serverTime?: number };
    if (typeof data.serverTime === 'number') {
      this.serverOffsetMs = data.serverTime - Date.now();
    }
    this.config = data.config;
    this.emit();
    return this.config;
  }

  /** Direct state injection helper useful for tests. */
  hydrateForTest(state: PersistentSessionState, config?: PersistentPluginConfig): void {
    if (config) this.config = config;
    this.fetchedSessions.add(state.sessionId);
    this.applySessionState(state, false);
  }

  dispose(): void {
    this.disposed = true;
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.tickTimer !== null) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    this.listeners.clear();
    this.tickListeners.clear();
  }

  private async postSessionAction(
    sessionId: string,
    action: string,
    body: unknown,
  ): Promise<PersistentSessionState> {
    const res = await this.fetchFn(
      `${this.baseUrl}/sessions/${encodeURIComponent(sessionId)}/${action}`,
      {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    );
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error ?? `Persistent action "${action}" failed (${res.status})`);
    }
    const data = (await res.json()) as { state: PersistentSessionState; serverTime?: number };
    if (typeof data.serverTime === 'number') {
      this.serverOffsetMs = data.serverTime - Date.now();
    }
    this.applySessionState(data.state, false);
    return data.state;
  }

  private applySessionState(next: PersistentSessionState, allowNotify: boolean): void {
    const prev = this.sessions.get(next.sessionId);
    this.sessions.set(next.sessionId, next);
    this.rebuildActiveCache();
    this.emit();

    if (allowNotify && prev && prev.status !== next.status) {
      this.maybeNotifyTransition(prev.status, next);
    }
  }

  private maybeNotifyTransition(prevStatus: string, next: PersistentSessionState): void {
    if (!this.config.enableBrowserNotifications) return;
    if (prevStatus !== 'running' && prevStatus !== 'recovering') return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

    const locale = this.getLocale();
    if (next.status === 'completed') {
      new Notification(translate(locale, 'notify.completedTitle'), {
        body: next.finalReport?.summary ?? next.goal,
      });
    } else if (next.status === 'paused_need_input') {
      new Notification(translate(locale, 'notify.needInputTitle'), {
        body: next.pendingInput?.question ?? next.goal,
      });
    } else if (next.status === 'stopped_budget' || next.status === 'stopped_circuit_breaker') {
      new Notification(translate(locale, 'notify.stoppedTitle'), {
        body: next.stopReason ?? next.goal,
      });
    }
  }

  private rebuildActiveCache(): void {
    this.activeSessionsCache = [...this.sessions.values()]
      .filter(s => isActivePersistentStatus(s.status))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }

  private connectSse(): void {
    if (this.disposed || typeof EventSource === 'undefined') return;
    try {
      const es = new EventSource(`${this.baseUrl}/events`, { withCredentials: true });
      this.eventSource = es;

      es.onopen = () => {
        this.reconnectAttempt = 0;
      };

      es.onmessage = (event) => {
        if (this.disposed) return;
        try {
          const parsed = JSON.parse(event.data as string) as PersistentSseEvent;
          if (typeof parsed.serverTime === 'number') {
            this.serverOffsetMs = parsed.serverTime - Date.now();
          }
          if (parsed.type === 'config') {
            this.config = parsed.config;
            this.configLoaded = true;
            this.emit();
          } else if (parsed.type === 'state') {
            this.fetchedSessions.add(parsed.sessionId);
            this.applySessionState(parsed.state, true);
          }
        } catch {
          // ignore malformed SSE chunk
        }
      };

      es.onerror = () => {
        es.close();
        if (this.eventSource === es) {
          this.eventSource = null;
        }
        if (this.disposed) return;
        const delay = Math.min(30_000, 1500 * Math.pow(2, this.reconnectAttempt));
        this.reconnectAttempt += 1;
        this.reconnectTimer = setTimeout(() => {
          this.reconnectTimer = null;
          this.connectSse();
        }, delay);
      };
    } catch {
      // EventSource not supported in this runtime
    }
  }

  private ensureTickTimer(): void {
    if (this.tickTimer !== null || this.disposed) return;
    this.tickNow = Date.now();
    this.tickTimer = setInterval(() => {
      this.tickNow = Date.now();
      for (const listener of this.tickListeners) {
        listener();
      }
    }, 1000);
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export function usePersistentSession(
  store: PersistentClientStore,
  sessionId: string,
): PersistentSessionState {
  useEffect(() => {
    store.ensureConfigLoaded();
    store.ensureSessionLoaded(sessionId);
  }, [store, sessionId]);

  return useSyncExternalStore(
    store.subscribe,
    () => store.getSessionSnapshot(sessionId),
    () => store.getSessionSnapshot(sessionId),
  );
}

export function usePersistentConfig(store: PersistentClientStore): PersistentPluginConfig {
  useEffect(() => {
    store.ensureConfigLoaded();
  }, [store]);

  return useSyncExternalStore(
    store.subscribe,
    store.getConfigSnapshot,
    store.getConfigSnapshot,
  );
}

export function useActivePersistentSessions(store: PersistentClientStore): PersistentSessionState[] {
  useEffect(() => {
    void store.fetchActiveSessions();
  }, [store]);

  return useSyncExternalStore(
    store.subscribe,
    store.getActiveSessionsSnapshot,
    store.getActiveSessionsSnapshot,
  );
}

export function useLiveNow(store: PersistentClientStore, active: boolean): number {
  const subscribe = active ? store.subscribeTick : noopSubscribe;
  return useSyncExternalStore(subscribe, store.getAdjustedNow, store.getAdjustedNow);
}

function noopSubscribe(): () => void {
  return () => {};
}
