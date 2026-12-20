import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PersistentModeService } from '../../src/server/service.ts';
import { PersistentStorage } from '../../src/server/storage.ts';

const emptyProgress = {
  assistantText: 'Completed step cleanly',
  toolSignatures: ['edit_file:a.ts'],
  hadCheckpoint: false,
  hadSuccessfulToolMutation: true,
};

describe('PersistentModeService state machine', () => {
  const tempDirs: string[] = [];

  function makeTempDir(): string {
    const dir = mkdtempSync(join(tmpdir(), 'dsh-pm-test-'));
    tempDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    vi.useRealTimers();
    for (const dir of tempDirs.splice(0)) {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('runs arm -> user message -> clock -> checkpoint -> pause/resume deadline shift -> 2-stage self-audit finish', () => {
    let now = 1_700_000_000_000;
    const service = new PersistentModeService({
      now: () => now,
      storage: null,
      config: { defaultDurationMinutes: 60, maxTurns: 10, requireSelfAudit: true },
    });

    const armed = service.arm('sess-1', { durationMinutes: 60, maxTurns: 10, requireSelfAudit: true });
    expect(armed.status).toBe('armed');

    const started = service.onUserMessage('sess-1', 'Build and verify full auth module');
    expect(started.status).toBe('running');
    expect(started.goal).toBe('Build and verify full auth module');
    expect(started.deadlineAt).toBe(now + 60 * 60_000);

    // Advance 10 minutes
    now += 10 * 60_000;
    const clock1 = service.getClockSnapshot('sess-1');
    expect(clock1.active).toBe(true);
    expect(clock1.elapsedMs).toBe(10 * 60_000);
    expect(clock1.remainingMs).toBe(50 * 60_000);
    expect(clock1.phase).toBe('planning');

    // Record checkpoint
    const cp = service.recordCheckpoint('sess-1', {
      summary: 'Implemented JWT signer and unit tests',
      completedItems: ['JWT signer'],
      nextSteps: ['Add refresh rotation'],
      verificationStatus: 'passing',
    });
    expect(cp.summary).toContain('JWT');
    expect(service.getState('sess-1').checkpoints).toHaveLength(1);

    // Pause for 15 minutes and resume -> deadline shifts by exact 15 minutes
    const paused = service.pause('sess-1');
    expect(paused.status).toBe('paused_user');
    now += 15 * 60_000;
    const resumed = service.resume('sess-1');
    expect(resumed.status).toBe('running');
    expect(resumed.totalPausedMs).toBe(15 * 60_000);
    expect(resumed.deadlineAt).toBe(1_700_000_000_000 + 75 * 60_000);
    expect(service.getClockSnapshot('sess-1').remainingMs).toBe(50 * 60_000);

    // First persistent_finish call -> enters mandatory self-audit gate
    const firstFinish = service.handleFinishRequest('sess-1', {
      summary: 'All auth features done',
      verifiedCriteria: [{ criterion: 'tests pass', evidence: 'vitest 12/12' }],
    });
    expect(firstFinish.accepted).toBe(false);
    expect(firstFinish.phase).toBe('auditing');
    expect(firstFinish.auditInstructions).toContain('SELF-AUDIT');
    expect(service.getState('sess-1').auditRequested).toBe(true);

    // Second persistent_finish call -> completes
    const secondFinish = service.handleFinishRequest('sess-1', {
      summary: 'All auth features verified after self-audit',
      verifiedCriteria: [{ criterion: 'tests pass', evidence: 'vitest 14/14' }],
      auditConfirmed: true,
    });
    expect(secondFinish.accepted).toBe(true);
    expect(secondFinish.status).toBe('completed');
    expect(service.getState('sess-1').finalReport?.audited).toBe(true);
    service.dispose();
  });

  it('pauses on need_input and resumes automatically when user replies', () => {
    let now = 1_700_000_000_000;
    const service = new PersistentModeService({ now: () => now, storage: null });
    service.start('sess-2', { goal: 'Migrate database', durationMinutes: 30 });

    const waiting = service.handleNeedInput('sess-2', {
      question: 'Drop legacy tables or archive them?',
      context: 'Irreversible schema migration step',
      options: ['Archive tables', 'Drop tables'],
    });
    expect(waiting.status).toBe('paused_need_input');
    expect(waiting.pendingInput?.options).toEqual(['Archive tables', 'Drop tables']);

    // Turn end during paused_need_input must NOT auto-continue
    const decision = service.evaluateTurnEnd('sess-2', { kind: 'completed' }, emptyProgress);
    expect(decision.action).toBe('none');

    // User replies 5 minutes later -> resumes cleanly with steering recorded
    now += 5 * 60_000;
    const resumed = service.onUserMessage('sess-2', 'Archive tables');
    expect(resumed.status).toBe('running');
    expect(resumed.pendingInput).toBeUndefined();
    expect(resumed.steeringHistory.at(-1)?.source).toBe('input_reply');
    expect(resumed.steeringHistory.at(-1)?.text).toBe('Archive tables');
    service.dispose();
  });

  it('respects user-abort, recovers from truncation/429, trips on 401 and maxTurns', () => {
    let now = 1_700_000_000_000;
    const service = new PersistentModeService({
      now: () => now,
      random: () => 0.5,
      storage: null,
      config: {
        maxConsecutiveErrors: 2,
        baseRetryDelayMs: 5000,
        maxRetryDelayMs: 60_000,
        maxTurns: 3,
      },
    });

    // User abort pauses immediately without auto-continue
    service.start('s-abort', { goal: 'Work', durationMinutes: 30 });
    const abortDecision = service.evaluateTurnEnd(
      's-abort',
      { kind: 'aborted', reason: { kind: 'user' } },
      emptyProgress,
    );
    expect(abortDecision.action).toBe('pause_user');
    expect(service.getState('s-abort').status).toBe('paused_user');

    // Max-tokens truncation triggers continuation
    service.start('s-trunc', { goal: 'Long refactor', durationMinutes: 30 });
    const truncDecision = service.evaluateTurnEnd('s-trunc', { kind: 'max-tokens' }, emptyProgress);
    expect(truncDecision.action).toBe('continue_truncation');

    // 429 retries up to maxConsecutiveErrors then trips breaker
    service.start('s-retry', { goal: 'API work', durationMinutes: 30 });
    const err429 = { kind: 'error', error: { status: 429, message: 'Rate limited', providerRetryAfterMs: 8000 } };
    const r1 = service.evaluateTurnEnd('s-retry', err429, emptyProgress);
    expect(r1).toMatchObject({ action: 'retry_after_backoff', attempt: 1, delayMs: 8000 });
    const r2 = service.evaluateTurnEnd('s-retry', err429, emptyProgress);
    expect(r2).toMatchObject({ action: 'retry_after_backoff', attempt: 2 });
    const r3 = service.evaluateTurnEnd('s-retry', err429, emptyProgress);
    expect(r3.action).toBe('stop_circuit_breaker');
    expect(service.getState('s-retry').status).toBe('stopped_circuit_breaker');

    // 401 trips immediately
    service.start('s-401', { goal: 'Bad key', durationMinutes: 30 });
    const d401 = service.evaluateTurnEnd(
      's-401',
      { kind: 'error', error: { status: 401, message: 'Unauthorized' } },
      emptyProgress,
    );
    expect(d401.action).toBe('stop_circuit_breaker');

    // Context overflow triggers compaction once, then breaks if repeated
    service.start('s-ctx', { goal: 'Huge context', durationMinutes: 30 });
    const ctxErr = { kind: 'error', error: { message: 'maximum context length exceeded' } };
    expect(service.evaluateTurnEnd('s-ctx', ctxErr, emptyProgress, { compactionAvailable: true }).action)
      .toBe('compact_and_continue');
    expect(service.evaluateTurnEnd('s-ctx', ctxErr, emptyProgress, { compactionAvailable: true }).action)
      .toBe('stop_circuit_breaker');

    // Max turns stops cleanly
    service.start('s-turns', { goal: 'Loop', durationMinutes: 60, maxTurns: 2 });
    expect(service.evaluateTurnEnd('s-turns', { kind: 'completed' }, emptyProgress).action).toBe('continue');
    expect(service.evaluateTurnEnd('s-turns', { kind: 'completed' }, emptyProgress).action).toBe('stop_budget');
    expect(service.getState('s-turns').status).toBe('stopped_budget');

    // Extend from stopped_budget transitions to paused_user ready to resume
    const extended = service.extend('s-turns', { addMinutes: 30, addTurns: 5 });
    expect(extended.status).toBe('paused_user');
    expect(extended.maxTurns).toBe(7);

    service.dispose();
  });

  it('transitions into wrapping_up near deadline and safely pauses active sessions across host restart', () => {
    const dir = makeTempDir();
    let now = 1_700_000_000_000;
    const svc1 = new PersistentModeService({
      now: () => now,
      storage: new PersistentStorage(dir),
      config: { wrapUpLeadMinutes: 10, resumeOnStartup: false },
    });

    svc1.start('s-persist', { goal: 'Long overnight task', durationMinutes: 60 });
    // Advance 52 minutes (only 8 minutes remaining < 10m lead)
    now += 52 * 60_000;
    const clock = svc1.getClockSnapshot('s-persist');
    expect(clock.phase).toBe('wrapping_up');
    svc1.dispose();

    // Simulate host restart with resumeOnStartup: false -> safely paused
    const svc2 = new PersistentModeService({
      now: () => now + 60_000,
      storage: new PersistentStorage(dir),
      config: { resumeOnStartup: false },
    });
    const restored = svc2.getState('s-persist');
    expect(restored.status).toBe('paused_user');
    expect(restored.restartedOnHostBoot).toBe(true);
    svc2.dispose();
  });

  it('fires hard deadline callback when timer expires', () => {
    vi.useFakeTimers();
    const onHardDeadline = vi.fn();
    const service = new PersistentModeService({
      storage: null,
      onHardDeadline,
    });

    service.start('s-timer', { goal: 'Short run', durationMinutes: 1 });
    vi.advanceTimersByTime(60_500);

    expect(onHardDeadline).toHaveBeenCalledTimes(1);
    expect(service.getState('s-timer').status).toBe('stopped_budget');
    service.dispose();
  });

  it('toggles Codex-style Ultra Mode independently and preserves it across arm/dismiss', () => {
    const service = new PersistentModeService({ storage: null });

    expect(service.isUltraActive('s-ultra')).toBe(false);
    const enabled = service.setUltraMode('s-ultra', true);
    expect(enabled.status).toBe('inactive');
    expect(enabled.ultraMode).toBe(true);
    expect(service.isUltraActive('s-ultra')).toBe(true);

    // Arming & dismissing Persistent Mode preserves Ultra Mode
    const armed = service.arm('s-ultra', { durationMinutes: 60 });
    expect(armed.ultraMode).toBe(true);
    const dismissed = service.dismiss('s-ultra');
    expect(dismissed.status).toBe('inactive');
    expect(dismissed.ultraMode).toBe(true);
    expect(service.isUltraActive('s-ultra')).toBe(true);

    // Disabling Ultra Mode clears state cleanly
    const disabled = service.setUltraMode('s-ultra', false);
    expect(disabled.ultraMode).toBeFalsy();
    expect(service.isUltraActive('s-ultra')).toBe(false);

    service.dispose();
  });
});
