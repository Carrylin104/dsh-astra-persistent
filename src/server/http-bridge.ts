/**
 * HTTP REST + Server-Sent Events (SSE) bridge mounted onto `@deepseek-ai/dsh-host-webserver`.
 * Uses prefix path `/api/plugins/persistent-mode` and strictly validates all payloads with Zod.
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
import type { WebServer } from '@deepseek-ai/dsh-host-webserver';
import { z } from 'zod';
import type { PersistentRuntimeController } from './loop-driver.ts';
import type { PersistentModeService } from './service.ts';

export const API_PREFIX = '/api/plugins/persistent-mode';
const MAX_BODY_BYTES = 64 * 1024;
const SSE_HEARTBEAT_MS = 25_000;

const ArmSchema = z.object({
  durationMinutes: z.number().finite().positive().max(1440).optional(),
  maxTurns: z.number().int().min(1).max(500).optional(),
  requireSelfAudit: z.boolean().optional(),
});

const StartSchema = ArmSchema.extend({
  goal: z.string().max(16_000).optional(),
  wake: z.boolean().optional(),
});

const ExtendSchema = z.object({
  addMinutes: z.number().finite().nonnegative().max(1440).optional(),
  addTurns: z.number().int().nonnegative().max(500).optional(),
});

const SteerSchema = z.object({
  instruction: z.string().trim().min(1).max(16_000),
  dispatch: z.boolean().optional(),
});

const PauseSchema = z.object({
  reason: z.string().max(500).optional(),
  abortTurn: z.boolean().optional(),
});

const StopSchema = z.object({
  reason: z.string().max(500).optional(),
  abortTurn: z.boolean().optional(),
});

const ResumeSchema = z.object({
  wake: z.boolean().optional(),
});

const UltraSchema = z.object({
  enabled: z.boolean(),
  effort: z.string().trim().min(1).max(32).optional(),
});

const ConfigPatchSchema = z.object({
  defaultDurationMinutes: z.number().finite().min(1).max(1440).optional(),
  maxDurationMinutes: z.number().finite().min(1).max(1440).optional(),
  maxTurns: z.number().int().min(1).max(500).optional(),
  wrapUpLeadMinutes: z.number().finite().min(1).max(180).optional(),
  wrapUpLeadRatio: z.number().finite().min(0.05).max(0.45).optional(),
  requireSelfAudit: z.boolean().optional(),
  cooldownMs: z.number().int().min(250).max(60_000).optional(),
  maxConsecutiveErrors: z.number().int().min(1).max(20).optional(),
  maxStagnantTurns: z.number().int().min(2).max(20).optional(),
  baseRetryDelayMs: z.number().int().min(500).max(60_000).optional(),
  maxRetryDelayMs: z.number().int().min(500).max(600_000).optional(),
  resumeOnStartup: z.boolean().optional(),
  enableBrowserNotifications: z.boolean().optional(),
  reset: z.boolean().optional(),
});

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  if (res.writableEnded) return;
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let total = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      throw new BodyError(413, 'Request body too large');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};

  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new BodyError(400, 'Malformed JSON body');
  }
}

class BodyError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

function validateSessionId(raw: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw).trim();
  } catch {
    return null;
  }
  if (!decoded || decoded.length > 256 || decoded.includes('\0')) return null;
  return decoded;
}

export function mountPersistentHttpBridge(
  webServer: WebServer,
  service: PersistentModeService,
  controller: PersistentRuntimeController,
): () => void {
  const sseClients = new Set<{
    readonly res: ServerResponse;
    readonly sessionIdFilter?: string;
    readonly cleanup: () => void;
  }>();

  const writeSse = (res: ServerResponse, event: unknown): void => {
    if (res.writableEnded || res.destroyed) return;
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };

  const unsubscribeService = service.subscribe((event) => {
    for (const client of sseClients) {
      if (
        event.type === 'state'
        && client.sessionIdFilter !== undefined
        && client.sessionIdFilter !== event.sessionId
      ) {
        continue;
      }
      writeSse(client.res, event);
    }
  });

  const handleRequest = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    const method = (req.method ?? 'GET').toUpperCase();
    const url = new URL(req.url ?? '/', 'http://localhost');
    const pathname = url.pathname;
    const subPath = pathname.startsWith(API_PREFIX)
      ? pathname.slice(API_PREFIX.length) || '/'
      : pathname;

    try {
      // GET /events (Server-Sent Events)
      if (method === 'GET' && subPath === '/events') {
        const filterParam = url.searchParams.get('sessionId');
        const sessionIdFilter = filterParam ? validateSessionId(filterParam) ?? undefined : undefined;

        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
          'X-Accel-Buffering': 'no',
        });

        const heartbeat = setInterval(() => {
          writeSse(res, { type: 'heartbeat', serverTime: Date.now() });
        }, SSE_HEARTBEAT_MS);
        if (typeof heartbeat.unref === 'function') heartbeat.unref();

        const client = {
          res,
          sessionIdFilter,
          cleanup: () => {
            clearInterval(heartbeat);
            sseClients.delete(client);
          },
        };
        sseClients.add(client);
        req.on('close', client.cleanup);
        res.on('close', client.cleanup);

        // Immediately send current config + session state snapshot on connect
        writeSse(res, {
          type: 'config',
          config: service.getConfig(),
          serverTime: Date.now(),
        });
        if (sessionIdFilter) {
          writeSse(res, {
            type: 'state',
            sessionId: sessionIdFilter,
            state: service.getState(sessionIdFilter),
            serverTime: Date.now(),
          });
        }
        return;
      }

      // GET /config
      if (method === 'GET' && subPath === '/config') {
        sendJson(res, 200, { config: service.getConfig(), serverTime: Date.now() });
        return;
      }

      // PUT /config
      if (method === 'PUT' && subPath === '/config') {
        const body = await readJsonBody(req);
        const parsed = ConfigPatchSchema.safeParse(body);
        if (!parsed.success) {
          sendJson(res, 400, { error: 'Invalid config payload', details: parsed.error.issues });
          return;
        }
        const config = parsed.data.reset
          ? service.resetConfig()
          : service.updateConfig(parsed.data);
        sendJson(res, 200, { config, serverTime: Date.now() });
        return;
      }

      // GET /sessions
      if (method === 'GET' && subPath === '/sessions') {
        const activeOnly = url.searchParams.get('active') === 'true';
        const sessions = activeOnly ? service.listActiveSessions() : service.listSessions();
        sendJson(res, 200, { sessions, serverTime: Date.now() });
        return;
      }

      // Session-scoped routes: /sessions/:sessionId[/action]
      const sessionMatch = /^\/sessions\/([^/]+)(?:\/([^/]+))?$/.exec(subPath);
      if (sessionMatch) {
        const sessionId = validateSessionId(sessionMatch[1]!);
        const action = sessionMatch[2];
        if (!sessionId) {
          sendJson(res, 400, { error: 'Invalid sessionId' });
          return;
        }

        if (method === 'GET' && !action) {
          const state = service.getState(sessionId);
          const clock = service.getClockSnapshot(sessionId);
          sendJson(res, 200, { state, clock, serverTime: Date.now() });
          return;
        }

        if (method === 'POST' && action === 'arm') {
          const parsed = ArmSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: 'Invalid arm payload', details: parsed.error.issues });
            return;
          }
          const state = service.arm(sessionId, parsed.data);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }

        if (method === 'POST' && action === 'start') {
          const parsed = StartSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: 'Invalid start payload', details: parsed.error.issues });
            return;
          }
          const state = service.start(sessionId, parsed.data);
          if (parsed.data.wake !== false && state.goal) {
            void controller.wakeAgentWithGoal(sessionId, state.goal);
          }
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }

        if (method === 'POST' && action === 'pause') {
          const parsed = PauseSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: 'Invalid pause payload', details: parsed.error.issues });
            return;
          }
          if (parsed.data.abortTurn) {
            controller.cancelActiveTurn(sessionId, true);
          } else {
            controller.cancelScheduled(sessionId);
          }
          const state = service.pause(sessionId, parsed.data.reason);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }

        if (method === 'POST' && action === 'resume') {
          const parsed = ResumeSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: 'Invalid resume payload', details: parsed.error.issues });
            return;
          }
          const state = service.resume(sessionId);
          if (parsed.data.wake !== false) {
            void controller.wakeAgentForResume(sessionId);
          }
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }

        if (method === 'POST' && action === 'extend') {
          const parsed = ExtendSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: 'Invalid extend payload', details: parsed.error.issues });
            return;
          }
          const state = service.extend(sessionId, parsed.data);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }

        if (method === 'POST' && action === 'steer') {
          const parsed = SteerSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: 'Invalid steer payload', details: parsed.error.issues });
            return;
          }
          const state = service.steer(sessionId, parsed.data.instruction, 'ui');
          if (parsed.data.dispatch !== false) {
            void controller.steerAgent(sessionId, parsed.data.instruction);
          }
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }

        if (method === 'POST' && action === 'stop') {
          const parsed = StopSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: 'Invalid stop payload', details: parsed.error.issues });
            return;
          }
          if (parsed.data.abortTurn) {
            controller.cancelActiveTurn(sessionId, false);
          } else {
            controller.cancelScheduled(sessionId);
          }
          const state = service.stop(sessionId, parsed.data.reason);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }

        if (method === 'POST' && action === 'dismiss') {
          controller.cancelScheduled(sessionId);
          const state = service.dismiss(sessionId);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }

        if (method === 'POST' && action === 'ultra') {
          const parsed = UltraSchema.safeParse(await readJsonBody(req));
          if (!parsed.success) {
            sendJson(res, 400, { error: 'Invalid ultra payload', details: parsed.error.issues });
            return;
          }
          const state = service.setUltraMode(sessionId, parsed.data.enabled, parsed.data.effort);
          sendJson(res, 200, { state, clock: service.getClockSnapshot(sessionId), serverTime: Date.now() });
          return;
        }

        if (method === 'POST' && action === 'compact') {
          if (typeof controller.compactSession !== 'function') {
            sendJson(res, 200, {
              ok: false,
              compacted: false,
              message: 'Compaction service is not available on this host.',
              serverTime: Date.now(),
            });
            return;
          }
          const result = await controller.compactSession(sessionId);
          sendJson(res, 200, { ...result, serverTime: Date.now() });
          return;
        }
      }

      sendJson(res, 404, { error: `Unknown persistent-mode route: ${method} ${subPath}` });
    } catch (error) {
      if (error instanceof BodyError) {
        sendJson(res, error.status, { error: error.message });
        return;
      }
      const message = error instanceof Error ? error.message : String(error);
      sendJson(res, 400, { error: message });
    }
  };

  const disposeRoute = webServer.register({
    kind: 'prefix',
    path: API_PREFIX,
    handler: handleRequest,
  });

  return () => {
    unsubscribeService();
    for (const client of [...sseClients]) {
      client.cleanup();
      if (!client.res.writableEnded) {
        client.res.end();
      }
    }
    sseClients.clear();
    disposeRoute();
  };
}
