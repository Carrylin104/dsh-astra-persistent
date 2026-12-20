import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import type { WebRoute, WebServer } from '@deepseek-ai/dsh-host-webserver';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { API_PREFIX, mountPersistentHttpBridge } from '../../src/server/http-bridge.ts';
import type { PersistentRuntimeController } from '../../src/server/loop-driver.ts';
import { PersistentModeService } from '../../src/server/service.ts';

interface MockResponse extends EventEmitter {
  statusCode: number;
  headers: Record<string, string | number>;
  chunks: string[];
  writableEnded: boolean;
  destroyed: boolean;
  writeHead(status: number, headers?: Record<string, string | number>): this;
  write(chunk: string | Buffer): boolean;
  end(chunk?: string | Buffer): this;
  json<T = unknown>(): T;
}

function createMockRequest(method: string, path: string, body?: unknown): IncomingMessage {
  const payload = body === undefined
    ? []
    : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8')];
  const req = Readable.from(payload) as unknown as IncomingMessage;
  req.method = method;
  req.url = path;
  req.headers = { 'content-type': 'application/json' };
  return req;
}

function createMockResponse(): MockResponse {
  const res = new EventEmitter() as MockResponse;
  res.statusCode = 200;
  res.headers = {};
  res.chunks = [];
  res.writableEnded = false;
  res.destroyed = false;
  res.writeHead = (status: number, headers: Record<string, string | number> = {}) => {
    res.statusCode = status;
    for (const [k, v] of Object.entries(headers)) {
      res.headers[k.toLowerCase()] = v;
    }
    return res;
  };
  res.write = (chunk: string | Buffer) => {
    res.chunks.push(typeof chunk === 'string' ? chunk : chunk.toString('utf8'));
    return true;
  };
  res.end = (chunk?: string | Buffer) => {
    if (chunk !== undefined) {
      res.write(chunk);
    }
    res.writableEnded = true;
    res.emit('finish');
    return res;
  };
  res.json = <T = unknown>() => JSON.parse(res.chunks.join('')) as T;
  return res;
}

describe('HTTP + SSE bridge (ctx.webServer)', () => {
  const disposers: Array<() => void> = [];

  function setupBridge() {
    const service = new PersistentModeService({ storage: null });
    const controller: PersistentRuntimeController = {
      wakeAgentWithGoal: vi.fn(async () => true),
      wakeAgentForResume: vi.fn(async () => true),
      steerAgent: vi.fn(async () => true),
      cancelActiveTurn: vi.fn(),
      cancelScheduled: vi.fn(),
      dispose: vi.fn(),
    };

    let prefixRoute: WebRoute | undefined;
    const mockWebServer = {
      register(route: WebRoute) {
        prefixRoute = route;
        return () => {
          prefixRoute = undefined;
        };
      },
    } as unknown as WebServer;

    const disposeBridge = mountPersistentHttpBridge(mockWebServer, service, controller);
    disposers.push(() => {
      disposeBridge();
      service.dispose();
    });

    async function invoke(method: string, subPath: string, body?: unknown): Promise<MockResponse> {
      if (!prefixRoute) throw new Error('Route not registered');
      const req = createMockRequest(method, `${API_PREFIX}${subPath}`, body);
      const res = createMockResponse();
      await prefixRoute.handler(req, res as unknown as ServerResponse);
      return res;
    }

    return { invoke, prefixRoute: () => prefixRoute!, service, controller };
  }

  afterEach(() => {
    for (const dispose of disposers.splice(0)) dispose();
  });

  it('serves config & session lifecycle REST actions with strict Zod validation', async () => {
    const { invoke, controller } = setupBridge();

    // GET /config
    const cfgRes = await invoke('GET', '/config');
    expect(cfgRes.statusCode).toBe(200);
    expect(cfgRes.json<{ config: { defaultDurationMinutes: number } }>().config.defaultDurationMinutes).toBe(60);

    // PUT /config invalid -> 400
    const badCfg = await invoke('PUT', '/config', { defaultDurationMinutes: -5 });
    expect(badCfg.statusCode).toBe(400);

    // PUT /config malformed JSON -> 400
    const badJson = await invoke('PUT', '/config', '{not-json');
    expect(badJson.statusCode).toBe(400);

    // PUT /config valid -> 200
    const goodCfg = await invoke('PUT', '/config', { defaultDurationMinutes: 90, requireSelfAudit: false });
    expect(goodCfg.statusCode).toBe(200);
    expect(goodCfg.json<{ config: { defaultDurationMinutes: number; requireSelfAudit: boolean } }>().config).toMatchObject({
      defaultDurationMinutes: 90,
      requireSelfAudit: false,
    });

    // POST /sessions/:id/start -> wakes agent
    const startRes = await invoke('POST', '/sessions/s-http-1/start', {
      durationMinutes: 45,
      goal: 'Ship full plugin',
    });
    expect(startRes.statusCode).toBe(200);
    expect(startRes.json<{ state: { status: string; goal: string } }>().state).toMatchObject({
      status: 'running',
      goal: 'Ship full plugin',
    });
    expect(controller.wakeAgentWithGoal).toHaveBeenCalledWith('s-http-1', 'Ship full plugin');

    // GET /sessions?active=true
    const listRes = await invoke('GET', '/sessions?active=true');
    expect(listRes.json<{ sessions: Array<{ sessionId: string }> }>().sessions.map(s => s.sessionId)).toEqual(['s-http-1']);

    // POST /steer
    const steerRes = await invoke('POST', '/sessions/s-http-1/steer', {
      instruction: 'Prioritize SSE tests',
    });
    expect(steerRes.statusCode).toBe(200);
    expect(controller.steerAgent).toHaveBeenCalledWith('s-http-1', 'Prioritize SSE tests');

    // POST /pause -> /extend -> /resume -> /stop -> /dismiss
    expect((await invoke('POST', '/sessions/s-http-1/pause', {})).statusCode).toBe(200);
    expect((await invoke('POST', '/sessions/s-http-1/extend', { addMinutes: 30 })).statusCode).toBe(200);
    expect((await invoke('POST', '/sessions/s-http-1/resume', {})).statusCode).toBe(200);
    expect((await invoke('POST', '/sessions/s-http-1/stop', {})).statusCode).toBe(200);

    const dismissRes = await invoke('POST', '/sessions/s-http-1/dismiss', {});
    expect(dismissRes.statusCode).toBe(200);
    expect(dismissRes.json<{ state: { status: string } }>().state.status).toBe('inactive');

    // POST /ultra toggle + validation
    expect((await invoke('POST', '/sessions/s-http-1/ultra', { enabled: 'yes' })).statusCode).toBe(400);
    const ultraOn = await invoke('POST', '/sessions/s-http-1/ultra', { enabled: true });
    expect(ultraOn.statusCode).toBe(200);
    expect(ultraOn.json<{ state: { ultraMode?: boolean } }>().state.ultraMode).toBe(true);
    const ultraOff = await invoke('POST', '/sessions/s-http-1/ultra', { enabled: false });
    expect(ultraOff.statusCode).toBe(200);
    expect(ultraOff.json<{ state: { ultraMode?: boolean } }>().state.ultraMode).toBeFalsy();

    // POST /compact
    const compactRes = await invoke('POST', '/sessions/s-http-1/compact', {});
    expect(compactRes.statusCode).toBe(200);
    expect(compactRes.json<{ ok: boolean }>().ok).toBe(false);

    // Unknown route -> 404
    const notFound = await invoke('GET', '/does-not-exist');
    expect(notFound.statusCode).toBe(404);
  });

  it('streams real-time SSE state updates and cleans up on client disconnect', async () => {
    const { prefixRoute, service } = setupBridge();

    const req = createMockRequest('GET', `${API_PREFIX}/events?sessionId=s-sse-1`);
    const res = createMockResponse();
    await prefixRoute().handler(req, res as unknown as ServerResponse);

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe('text/event-stream; charset=utf-8');

    const parseEvents = () => res.chunks
      .join('')
      .split('\n\n')
      .map(block => block.trim())
      .filter(line => line.startsWith('data: '))
      .map(line => JSON.parse(line.slice(6)) as { type: string; sessionId?: string; state?: { status: string } });

    // Initial handshake emits config + session snapshot
    let events = parseEvents();
    expect(events).toHaveLength(2);
    expect(events[0]!.type).toBe('config');
    expect(events[1]).toMatchObject({ type: 'state', sessionId: 's-sse-1', state: { status: 'inactive' } });

    // Mutate filtered session -> pushed immediately
    service.start('s-sse-1', { goal: 'Live SSE test', durationMinutes: 30 });
    // Mutate DIFFERENT session -> filtered out!
    service.start('s-other', { goal: 'Other session', durationMinutes: 30 });

    events = parseEvents();
    expect(events).toHaveLength(3);
    expect(events[2]).toMatchObject({ type: 'state', sessionId: 's-sse-1', state: { status: 'running' } });

    // Simulate client disconnect -> further updates do not write
    req.emit('close');
    service.pause('s-sse-1');
    expect(parseEvents()).toHaveLength(3);
  });
});
