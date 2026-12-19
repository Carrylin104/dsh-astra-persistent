/**
 * GPT-6.3 Astra inspired `∞ Persistent` toggle pill & portal configuration popover.
 * Mounted into `conversation.input.right`.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DURATION_PRESETS_MINUTES,
  formatDurationMs,
  formatPresetMinutes,
} from '../../shared/duration.ts';
import { translate, type PersistentLocale } from '../../shared/i18n.ts';
import { isActivePersistentStatus } from '../../shared/types.ts';
import {
  useLiveNow,
  usePersistentConfig,
  usePersistentSession,
  type PersistentClientStore,
} from '../store.ts';

export interface PersistentTogglePillProps {
  readonly sessionId: string;
  readonly store: PersistentClientStore;
  readonly locale: PersistentLocale;
}

export function PersistentTogglePill({
  sessionId,
  store,
  locale,
}: PersistentTogglePillProps) {
  const state = usePersistentSession(store, sessionId);
  const config = usePersistentConfig(store);
  const isRunning = state.status === 'running' || state.status === 'recovering';
  const now = useLiveNow(store, isRunning);

  const [open, setOpen] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState<number>(config.defaultDurationMinutes);
  const [maxTurns, setMaxTurns] = useState<number>(config.maxTurns);
  const [requireSelfAudit, setRequireSelfAudit] = useState<boolean>(config.requireSelfAudit);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const t = (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) =>
    translate(locale, key, params);

  useEffect(() => {
    if (!open) return;
    if (state.status === 'inactive') {
      setDurationMinutes(config.defaultDurationMinutes);
      setMaxTurns(config.maxTurns);
      setRequireSelfAudit(config.requireSelfAudit);
    } else {
      setDurationMinutes(Math.max(1, Math.round(state.budgetMs / 60_000)));
      setMaxTurns(state.maxTurns);
      setRequireSelfAudit(state.requireSelfAudit);
    }
    setError(null);
  }, [open, state.status, state.budgetMs, state.maxTurns, state.requireSelfAudit, config]);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popWidth = 320;
    const popHeight = 320;
    const left = Math.max(12, Math.min(window.innerWidth - popWidth - 12, rect.right - popWidth));
    const preferredTop = rect.top - popHeight - 8;
    const top = preferredTop >= 12 ? preferredTop : Math.min(window.innerHeight - popHeight - 12, rect.bottom + 8);
    setCoords({ top: Math.max(12, top), left });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  const active = isActivePersistentStatus(state.status);
  const effectiveNow = state.pausedAt ?? now;
  const remainingMs = state.deadlineAt !== undefined
    ? Math.max(0, state.deadlineAt - effectiveNow)
    : state.budgetMs;

  const pillClass = [
    'dsh-pm-pill',
    state.status === 'paused_need_input' || state.phase === 'wrapping_up'
      ? 'dsh-pm-pill--warn'
      : state.status === 'stopped_circuit_breaker'
        ? 'dsh-pm-pill--error'
        : active
          ? 'dsh-pm-pill--active'
          : '',
  ].filter(Boolean).join(' ');

  const pillLabel = (() => {
    if (state.status === 'armed') {
      return `${t('pill.armed')} · ${formatPresetMinutes(Math.round(state.budgetMs / 60_000))}`;
    }
    if (state.status === 'running' || state.status === 'recovering') {
      return formatDurationMs(remainingMs, { showSeconds: remainingMs < 120_000 });
    }
    if (state.status === 'paused_user' || state.status === 'paused_need_input') {
      return t(`status.${state.status}`);
    }
    return '';
  })();

  const runAction = async (fn: () => Promise<unknown>, closeAfter = false): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      if (closeAfter) setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const popoverNode = open && typeof document !== 'undefined'
    ? createPortal(
        <div
          ref={popoverRef}
          className="dsh-pm-popover"
          style={{ top: coords.top, left: coords.left }}
          role="dialog"
          aria-label={t('popover.title')}
          data-persistent-popover
        >
          <div className="dsh-pm-popover-head">
            <span className="dsh-pm-popover-title">
              <span className="dsh-pm-infinity" aria-hidden>∞</span>
              {t('popover.title')}
            </span>
            <button
              type="button"
              className="dsh-pm-btn dsh-pm-btn--sm"
              onClick={() => setOpen(false)}
              aria-label={t('dock.dismiss')}
            >
              ✕
            </button>
          </div>
          <p className="dsh-pm-popover-sub">{t('popover.subtitle')}</p>

          {!active ? (
            <>
              <span className="dsh-pm-label">{t('popover.duration')}</span>
              <div className="dsh-pm-presets">
                {DURATION_PRESETS_MINUTES.filter(m => m <= config.maxDurationMinutes).map((minutes) => (
                  <button
                    key={minutes}
                    type="button"
                    className={`dsh-pm-preset-btn${durationMinutes === minutes ? ' dsh-pm-preset-btn--selected' : ''}`}
                    onClick={() => setDurationMinutes(minutes)}
                  >
                    {formatPresetMinutes(minutes)}
                  </button>
                ))}
              </div>

              <div className="dsh-pm-grid-2">
                <label>
                  <span className="dsh-pm-label">{t('popover.customMinutes')}</span>
                  <input
                    className="dsh-pm-input"
                    type="number"
                    min={1}
                    max={config.maxDurationMinutes}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Math.max(1, Number(e.target.value) || 1))}
                  />
                </label>
                <label>
                  <span className="dsh-pm-label">{t('popover.maxTurns')}</span>
                  <input
                    className="dsh-pm-input"
                    type="number"
                    min={1}
                    max={500}
                    value={maxTurns}
                    onChange={(e) => setMaxTurns(Math.max(1, Number(e.target.value) || 1))}
                  />
                </label>
              </div>

              <label className="dsh-pm-checkbox-row">
                <input
                  type="checkbox"
                  checked={requireSelfAudit}
                  onChange={(e) => setRequireSelfAudit(e.target.checked)}
                />
                <span>
                  {t('popover.selfAudit')}
                  <span className="dsh-pm-checkbox-hint">{t('popover.selfAuditHint')}</span>
                </span>
              </label>

              <div className="dsh-pm-btn-row">
                <button
                  type="button"
                  className="dsh-pm-btn dsh-pm-btn--primary"
                  disabled={busy}
                  onClick={() => void runAction(
                    () => store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit }),
                    true,
                  )}
                >
                  ∞ {t('popover.armBtn')}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="dsh-pm-btn-row" style={{ marginBottom: 10 }}>
                {state.status === 'armed' ? (
                  <button
                    type="button"
                    className="dsh-pm-btn dsh-pm-btn--danger"
                    style={{ flex: 1 }}
                    disabled={busy}
                    onClick={() => void runAction(() => store.dismiss(sessionId), true)}
                  >
                    {t('popover.disarmBtn')}
                  </button>
                ) : (
                  <>
                    {state.status === 'running' || state.status === 'recovering' ? (
                      <button
                        type="button"
                        className="dsh-pm-btn"
                        disabled={busy}
                        onClick={() => void runAction(() => store.pause(sessionId, false))}
                      >
                        {t('popover.pauseBtn')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="dsh-pm-btn dsh-pm-btn--primary"
                        disabled={busy}
                        onClick={() => void runAction(() => store.resume(sessionId, true), true)}
                      >
                        {t('popover.resumeBtn')}
                      </button>
                    )}
                    <button
                      type="button"
                      className="dsh-pm-btn"
                      disabled={busy}
                      onClick={() => void runAction(() => store.extend(sessionId, { addMinutes: 30 }))}
                    >
                      {t('popover.extend30')}
                    </button>
                    <button
                      type="button"
                      className="dsh-pm-btn"
                      disabled={busy}
                      onClick={() => void runAction(() => store.extend(sessionId, { addMinutes: 60 }))}
                    >
                      {t('popover.extend60')}
                    </button>
                    <button
                      type="button"
                      className="dsh-pm-btn dsh-pm-btn--danger"
                      disabled={busy}
                      onClick={() => void runAction(() => store.stop(sessionId, true), true)}
                    >
                      {t('popover.stopBtn')}
                    </button>
                  </>
                )}
              </div>
            </>
          )}

          {error && <p className="dsh-pm-error" role="alert">{error}</p>}
          <p className="dsh-pm-cost-note">{t('popover.costNotice')}</p>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={pillClass}
        aria-pressed={active}
        aria-expanded={open}
        title={active ? t('pill.activeTitle') : t('pill.enableTitle')}
        data-persistent-toggle
        onClick={() => setOpen(v => !v)}
      >
        {isRunning && <span className="dsh-pm-dot dsh-pm-dot--pulse" aria-hidden />}
        <span className="dsh-pm-infinity" aria-hidden>∞</span>
        {pillLabel && <span className="dsh-pm-mono">{pillLabel}</span>}
      </button>
      {popoverNode}
    </>
  );
}
