/**
 * Atomic JSON file persistence for Persistent Mode sessions & config overrides.
 * Uses write-to-temp + rename to avoid corrupted files on host crash.
 */

import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { PersistentPluginConfig, PersistentSessionState } from '../shared/types.ts';

export function resolveDefaultStateDir(): string {
  return join(homedir(), '.dsh', 'persistent-mode');
}

/**
 * Convert an arbitrary sessionId into a safe, collision-resistant filename stem.
 * Never allows path traversal (`..`, `/`, `\`).
 */
export function sanitizeSessionId(sessionId: string): string {
  const safePrefix = sessionId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48) || 'session';
  const digest = createHash('sha256').update(sessionId).digest('hex').slice(0, 12);
  return `${safePrefix}-${digest}`;
}

function atomicWriteJson(filePath: string, data: unknown): void {
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  const payload = JSON.stringify(data, null, 2);
  writeFileSync(tmpPath, payload, 'utf8');
  try {
    renameSync(tmpPath, filePath);
  } catch (error) {
    try {
      unlinkSync(tmpPath);
    } catch {
      // ignore cleanup failure
    }
    throw error;
  }
}

export class PersistentStorage {
  private readonly rootDir: string;
  private readonly sessionsDir: string;
  private readonly configPath: string;

  constructor(stateDir?: string) {
    this.rootDir = stateDir && stateDir.trim().length > 0 ? stateDir : resolveDefaultStateDir();
    this.sessionsDir = join(this.rootDir, 'sessions');
    this.configPath = join(this.rootDir, 'config.json');
  }

  private ensureDirs(): void {
    mkdirSync(this.sessionsDir, { recursive: true });
  }

  loadConfigOverride(): Partial<PersistentPluginConfig> | undefined {
    try {
      const raw = readFileSync(this.configPath, 'utf8');
      const parsed = JSON.parse(raw) as unknown;
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        return undefined;
      }
      return parsed as Partial<PersistentPluginConfig>;
    } catch {
      return undefined;
    }
  }

  saveConfigOverride(config: Partial<PersistentPluginConfig>): void {
    this.ensureDirs();
    atomicWriteJson(this.configPath, config);
  }

  loadAllSessions(): PersistentSessionState[] {
    try {
      const files = readdirSync(this.sessionsDir).filter(file => file.endsWith('.json'));
      const sessions: PersistentSessionState[] = [];
      for (const file of files) {
        try {
          const raw = readFileSync(join(this.sessionsDir, file), 'utf8');
          const parsed = JSON.parse(raw) as unknown;
          if (
            typeof parsed === 'object'
            && parsed !== null
            && typeof (parsed as Record<string, unknown>).sessionId === 'string'
            && typeof (parsed as Record<string, unknown>).status === 'string'
          ) {
            sessions.push(parsed as PersistentSessionState);
          }
        } catch {
          // Skip corrupted single session file without blocking boot
        }
      }
      return sessions;
    } catch {
      return [];
    }
  }

  saveSession(state: PersistentSessionState): void {
    this.ensureDirs();
    const target = join(this.sessionsDir, `${sanitizeSessionId(state.sessionId)}.json`);
    atomicWriteJson(target, state);
  }

  deleteSession(sessionId: string): void {
    const target = join(this.sessionsDir, `${sanitizeSessionId(sessionId)}.json`);
    try {
      unlinkSync(target);
    } catch {
      // ignore ENOENT
    }
  }
}
