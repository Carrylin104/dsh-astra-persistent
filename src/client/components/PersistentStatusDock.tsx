/**
 * Live Persistent Mode status strip mounted in `conversation.input.dock`
 * directly above the DSH composer card.
 */

import { useState } from 'react';
import { formatDurationMs } from '../../shared/duration.ts';
import { translate, type PersistentLocale } from '../../shared/i18n.ts';
import { isTerminalPersistentStatus } from '../../shared/types.ts';
import { useLiveNow, usePersistentSession, type PersistentClientStore } from '../store.ts';

export interface PersistentStatusDockProps {
  readonly sessionId: string;
  readonly store: PersistentClientStore;
  readonly locale: PersistentLocale;
  /** Optional DSH composer inputActions so clicking need-input option chips prefills the draft. */
  readonly onSelectOption?: (optionText: string) => void;
}

export function PersistentStatusDock({
  sessionId,
  store,
  locale,
  onSelectOption,
}: PersistentStatusDockProps) {
  const state = usePersistentSession(store, sessionId);
  const isTicking = state.status === 'running' || state.status === 'recovering';
  const now = useLiveNow(store, isTicking);
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (state.status === 'inactive') return null;

  const t = (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) =>
    translate(locale, key, params);

  const effectiveNow = state.pausedAt ?? now;
  const remainingMs = state.deadlineAt !== undefined
    ? Math.max(0, state.deadlineAt - effectiveNow)
    : state.budgetMs;
  const elapsedMs = state.startedAt !== undefined
    ? Math.max(0, effectiveNow - state.startedAt - state.totalPausedMs)
    : 0;
  const progressPct = state.budgetMs > 0
    ? Math.min(100, Math.max(0, Math.round(((state.budgetMs - remainingMs) / state.budgetMs) * 100)))
    : 0;

  const isTerminal = isTerminalPersistentStatus(state.status);
  const isWarn = state.status === 'paused_need_input'
    || state.status === 'recovering'
    || state.status === 'stopped_budget'
    || (state.status === 'running' && state.phase === 'wrapping_up');
  const isDone = state.status === 'completed';
  const isError = state.status === 'stopped_circuit_breaker';

  const dockClass = [
    'dsh-pm-dock',
    isError ? 'dsh-pm-dock--error' : isDone ? 'dsh-pm-dock--done' : isWarn ? 'dsh-pm-dock--warn' : '',
  ].filter(Boolean).join(' ');

  const badgeClass = [
    'dsh-pm-badge',
    isError ? 'dsh-pm-badge--error' : isDone ? 'dsh-pm-badge--done' : isWarn ? 'dsh-pm-badge--warn' : '',
  ].filter(Boolean).join(' ');

  const latestCheckpoint = state.checkpoints.at(-1);

  const runAction = async (fn: () => Promise<unknown>): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleOptionClick = (option: string): void => {
    if (onSelectOption) {
      onSelectOption(option);
    } else {
      void runAction(() => store.steer(sessionId, option));
    }
  };

  return (
    <div className={dockClass} data-persistent-dock data-status={state.status}>
      <div className="dsh-pm-dock-row">
        <span className={badgeClass}>
          {isTicking && <span className="dsh-pm-dot dsh-pm-dot--pulse" aria-hidden />}
          <span aria-hidden>∞</span>
          {t(`status.${state.status}`)}
        </span>

        {state.status !== 'armed' && (
          <span className="dsh-pm-phase-chip">{t(`phase.${state.phase}`)}</span>
        )}

        <span className="dsh-pm-dock-meta dsh-pm-mono">
          {state.status !== 'armed' && (
            <>
              <span>{t('dock.remaining')}: {formatDurationMs(remainingMs)}</span>
              <span>·</span>
              <span>{t('dock.turn')} {state.turnCount}/{state.maxTurns}</span>
            </>
          )}
          {state.status === 'armed' && (
            <span>{formatDurationMs(state.budgetMs, { showSeconds: false })} · {state.maxTurns} turns</span>
          )}
        </span>

        <span className="dsh-pm-dock-summary" title={latestCheckpoint?.summary ?? state.goal}>
          {latestCheckpoint
            ? latestCheckpoint.summary
            : state.finalReport?.summary
              ?? state.stopReason
              ?? (state.goal || t('dock.noGoalYet'))}
        </span>

        <div className="dsh-pm-dock-actions">
          {state.status === 'armed' && (
            <button
              type="button"
              className="dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger"
              disabled={busy}
              onClick={() => void runAction(() => store.dismiss(sessionId))}
            >
              {t('popover.disarmBtn')}
            </button>
          )}

          {(state.status === 'running' || state.status === 'recovering') && (
            <>
              <button
                type="button"
                className="dsh-pm-btn dsh-pm-btn--sm"
                disabled={busy}
                onClick={() => void runAction(() => store.pause(sessionId, false))}
              >
                {t('popover.pauseBtn')}
              </button>
              <button
                type="button"
                className="dsh-pm-btn dsh-pm-btn--sm"
                disabled={busy}
                onClick={() => void runAction(() => store.extend(sessionId, { addMinutes: 30 }))}
              >
                {t('popover.extend30')}
              </button>
              <button
                type="button"
                className="dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger"
                disabled={busy}
                onClick={() => void runAction(() => store.stop(sessionId, true))}
              >
                {t('popover.stopBtn')}
              </button>
            </>
          )}

          {(state.status === 'paused_user' || state.status === 'paused_need_input') && (
            <>
              <button
                type="button"
                className="dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--primary"
                disabled={busy}
                onClick={() => void runAction(() => store.resume(sessionId, true))}
              >
                {t('popover.resumeBtn')}
              </button>
              <button
                type="button"
                className="dsh-pm-btn dsh-pm-btn--sm"
                disabled={busy}
                onClick={() => void runAction(() => store.extend(sessionId, { addMinutes: 30 }))}
              >
                {t('popover.extend30')}
              </button>
              <button
                type="button"
                className="dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger"
                disabled={busy}
                onClick={() => void runAction(() => store.stop(sessionId, false))}
              >
                {t('popover.stopBtn')}
              </button>
            </>
          )}

          {state.status === 'stopped_budget' && (
            <button
              type="button"
              className="dsh-pm-btn dsh-pm-btn--sm"
              disabled={busy}
              onClick={() => void runAction(async () => {
                await store.extend(sessionId, { addMinutes: 30, addTurns: 10 });
                await store.resume(sessionId, true);
              })}
            >
              {t('popover.extend30')} &amp; {t('popover.resumeBtn')}
            </button>
          )}

          {state.status === 'stopped_circuit_breaker' && (
            <button
              type="button"
              className="dsh-pm-btn dsh-pm-btn--sm"
              disabled={busy}
              onClick={() => void runAction(() => store.resume(sessionId, true))}
            >
              {t('popover.resumeBtn')}
            </button>
          )}

          {state.status !== 'armed' && (
            <button
              type="button"
              className="dsh-pm-btn dsh-pm-btn--sm"
              onClick={() => setExpanded(v => !v)}
            >
              {expanded ? t('dock.collapse') : t('dock.details')}
            </button>
          )}

          {isTerminal && (
            <button
              type="button"
              className="dsh-pm-btn dsh-pm-btn--sm"
              disabled={busy}
              onClick={() => void runAction(() => store.dismiss(sessionId))}
            >
              {t('dock.dismiss')}
            </button>
          )}
        </div>
      </div>

      {state.status !== 'armed' && (
        <div className="dsh-pm-progress" aria-hidden>
          <div className="dsh-pm-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      )}

      {state.restartedOnHostBoot && state.status === 'paused_user' && (
        <div className="dsh-pm-callout" role="status">
          {t('dock.restartedNotice')}
        </div>
      )}

      {state.status === 'recovering' && state.recovery && (
        <div className="dsh-pm-callout" role="status">
          {t('dock.recoveringMsg', {
            reason: state.recovery.reason,
            delay: formatDurationMs(Math.max(0, state.recovery.nextRetryAt - now)),
            attempt: state.recovery.attempt,
            max: state.recovery.maxAttempts,
          })}
        </div>
      )}

      {state.status === 'paused_need_input' && state.pendingInput && (
        <div className="dsh-pm-callout" role="alert" data-persistent-need-input>
          <div className="dsh-pm-callout-title">{t('dock.needInputTitle')}</div>
          <div>{state.pendingInput.question}</div>
          {state.pendingInput.context && (
            <div style={{ opacity: 0.8, marginTop: 4 }}>{state.pendingInput.context}</div>
          )}
          {state.pendingInput.options && state.pendingInput.options.length > 0 && (
            <div className="dsh-pm-options">
              {state.pendingInput.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className="dsh-pm-option-chip"
                  onClick={() => handleOptionClick(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {error && <p className="dsh-pm-error" role="alert">{error}</p>}

      {expanded && (
        <div className="dsh-pm-drawer" data-persistent-drawer>
          <div>
            <strong>{t('dock.goalLabel')}:</strong> {state.goal || t('dock.noGoalYet')}
            {state.startedAt !== undefined && (
              <span className="dsh-pm-mono" style={{ marginLeft: 8, opacity: 0.75 }}>
                ({t('dock.elapsed')}: {formatDurationMs(elapsedMs)})
              </span>
            )}
          </div>

          {state.steeringHistory.length > 0 && (
            <div>
              <strong>{t('dock.steeringTitle')} ({state.steeringHistory.length}):</strong>
              <ul className="dsh-pm-drawer-list">
                {state.steeringHistory.map(item => (
                  <li key={item.id}>{item.text}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <strong>{t('dock.checkpointsTitle')} ({state.checkpoints.length}):</strong>
            {state.checkpoints.length === 0 ? (
              <span style={{ marginLeft: 6, opacity: 0.7 }}>{t('dock.noCheckpoints')}</span>
            ) : (
              <ul className="dsh-pm-drawer-list">
                {state.checkpoints.map(cp => (
                  <li key={cp.id}>
                    <strong>[Turn {cp.turn} · {cp.verificationStatus}]</strong> {cp.summary}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {state.finalReport && (
            <div>
              <strong>{t('dock.verifiedTitle')} ({state.finalReport.verifiedCriteria.length}):</strong>
              <ul className="dsh-pm-drawer-list">
                {state.finalReport.verifiedCriteria.map((vc, idx) => (
                  <li key={idx}>
                    <strong>{vc.criterion}:</strong> {vc.evidence}
                  </li>
                ))}
              </ul>
              {state.finalReport.remainingCaveats.length > 0 && (
                <div style={{ marginTop: 6 }}>
                  <strong>{t('dock.caveatsTitle')}:</strong>
                  <ul className="dsh-pm-drawer-list">
                    {state.finalReport.remainingCaveats.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
