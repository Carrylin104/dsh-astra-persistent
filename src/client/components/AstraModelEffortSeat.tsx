/**
 * Embedded composer model + reasoning-effort / Persistent Mode seat.
 * Mounted into DSH's `conversation.input.model` slot with `priority: -100`.
 *
 * Renders two sleek inline controls right inside the composer toolbar:
 *   [ Model Name ▾ ]  [ Medium / ∞ Persistent ]
 *
 * - Clicking the model trigger opens a theme-following model picker menu
 *   (grouped by provider, with instant search when >4 models).
 * - Clicking the inline effort/Persistent pill opens the theme-following
 *   GPT-6.3 Astra liquid metaball + cosmic starfield reasoning & Persistent
 *   Mode slider directly above it.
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
import { translate, type PersistentLocale } from '../../shared/i18n.ts';
import type { SessionContextBridge } from '../context-bridge.ts';
import type { SessionModelBridge } from '../model-efforts.ts';
import type { PersistentClientStore } from '../store.ts';
import { AstraContextRing } from './AstraContextRing.tsx';
import { PersistentTogglePill } from './PersistentTogglePill.tsx';

export interface AstraModelEffortSeatProps {
  readonly sessionId: string;
  readonly locked?: boolean;
  readonly store: PersistentClientStore;
  readonly locale: PersistentLocale;
  readonly modelBridge?: SessionModelBridge;
  readonly contextBridge?: SessionContextBridge;
}

const EMPTY_MODEL_SNAP = {
  available: false,
  loading: false,
  status: 'idle',
  error: null,
  current: null,
  retainedEffort: undefined,
  activeChoice: null,
  choices: [],
} as const;

export function AstraModelEffortSeat({
  sessionId,
  locked = false,
  store,
  locale,
  modelBridge,
  contextBridge,
}: AstraModelEffortSeatProps) {
  const modelSnap = useSyncExternalStore(
    useCallback(
      (listener: () => void) => (modelBridge ? modelBridge.subscribe(listener) : () => {}),
      [modelBridge],
    ),
    () => (modelBridge ? modelBridge.getSnapshot() : EMPTY_MODEL_SNAP),
    () => (modelBridge ? modelBridge.getSnapshot() : EMPTY_MODEL_SNAP),
  );

  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [effortOpen, setEffortOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selecting, setSelecting] = useState(false);
  const [menuCoords, setMenuCoords] = useState<{ bottom: number; left: number }>({ bottom: 64, left: 16 });

  const modelBtnRef = useRef<HTMLButtonElement | null>(null);
  const modelMenuRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const t = useCallback(
    (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) =>
      translate(locale, key, params),
    [locale],
  );

  // Warm the model catalog as soon as the seat mounts so model name & effort pill appear immediately
  useEffect(() => {
    if (!modelBridge) return;
    modelBridge.load();
  }, [modelBridge]);

  useEffect(() => {
    if (modelMenuOpen) {
      modelBridge?.load();
      setQuery('');
      queueMicrotask(() => searchInputRef.current?.focus());
    }
  }, [modelMenuOpen, modelBridge]);

  useLayoutEffect(() => {
    if (!modelMenuOpen || !modelBtnRef.current) return;
    const rect = modelBtnRef.current.getBoundingClientRect();
    const width = Math.min(268, window.innerWidth - 24);
    const left = Math.max(12, Math.min(window.innerWidth - width - 12, rect.right - width));
    const bottom = Math.max(12, window.innerHeight - rect.top + 8);
    setMenuCoords({ bottom, left });
  }, [modelMenuOpen, modelSnap.choices.length]);

  useEffect(() => {
    if (!modelMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModelMenuOpen(false);
        modelBtnRef.current?.focus();
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (modelBtnRef.current?.contains(target) || modelMenuRef.current?.contains(target)) return;
      setModelMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [modelMenuOpen]);

  const showSearch = modelSnap.choices.length > 4;
  const activeChoice = modelSnap.activeChoice;

  const groupedChoices = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const map = new Map<string, { providerName: string; items: (typeof modelSnap.choices)[number][] }>();
    for (const c of modelSnap.choices) {
      if (terms.length > 0) {
        const haystack = `${c.modelName} ${c.modelId} ${c.providerName} ${c.description ?? ''}`.toLowerCase();
        if (!terms.every(term => haystack.includes(term))) continue;
      }
      const bucket = map.get(c.providerId) ?? { providerName: c.providerName, items: [] };
      bucket.items.push(c);
      map.set(c.providerId, bucket);
    }
    return [...map.entries()];
  }, [modelSnap.choices, query]);

  const modelLabel = activeChoice
    ? activeChoice.modelName
    : modelSnap.loading
      ? t('astra.loadingModels')
      : t('astra.chooseModel');

  const handleSelectModel = async (item: (typeof modelSnap.choices)[number]) => {
    if (!modelBridge || selecting) return;
    setSelecting(true);
    try {
      await modelBridge.select({
        provider: item.providerId,
        model: item.modelId,
        ...(item.defaultEffort ? { reasoningEffort: item.defaultEffort } : {}),
      });
      setModelMenuOpen(false);
    } finally {
      setSelecting(false);
    }
  };

  // If this session cannot select models (e.g. non-continuable subagent), still keep Persistent pill accessible
  const showModelTrigger = Boolean(modelBridge && modelSnap.available);

  const modelMenuPortal = modelMenuOpen && typeof document !== 'undefined'
    ? createPortal(
        <div
          ref={modelMenuRef}
          className="dsh-astra-model-menu"
          style={{ bottom: menuCoords.bottom, left: menuCoords.left }}
          role="menu"
          aria-label={t('astra.selectModel')}
          data-astra-model-menu
        >
          {showSearch && (
            <input
              ref={searchInputRef}
              type="search"
              className="dsh-astra-model-search"
              placeholder={t('astra.searchModels')}
              aria-label={t('astra.searchModels')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          )}

          {modelSnap.loading && modelSnap.choices.length === 0 ? (
            <div className="dsh-astra-empty">{t('astra.loadingModels')}</div>
          ) : groupedChoices.length === 0 ? (
            <div className="dsh-astra-empty">
              {query.trim() ? t('astra.noMatchingModels') : t('astra.noModels')}
            </div>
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
                        role="menuitemradio"
                        aria-checked={isSelected}
                        className={`dsh-astra-model-item${isSelected ? ' dsh-astra-model-item--selected' : ''}`}
                        disabled={selecting || locked}
                        onClick={() => void handleSelectModel(item)}
                      >
                        <span className="dsh-astra-model-name" title={item.modelName}>
                          {item.modelName}
                        </span>
                        <span className="dsh-astra-model-meta">
                          {item.efforts.length > 0 && (
                            <span className="dsh-astra-model-tiers">
                              {item.efforts.length} {locale === 'zh' ? '档' : 'tiers'}
                            </span>
                          )}
                          {isSelected && (
                            <svg viewBox="0 0 14 14" width="13" height="13" fill="none" aria-hidden>
                              <path
                                d="M2.5 7.2L5.5 10.2L11.5 3.8"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>,
        document.body,
      )
    : null;

  return (
    <div className="dsh-astra-seat" data-astra-model-seat>
      {showModelTrigger && (
        <>
          <button
            ref={modelBtnRef}
            type="button"
            className="dsh-astra-model-btn"
            disabled={locked}
            aria-haspopup="menu"
            aria-expanded={modelMenuOpen}
            aria-label={t('astra.modelTriggerAria', { model: modelLabel })}
            title={modelLabel}
            data-astra-model-trigger
            onClick={() => {
              setEffortOpen(false);
              setContextOpen(false);
              setModelMenuOpen(v => !v);
            }}
          >
            {/* Compact model icon shown on narrow layouts via DSH responsive CSS vars */}
            <svg
              className="dsh-astra-model-icon"
              viewBox="0 0 16 16"
              width="15"
              height="15"
              fill="none"
              strokeWidth="1.2"
              aria-hidden
            >
              <ellipse cx="7.5" cy="4" rx="5.2" ry="2" stroke="currentColor" />
              <path d="M2.3 4v8c0 1.1 2.3 2 5.2 2s5.2-.9 5.2-2V4" stroke="currentColor" />
              <path d="M2.3 8c0 1.1 2.3 2 5.2 2s5.2-.9 5.2-2" stroke="currentColor" />
            </svg>
            <span className="dsh-astra-model-text">{modelLabel}</span>
          </button>
          {modelMenuPortal}
        </>
      )}

      <PersistentTogglePill
        sessionId={sessionId}
        store={store}
        locale={locale}
        modelBridge={modelBridge}
        variant="effort-pill"
        disabled={locked}
        open={effortOpen}
        onOpenChange={(next) => {
          if (next) {
            setModelMenuOpen(false);
            setContextOpen(false);
          }
          setEffortOpen(next);
        }}
      />

      {contextBridge && (
        <AstraContextRing
          sessionId={sessionId}
          store={store}
          locale={locale}
          contextBridge={contextBridge}
          modelName={activeChoice?.modelName}
          open={contextOpen}
          onOpenChange={(next) => {
            if (next) {
              setModelMenuOpen(false);
              setEffortOpen(false);
            }
            setContextOpen(next);
          }}
        />
      )}
    </div>
  );
}
