/**
 * DeepSeek Harness (DSH) host-side plugin entry for `dsh-astra-persistent`.
 * Brings GPT-6.3 Astra style Persistent Mode to any model running inside DSH.
 *
 * @module dsh-astra-persistent
 */

import type { Context } from '@deepseek-ai/cordis';
import type {} from '@deepseek-ai/dsh-agent';
import type {} from '@deepseek-ai/dsh-commands';
import type { WebServer } from '@deepseek-ai/dsh-host-webserver';
import type {} from '@deepseek-ai/dsh-system-prompt';
import type {} from '@deepseek-ai/dsh-tools';
import Schema from '@deepseek-ai/schemastery';
import {
  DEFAULT_PERSISTENT_CONFIG,
  type PersistentPluginConfig,
} from './shared/types.ts';
import { registerPersistentCommand } from './server/commands.ts';
import { mountPersistentHttpBridge } from './server/http-bridge.ts';
import { attachPersistentLoopDriver, type PersistentRuntimeController } from './server/loop-driver.ts';
import { PersistentModeService } from './server/service.ts';
import { registerPersistentTools } from './server/tools.ts';

export * from './shared/types.ts';
export * from './shared/duration.ts';
export * from './shared/i18n.ts';
export { PersistentModeService, sanitizeConfig } from './server/service.ts';
export type { ContinuationDecision, PersistentServiceOptions } from './server/service.ts';
export { classifyErrorObject, classifyTurnEndReason, computeBackoffDelayMs } from './server/error-classifier.ts';
export { computeTurnFingerprint, evaluateStagnation } from './server/stagnation.ts';
export { PersistentStorage, sanitizeSessionId } from './server/storage.ts';
export { createPersistentTools } from './server/tools.ts';
export { executePersistentCommand, executeUltraCommand } from './server/commands.ts';
export { buildUltraSubagentProtocolPrompt } from './server/prompts.ts';
export { API_PREFIX, mountPersistentHttpBridge } from './server/http-bridge.ts';
export { waitForAgentIdle } from './server/loop-driver.ts';
export type { PersistentRuntimeController } from './server/loop-driver.ts';

declare module '@deepseek-ai/cordis' {
  interface Context {
    persistentMode: PersistentModeService;
  }
}

export const name = 'persistent-mode';

/** Required core DSH services; webServer and commands are attached optionally when present. */
export const inject = ['agents', 'tools', 'systemPrompt'] as const;

export const Config = Schema.object({
  defaultDurationMinutes: Schema.number()
    .min(1)
    .max(1440)
    .default(DEFAULT_PERSISTENT_CONFIG.defaultDurationMinutes)
    .description('Default persistent mode duration in minutes (default: 60).'),
  maxDurationMinutes: Schema.number()
    .min(1)
    .max(1440)
    .default(DEFAULT_PERSISTENT_CONFIG.maxDurationMinutes)
    .description('Maximum allowed duration in minutes (up to 1440 = 24h).'),
  maxTurns: Schema.number()
    .min(1)
    .max(500)
    .default(DEFAULT_PERSISTENT_CONFIG.maxTurns)
    .description('Default maximum autonomous turns per run.'),
  wrapUpLeadMinutes: Schema.number()
    .min(1)
    .max(180)
    .default(DEFAULT_PERSISTENT_CONFIG.wrapUpLeadMinutes)
    .description('Minimum minutes remaining before entering wrapping_up phase.'),
  wrapUpLeadRatio: Schema.number()
    .min(0.05)
    .max(0.45)
    .default(DEFAULT_PERSISTENT_CONFIG.wrapUpLeadRatio)
    .description('Fraction of total budget remaining before entering wrapping_up phase.'),
  requireSelfAudit: Schema.boolean()
    .default(DEFAULT_PERSISTENT_CONFIG.requireSelfAudit)
    .description('Require one adversarial self-audit review pass before persistent_finish succeeds.'),
  cooldownMs: Schema.number()
    .min(250)
    .max(60000)
    .default(DEFAULT_PERSISTENT_CONFIG.cooldownMs)
    .description('Cooldown delay in milliseconds between autonomous turns.'),
  maxConsecutiveErrors: Schema.number()
    .min(1)
    .max(20)
    .default(DEFAULT_PERSISTENT_CONFIG.maxConsecutiveErrors)
    .description('Consecutive transient errors before tripping the circuit breaker.'),
  maxStagnantTurns: Schema.number()
    .min(2)
    .max(20)
    .default(DEFAULT_PERSISTENT_CONFIG.maxStagnantTurns)
    .description('Consecutive stagnant turns without progress before tripping the circuit breaker.'),
  baseRetryDelayMs: Schema.number()
    .min(500)
    .max(60000)
    .default(DEFAULT_PERSISTENT_CONFIG.baseRetryDelayMs)
    .description('Initial exponential backoff delay for transient errors (ms).'),
  maxRetryDelayMs: Schema.number()
    .min(500)
    .max(600000)
    .default(DEFAULT_PERSISTENT_CONFIG.maxRetryDelayMs)
    .description('Maximum exponential backoff delay for transient errors (ms).'),
  resumeOnStartup: Schema.boolean()
    .default(DEFAULT_PERSISTENT_CONFIG.resumeOnStartup)
    .description('Auto-resume previously running persistent sessions after host restart.'),
  enableBrowserNotifications: Schema.boolean()
    .default(DEFAULT_PERSISTENT_CONFIG.enableBrowserNotifications)
    .description('Allow browser desktop notifications when a persistent run finishes or pauses.'),
  stateDir: Schema.string()
    .description('Optional custom directory for persisted persistent-mode session files.'),
});

export function apply(ctx: Context, config: Partial<PersistentPluginConfig> = {}): void {
  let controller: PersistentRuntimeController | undefined;

  const service = new PersistentModeService({
    config,
    onHardDeadline: (sessionId) => {
      controller?.cancelScheduled(sessionId);
    },
  });

  // Expose service on context for programmatic consumers and tests
  ctx.reflect.provide('persistentMode', service);

  controller = attachPersistentLoopDriver(ctx, service);
  const disposeTools = registerPersistentTools(ctx, service);

  ctx.effect(() => () => {
    disposeTools();
    controller?.dispose();
    service.dispose();
  }, 'persistent-mode: core lifecycle');

  // Optional `/persistent` slash command integration
  ctx.inject(['commands'], (cmdCtx) => {
    const disposeCommand = registerPersistentCommand(cmdCtx, service, controller!);
    cmdCtx.effect(() => disposeCommand, 'persistent-mode: slash command');
  });

  // Optional Web UI HTTP + SSE bridge (safely resolves global webServer per issue #6364)
  ctx.inject(['webServer'], (webCtx) => {
    const webServer = (webCtx.get('webServer') as WebServer | undefined) ?? webCtx.webServer;
    if (!webServer) return;
    const disposeHttp = mountPersistentHttpBridge(webServer, service, controller!);
    webCtx.effect(() => disposeHttp, 'persistent-mode: webServer bridge');
  });
}

export default {
  name,
  inject,
  Config,
  apply,
};
