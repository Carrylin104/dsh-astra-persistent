/**
 * GPT-6.3 Astra style `∞ Persistent` toggle pill & cosmic metaball popover.
 * Mounted into `conversation.input.right`.
 *
 * Unifies:
 * - Mainstream model reasoning effort slider (reads & switches real DSH session
 *   models & efforts across OpenAI, Claude, DeepSeek, Gemini, Qwen, Kimi, GLM,
 *   Grok, etc. via `modelDirectories`, with budget-preset fallback)
 * - Signature liquid white metaball drag-and-hold `∞` Persistent Mode trigger
 * - Inline model switcher (`<Model Name> ›`)
 * - Collapsible budget / max turns / Self-Audit tuning drawer (`⚡`) & active
 *   controls (Pause / Resume / +30m / Stop)
 */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import {
  DURATION_PRESETS_MINUTES,
  formatDurationMs,
  formatPresetMinutes,
} from '../../shared/duration.ts';
import { translate, type PersistentLocale } from '../../shared/i18n.ts';
import { isActivePersistentStatus } from '../../shared/types.ts';
import {
  formatCompactEffortLabel,
  resolveUltraEffortId,
  ULTRA_STOP_ID,
  type SessionModelBridge,
} from '../model-efforts.ts';
import {
  useLiveNow,
  usePersistentConfig,
  usePersistentSession,
  type PersistentClientStore,
} from '../store.ts';
import {
  AstraCosmicSlider,
  type AstraSliderPhase,
  type AstraSliderStop,
} from './AstraCosmicSlider.tsx';

export interface PersistentTogglePillProps {
  readonly sessionId: string;
  readonly store: PersistentClientStore;
  readonly locale: PersistentLocale;
  readonly modelBridge?: SessionModelBridge;
  /**
   * `'standalone'` renders the classic `∞` pill; `'effort-pill'` renders the
   * inline reasoning-effort / Persistent pill embedded right beside the model
   * name inside `conversation.input.model`.
   */
  readonly variant?: 'standalone' | 'effort-pill';
  readonly disabled?: boolean;
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
}

const FALLBACK_MODEL_SNAPSHOT = {
  available: false,
  loading: false,
  status: 'idle',
  error: null,
  current: null,
  retainedEffort: undefined,
  activeChoice: null,
  choices: [],
} as const;

export function PersistentTogglePill({
  sessionId,
  store,
  locale,
  modelBridge,
  variant = 'standalone',
  disabled = false,
  open: controlledOpen,
  onOpenChange,
}: PersistentTogglePillProps) {
  const state = usePersistentSession(store, sessionId);
  const config = usePersistentConfig(store);
  const isRunning = state.status === 'running' || state.status === 'recovering';
  const now = useLiveNow(store, isRunning);

  const modelSnap = useSyncExternalStore(
    useCallback(
      (listener: () => void) => (modelBridge ? modelBridge.subscribe(listener) : () => {}),
      [modelBridge],
    ),
    () => (modelBridge ? modelBridge.getSnapshot() : FALLBACK_MODEL_SNAPSHOT),
    () => (modelBridge ? modelBridge.getSnapshot() : FALLBACK_MODEL_SNAPSHOT),
  );

  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
  const setOpen = useCallback((next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === 'function' ? next(open) : next;
    if (controlledOpen === undefined) {
      setUncontrolledOpen(resolved);
    }
    onOpenChange?.(resolved);
  }, [open, controlledOpen, onOpenChange]);
  const [drawerMode, setDrawerMode] = useState<'none' | 'tune' | 'models'>('none');
  const [durationMinutes, setDurationMinutes] = useState<number>(config.defaultDurationMinutes);
  const [maxTurns, setMaxTurns] = useState<number>(config.maxTurns);
  const [requireSelfAudit, setRequireSelfAudit] = useState<boolean>(config.requireSelfAudit);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ bottom: number; left: number }>({ bottom: 64, left: 16 });

  const [sliderVisual, setSliderVisual] = useState<{
    phase: AstraSliderPhase;
    previewIndex: number;
    holdProgress: number;
  }>({
    phase: 'normal',
    previewIndex: 1,
    holdProgress: 0,
  });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const t = useCallback(
    (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) =>
      translate(locale, key, params),
    [locale],
  );

  // Load model catalog when popover opens
  useEffect(() => {
    if (!open) {
      setDrawerMode('none');
      return;
    }
    modelBridge?.load();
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
  }, [open, modelBridge, state.status, state.budgetMs, state.maxTurns, state.requireSelfAudit, config]);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const syncPosition = () => {
      const el = triggerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const popWidth = 252;
      const left = Math.max(12, Math.min(window.innerWidth - popWidth - 12, rect.right - popWidth));
      const bottom = Math.max(12, window.innerHeight - rect.top + 8);
      setCoords(prev => (Math.abs(prev.bottom - bottom) < 0.5 && Math.abs(prev.left - left) < 0.5 ? prev : { bottom, left }));
    };
    syncPosition();
    const rafId = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(syncPosition) : 0;
    window.addEventListener('resize', syncPosition);
    window.addEventListener('scroll', syncPosition, true);
    return () => {
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncPosition);
      window.removeEventListener('scroll', syncPosition, true);
    };
  }, [open, drawerMode, state.status]);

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
  const ultraActive = state.ultraMode === true;
  const effectiveNow = state.pausedAt ?? now;
  const remainingMs = state.deadlineAt !== undefined
    ? Math.max(0, state.deadlineAt - effectiveNow)
    : state.budgetMs;

  // Build slider stops: prefer real model reasoning efforts + Codex-style `Ultra`
  // stop (`xhigh`/top effort + proactive parallel subagents); otherwise use duration presets.
  const activeChoice = modelSnap.activeChoice;
  const hasModelEfforts = Boolean(modelSnap.available && activeChoice && activeChoice.efforts.length >= 2);
  const customUltraEffort = state.ultraEffort;
  const ultraWireEffort = useMemo(
    () => (hasModelEfforts && activeChoice ? resolveUltraEffortId(activeChoice.efforts, customUltraEffort) : undefined),
    [hasModelEfforts, activeChoice, customUltraEffort],
  );
  const ultraSelectableEfforts = useMemo(
    () => (hasModelEfforts && activeChoice
      ? activeChoice.efforts.filter(e => {
          const lower = e.id.trim().toLowerCase();
          return lower !== 'off' && lower !== 'none';
        })
      : []),
    [hasModelEfforts, activeChoice],
  );

  const budgetPresets = useMemo(
    () => DURATION_PRESETS_MINUTES.filter(m => m <= config.maxDurationMinutes),
    [config.maxDurationMinutes],
  );

  const sliderStops: readonly AstraSliderStop[] = useMemo(() => {
    if (hasModelEfforts && activeChoice) {
      return [
        ...activeChoice.efforts.map(e => ({ id: e.id, label: e.label })),
        { id: ULTRA_STOP_ID, label: 'Ultra' },
      ];
    }
    return budgetPresets.map(m => ({ id: String(m), label: formatPresetMinutes(m) }));
  }, [hasModelEfforts, activeChoice, budgetPresets]);

  const selectedStopIndex = useMemo(() => {
    if (hasModelEfforts && activeChoice) {
      if (ultraActive) {
        return sliderStops.length - 1;
      }
      const currentEffort = modelSnap.current?.reasoningEffort ?? activeChoice.defaultEffort;
      if (currentEffort) {
        const idx = activeChoice.efforts.findIndex(e => e.id === currentEffort);
        if (idx >= 0) return idx;
      }
      return Math.min(1, Math.max(0, activeChoice.efforts.length - 1));
    }
    let bestIdx = 0;
    let bestDiff = Infinity;
    budgetPresets.forEach((m, idx) => {
      const diff = Math.abs(m - durationMinutes);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [hasModelEfforts, activeChoice, ultraActive, sliderStops.length, modelSnap.current?.reasoningEffort, budgetPresets, durationMinutes]);

  const runAction = useCallback(async (fn: () => Promise<unknown>, closeAfter = false): Promise<void> => {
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
  }, []);

  const handleSelectStop = useCallback((index: number) => {
    if (hasModelEfforts && activeChoice && modelBridge) {
      const stop = sliderStops[index];
      if (!stop) return;
      if (stop.id === ULTRA_STOP_ID) {
        void runAction(async () => {
          if (ultraWireEffort) {
            await modelBridge.select({
              provider: activeChoice.providerId,
              model: activeChoice.modelId,
              reasoningEffort: ultraWireEffort,
            });
          }
          await store.setUltra(sessionId, true);
        });
        return;
      }
      const effort = activeChoice.efforts[index];
      if (!effort) return;
      void runAction(async () => {
        if (ultraActive) {
          await store.setUltra(sessionId, false);
        }
        await modelBridge.select({
          provider: activeChoice.providerId,
          model: activeChoice.modelId,
          reasoningEffort: effort.id,
        });
      });
      return;
    }
    const mins = budgetPresets[index];
    if (mins !== undefined) {
      setDurationMinutes(mins);
    }
  }, [hasModelEfforts, activeChoice, modelBridge, sliderStops, ultraWireEffort, ultraActive, store, sessionId, budgetPresets, runAction]);

  const handleEngagePersistent = useCallback(() => {
    void runAction(async () => {
      // If current model effort is explicitly 'off', elevate to highest effort so Persistent Mode reasons deeply
      if (hasModelEfforts && activeChoice && modelBridge) {
        const currentEffort = modelSnap.current?.reasoningEffort;
        if (currentEffort === 'off' || currentEffort === 'none') {
          const topEffort = activeChoice.efforts[activeChoice.efforts.length - 1];
          if (topEffort && topEffort.id !== currentEffort) {
            await modelBridge.select({
              provider: activeChoice.providerId,
              model: activeChoice.modelId,
              reasoningEffort: topEffort.id,
            });
          }
        }
      }
      await store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit });
    });
  }, [
    hasModelEfforts,
    activeChoice,
    modelBridge,
    modelSnap.current?.reasoningEffort,
    store,
    sessionId,
    durationMinutes,
    maxTurns,
    requireSelfAudit,
    runAction,
  ]);

  const handleDisengagePersistent = useCallback((targetIndex: number) => {
    void runAction(async () => {
      if (state.status === 'armed') {
        await store.dismiss(sessionId);
      } else if (active) {
        await store.stop(sessionId, true);
      }
      if (hasModelEfforts && activeChoice && modelBridge) {
        const stop = sliderStops[targetIndex];
        if (stop?.id === ULTRA_STOP_ID) {
          if (ultraWireEffort) {
            await modelBridge.select({
              provider: activeChoice.providerId,
              model: activeChoice.modelId,
              reasoningEffort: ultraWireEffort,
            });
          }
          await store.setUltra(sessionId, true);
          return;
        }
        if (ultraActive) {
          await store.setUltra(sessionId, false);
        }
        const effort = activeChoice.efforts[targetIndex];
        if (effort) {
          await modelBridge.select({
            provider: activeChoice.providerId,
            model: activeChoice.modelId,
            reasoningEffort: effort.id,
          });
        }
      } else {
        const mins = budgetPresets[targetIndex];
        if (mins !== undefined) setDurationMinutes(mins);
      }
    });
  }, [
    state.status,
    active,
    store,
    sessionId,
    hasModelEfforts,
    activeChoice,
    modelBridge,
    sliderStops,
    ultraWireEffort,
    ultraActive,
    budgetPresets,
    runAction,
  ]);

  const handlePickUltraEffort = useCallback((choice: string) => {
    if (!hasModelEfforts || !activeChoice || !modelBridge) return;
    const nextWire = resolveUltraEffortId(activeChoice.efforts, choice);
    void runAction(async () => {
      if (nextWire) {
        await modelBridge.select({
          provider: activeChoice.providerId,
          model: activeChoice.modelId,
          reasoningEffort: nextWire,
        });
      }
      await store.setUltra(sessionId, true, choice);
    });
  }, [hasModelEfforts, activeChoice, modelBridge, store, sessionId, runAction]);

  const handleResetOrExtend = () => {
    if (active && state.status !== 'armed') {
      void runAction(() => store.extend(sessionId, { addMinutes: 30 }));
    } else {
      setDurationMinutes(config.defaultDurationMinutes);
      setMaxTurns(config.maxTurns);
      setRequireSelfAudit(config.requireSelfAudit);
      void runAction(async () => {
        if (ultraActive) {
          await store.setUltra(sessionId, false);
        }
        if (hasModelEfforts && activeChoice && activeChoice.defaultEffort && modelBridge) {
          await modelBridge.select({
            provider: activeChoice.providerId,
            model: activeChoice.modelId,
            reasoningEffort: activeChoice.defaultEffort,
          });
        }
      });
    }
  };

  // Dynamic header copy following the GPT-6.3 Astra & Codex Ultra choreography
  const isPersistentVisual =
    sliderVisual.phase === 'persistent'
    || sliderVisual.phase === 'holding'
    || sliderVisual.phase === 'approaching'
    || sliderVisual.phase === 'detaching';

  const previewStop = sliderStops[sliderVisual.previewIndex] ?? sliderStops[selectedStopIndex];
  const isUltraVisual = !isPersistentVisual && previewStop?.id === ULTRA_STOP_ID;

  const headerTitle = (() => {
    if (isPersistentVisual) {
      return ultraActive ? 'Ultra · Persistent' : t('astra.persistent');
    }
    return previewStop?.label ?? t('brand.name');
  })();

  const headerSubtitle = (() => {
    if (sliderVisual.phase === 'holding') {
      return { text: t('astra.holdToEnable'), clickable: false, tone: 'hold' as const };
    }
    if (sliderVisual.phase === 'approaching' || sliderVisual.phase === 'detaching') {
      return { text: t('astra.quotaWarning'), clickable: false, tone: 'warn' as const };
    }
    if (isUltraVisual && activeChoice) {
      const wireLabel = ultraWireEffort ?? 'xhigh';
      return {
        text: locale === 'zh'
          ? `${activeChoice.modelName} · ${wireLabel} + 并行子代理`
          : `${activeChoice.modelName} · ${wireLabel} + Subagents`,
        clickable: modelSnap.choices.length > 0,
        tone: 'ultra' as const,
      };
    }
    if (activeChoice) {
      const budgetSuffix = active
        ? isRunning
          ? ` · ${formatDurationMs(remainingMs, { showSeconds: remainingMs < 120_000 })}`
          : ` · ${formatPresetMinutes(Math.round(state.budgetMs / 60_000))}`
        : '';
      return {
        text: `${activeChoice.modelName}${budgetSuffix}`,
        clickable: modelSnap.choices.length > 0,
        tone: 'default' as const,
      };
    }
    return {
      text: t('astra.budgetSubtitle', {
        budget: formatPresetMinutes(durationMinutes),
        turns: maxTurns,
      }),
      clickable: true,
      tone: 'default' as const,
    };
  })();

  const activeEffortStop = hasModelEfforts && activeChoice
    ? sliderStops[selectedStopIndex]
    : undefined;

  const activeEffortId = ultraActive
    ? 'ultra'
    : activeEffortStop?.id?.toLowerCase();
  const activeEffortLabel = ultraActive
    ? 'Ultra'
    : activeEffortStop
      ? formatCompactEffortLabel(activeEffortStop.id, activeEffortStop.label)
      : modelSnap.retainedEffort
        ? formatCompactEffortLabel(modelSnap.retainedEffort, modelSnap.retainedEffort)
        : undefined;

  const isEffortPill = variant === 'effort-pill';

  const pillClass = isEffortPill
    ? [
        'dsh-astra-effort-pill',
        state.status === 'paused_need_input' || state.phase === 'wrapping_up'
          ? 'dsh-astra-effort-pill--warn'
          : state.status === 'stopped_circuit_breaker'
            ? 'dsh-astra-effort-pill--error'
            : active
              ? 'dsh-astra-effort-pill--active'
              : !activeEffortLabel
                ? 'dsh-astra-effort-pill--neutral'
                : '',
      ].filter(Boolean).join(' ')
    : [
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
    const ultraPrefix = ultraActive ? 'Ultra · ' : '';
    if (state.status === 'armed') {
      return `${ultraPrefix}${t('pill.armed')} · ${formatPresetMinutes(Math.round(state.budgetMs / 60_000))}`;
    }
    if (state.status === 'running' || state.status === 'recovering') {
      return `${ultraPrefix}${formatDurationMs(remainingMs, { showSeconds: remainingMs < 120_000 })}`;
    }
    if (state.status === 'paused_user' || state.status === 'paused_need_input') {
      return `${ultraPrefix}${t(`status.${state.status}`)}`;
    }
    return '';
  })();

  const groupedChoices = useMemo(() => {
    const map = new Map<string, { providerName: string; items: typeof modelSnap.choices[number][] }>();
    for (const c of modelSnap.choices) {
      const bucket = map.get(c.providerId) ?? { providerName: c.providerName, items: [] };
      bucket.items.push(c);
      map.set(c.providerId, bucket);
    }
    return [...map.entries()];
  }, [modelSnap.choices]);

  const popoverNode = open && typeof document !== 'undefined'
    ? createPortal(
        <div
          ref={popoverRef}
          className={`dsh-astra-card${isPersistentVisual ? ' dsh-astra-card--cosmic' : isUltraVisual ? ' dsh-astra-card--ultra' : ''}`}
          style={{ bottom: coords.bottom, left: coords.left }}
          role="dialog"
          aria-label={t('popover.title')}
          data-persistent-popover
        >
          {/* Top 3-Column Astra Header */}
          <div className="dsh-astra-header">
            <button
              type="button"
              className={`dsh-astra-icon-btn${drawerMode === 'tune' ? ' dsh-astra-icon-btn--active' : ''}`}
              title={t('astra.tuneTooltip')}
              aria-label={t('astra.tuneTooltip')}
              aria-expanded={drawerMode === 'tune'}
              data-persistent-tune-btn
              onClick={() => setDrawerMode(m => (m === 'tune' ? 'none' : 'tune'))}
            >
              {/* Crisp lightning icon matching video left corner */}
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden>
                <path
                  d="M13 2.5L4.5 13.5h6.5l-1 8L19.5 10.5H13l0-8Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className="dsh-astra-title-stack">
              <div
                className={`dsh-astra-title${isPersistentVisual ? ' dsh-astra-title--violet' : isUltraVisual ? ' dsh-astra-title--ultra' : ''}`}
                data-persistent-header-title
              >
                {headerTitle}
              </div>

              {headerSubtitle.clickable ? (
                <button
                  type="button"
                  className="dsh-astra-subtitle dsh-astra-subtitle--btn"
                  data-persistent-subtitle
                  onClick={() =>
                    setDrawerMode(m =>
                      activeChoice && modelSnap.choices.length > 0
                        ? (m === 'models' ? 'none' : 'models')
                        : (m === 'tune' ? 'none' : 'tune'),
                    )
                  }
                >
                  <span>{headerSubtitle.text}</span>
                  <span className="dsh-astra-chevron" aria-hidden>›</span>
                </button>
              ) : (
                <div
                  className={`dsh-astra-subtitle${headerSubtitle.tone === 'hold' ? ' dsh-astra-subtitle--hold' : ''}${headerSubtitle.tone === 'warn' ? ' dsh-astra-subtitle--warn' : ''}`}
                  data-persistent-subtitle
                >
                  {headerSubtitle.text}
                </div>
              )}
            </div>

            <button
              type="button"
              className="dsh-astra-icon-btn"
              title={active && state.status !== 'armed' ? t('astra.extendTooltip') : t('astra.resetTooltip')}
              aria-label={active && state.status !== 'armed' ? t('astra.extendTooltip') : t('astra.resetTooltip')}
              disabled={busy}
              onClick={handleResetOrExtend}
            >
              {/* Crisp circular reset/loop icon matching video right corner */}
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden>
                <path
                  d="M20 12a8 8 0 1 1-2.34-5.66L20 8.5M20 4v4.5h-4.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {/* Hero Liquid Metaball + Cosmic Starfield Slider */}
          <div className="dsh-astra-slider-wrap">
            <AstraCosmicSlider
              stops={sliderStops}
              selectedIndex={selectedStopIndex}
              persistentActive={active}
              disabled={busy}
              orbAriaEnable={t('astra.orbAriaEnable')}
              orbAriaDisable={t('astra.orbAriaDisable')}
              onSelectStop={handleSelectStop}
              onEngagePersistent={handleEngagePersistent}
              onDisengagePersistent={handleDisengagePersistent}
              onVisualChange={setSliderVisual}
            />
          </div>

          {/* Compact Ultra Effort Override Selector (Auto = xhigh/max, or pick any model tier) */}
          {ultraActive && ultraSelectableEfforts.length > 0 && (
            <div className="dsh-astra-ultra-bar" data-ultra-effort-picker>
              <span className="dsh-astra-ultra-label">{locale === 'zh' ? '推理档位' : 'Effort'}</span>
              <div className="dsh-astra-ultra-chips" role="radiogroup" aria-label={locale === 'zh' ? 'Ultra 推理档位' : 'Ultra reasoning effort'}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={!customUltraEffort}
                  className={`dsh-astra-ultra-chip${!customUltraEffort ? ' dsh-astra-ultra-chip--selected' : ''}`}
                  title={locale === 'zh' ? '自动：优先 xhigh，无则使用模型最高档位' : 'Auto: uses xhigh when available, otherwise max reasoning tier'}
                  disabled={busy}
                  onClick={() => handlePickUltraEffort('auto')}
                >
                  {locale === 'zh' ? '自动' : 'Auto'}
                </button>
                {ultraSelectableEfforts.map((effort) => {
                  const isSelected = customUltraEffort?.toLowerCase() === effort.id.toLowerCase();
                  return (
                    <button
                      key={effort.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`dsh-astra-ultra-chip${isSelected ? ' dsh-astra-ultra-chip--selected' : ''}`}
                      disabled={busy}
                      onClick={() => handlePickUltraEffort(effort.id)}
                    >
                      {formatCompactEffortLabel(effort.id, effort.label)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Running / Paused Quick Control Bar (compact, appears only when session is active & started) */}
          {active && state.status !== 'armed' && (
            <div className="dsh-astra-active-bar">
              {state.status === 'running' || state.status === 'recovering' ? (
                <button
                  type="button"
                  className="dsh-astra-chip-btn"
                  disabled={busy}
                  onClick={() => void runAction(() => store.pause(sessionId, false))}
                >
                  {t('popover.pauseBtn')}
                </button>
              ) : (
                <button
                  type="button"
                  className="dsh-astra-chip-btn dsh-astra-chip-btn--violet"
                  disabled={busy}
                  onClick={() => void runAction(() => store.resume(sessionId, true), true)}
                >
                  {t('popover.resumeBtn')}
                </button>
              )}
              <button
                type="button"
                className="dsh-astra-chip-btn"
                disabled={busy}
                onClick={() => void runAction(() => store.extend(sessionId, { addMinutes: 30 }))}
              >
                {t('popover.extend30')}
              </button>
              <button
                type="button"
                className="dsh-astra-chip-btn"
                disabled={busy}
                onClick={() => void runAction(() => store.extend(sessionId, { addMinutes: 60 }))}
              >
                {t('popover.extend60')}
              </button>
              <button
                type="button"
                className="dsh-astra-chip-btn dsh-astra-chip-btn--danger"
                disabled={busy}
                onClick={() => void runAction(() => store.stop(sessionId, true), true)}
              >
                {t('popover.stopBtn')}
              </button>
            </div>
          )}

          {/* Collapsible Model Switcher Drawer (clicking `<Model Name> ›`) */}
          {drawerMode === 'models' && (
            <div className="dsh-astra-drawer" data-persistent-model-drawer>
              <div className="dsh-astra-drawer-title">{t('astra.selectModel')}</div>
              {groupedChoices.length === 0 ? (
                <div className="dsh-astra-empty">{t('astra.noModels')}</div>
              ) : (
                <div className="dsh-astra-model-list">
                  {groupedChoices.map(([providerId, group]) => (
                    <div key={providerId} className="dsh-astra-model-group">
                      <div className="dsh-astra-model-provider">{group.providerName}</div>
                      {group.items.map((item) => {
                        const isSelected =
                          activeChoice?.providerId === item.providerId
                          && activeChoice?.modelId === item.modelId;
                        return (
                          <button
                            key={`${item.providerId}:${item.modelId}`}
                            type="button"
                            className={`dsh-astra-model-item${isSelected ? ' dsh-astra-model-item--selected' : ''}`}
                            disabled={busy}
                            onClick={() => {
                              if (!modelBridge) return;
                              void runAction(async () => {
                                await modelBridge.select({
                                  provider: item.providerId,
                                  model: item.modelId,
                                  reasoningEffort: item.defaultEffort ?? item.efforts[item.efforts.length - 1]?.id,
                                });
                                setDrawerMode('none');
                              });
                            }}
                          >
                            <span className="dsh-astra-model-name">{item.modelName}</span>
                            {item.efforts.length > 0 && (
                              <span className="dsh-astra-model-tiers">
                                {item.efforts.length} {locale === 'zh' ? '档' : 'tiers'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Collapsible Budget & Guardrails Drawer (clicking `⚡`) */}
          {drawerMode === 'tune' && (
            <div className="dsh-astra-drawer" data-persistent-tune-drawer>
              <span className="dsh-astra-drawer-label">{t('popover.duration')}</span>
              <div className="dsh-astra-presets">
                {budgetPresets.map((minutes) => (
                  <button
                    key={minutes}
                    type="button"
                    className={`dsh-astra-preset-btn${durationMinutes === minutes ? ' dsh-astra-preset-btn--selected' : ''}`}
                    onClick={() => setDurationMinutes(minutes)}
                  >
                    {formatPresetMinutes(minutes)}
                  </button>
                ))}
              </div>

              <div className="dsh-astra-grid-2">
                <label>
                  <span className="dsh-astra-drawer-label">{t('popover.customMinutes')}</span>
                  <input
                    className="dsh-astra-input"
                    type="number"
                    min={1}
                    max={config.maxDurationMinutes}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Math.max(1, Number(e.target.value) || 1))}
                  />
                </label>
                <label>
                  <span className="dsh-astra-drawer-label">{t('popover.maxTurns')}</span>
                  <input
                    className="dsh-astra-input"
                    type="number"
                    min={1}
                    max={500}
                    value={maxTurns}
                    onChange={(e) => setMaxTurns(Math.max(1, Number(e.target.value) || 1))}
                  />
                </label>
              </div>

              <label className="dsh-astra-check">
                <input
                  type="checkbox"
                  checked={requireSelfAudit}
                  onChange={(e) => setRequireSelfAudit(e.target.checked)}
                />
                <span>
                  {t('popover.selfAudit')}
                  <span className="dsh-astra-check-hint">{t('popover.selfAuditHint')}</span>
                </span>
              </label>

              {!active ? (
                <button
                  type="button"
                  className="dsh-astra-cta"
                  disabled={busy}
                  onClick={() => void runAction(
                    () => store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit }),
                    false,
                  )}
                >
                  ∞ {t('popover.armBtn')}
                </button>
              ) : state.status === 'armed' ? (
                <div className="dsh-astra-active-bar" style={{ marginTop: 4 }}>
                  <button
                    type="button"
                    className="dsh-astra-chip-btn dsh-astra-chip-btn--violet"
                    style={{ flex: 1 }}
                    disabled={busy}
                    onClick={() => void runAction(
                      () => store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit }),
                    )}
                  >
                    {t('settings.save')}
                  </button>
                  <button
                    type="button"
                    className="dsh-astra-chip-btn dsh-astra-chip-btn--danger"
                    disabled={busy}
                    onClick={() => void runAction(() => store.dismiss(sessionId), true)}
                  >
                    {t('popover.disarmBtn')}
                  </button>
                </div>
              ) : null}
            </div>
          )}

          {error && <p className="dsh-pm-error" role="alert">{error}</p>}
        </div>,
        document.body,
      )
    : null;

  const triggerTitle = active
    ? t('pill.activeTitle')
    : isEffortPill && activeEffortLabel
      ? t('astra.effortPillAria', { label: activeEffortLabel })
      : t('pill.enableTitle');

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={pillClass}
        disabled={disabled}
        aria-pressed={active}
        aria-expanded={open}
        aria-label={triggerTitle}
        title={triggerTitle}
        data-persistent-toggle
        data-astra-effort-trigger={isEffortPill ? '' : undefined}
        data-effort-tier={isEffortPill && !active ? (activeEffortId ?? 'none') : undefined}
        onClick={() => setOpen(v => !v)}
      >
        {isRunning && <span className="dsh-pm-dot dsh-pm-dot--pulse" aria-hidden />}
        {(!isEffortPill || active || !activeEffortLabel) && (
          <span className="dsh-pm-infinity" aria-hidden>∞</span>
        )}
        {active && pillLabel ? (
          <span className="dsh-pm-mono">{pillLabel}</span>
        ) : isEffortPill && activeEffortLabel ? (
          <span>{activeEffortLabel}</span>
        ) : pillLabel ? (
          <span className="dsh-pm-mono">{pillLabel}</span>
        ) : null}
      </button>
      {popoverNode}
    </>
  );
}
