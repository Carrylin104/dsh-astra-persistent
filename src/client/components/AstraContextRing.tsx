/**
 * Enriched interactive Context & Token Telemetry Ring (`AstraContextRing`).
 * Mounted inline right next to the effort/Ultra/Persistent pill inside
 * `conversation.input.model`.
 *
 * Displays:
 * - Color-coded circular occupancy gauge + live percentage
 * - Multi-segment context composition bar (System / Tools / Messages / Free)
 * - Exact token breakdown with window shares & remaining headroom
 * - Cumulative session Input / Output / Cache Read / Cache Write & KV Cache Hit Rate
 * - One-click `/compact` action powered by DSH's Host compaction service
 */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import type { PersistentLocale } from '../../shared/i18n.ts';
import { isActivePersistentStatus } from '../../shared/types.ts';
import {
  EMPTY_CONTEXT_SNAPSHOT,
  formatCompactTokens,
  type ContextHealthLevel,
  type SessionContextBridge,
} from '../context-bridge.ts';
import { usePersistentSession, type PersistentClientStore } from '../store.ts';

export interface AstraContextRingProps {
  readonly sessionId: string;
  readonly store: PersistentClientStore;
  readonly locale: PersistentLocale;
  readonly contextBridge?: SessionContextBridge;
  readonly modelName?: string;
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
}

const RING_RADIUS = 5.6;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function healthLabel(health: ContextHealthLevel, locale: PersistentLocale): string {
  if (locale === 'zh') {
    switch (health) {
      case 'critical': return '临界';
      case 'high': return '偏高';
      case 'moderate': return '适中';
      case 'healthy': return '充裕';
      default: return '待命';
    }
  }
  switch (health) {
    case 'critical': return 'Critical';
    case 'high': return 'High';
    case 'moderate': return 'Moderate';
    case 'healthy': return 'Optimal';
    default: return 'Ready';
  }
}

export function AstraContextRing({
  sessionId,
  store,
  locale,
  contextBridge,
  modelName,
  open: controlledOpen,
  onOpenChange,
}: AstraContextRingProps) {
  const snap = useSyncExternalStore(
    useCallback(
      (listener: () => void) => (contextBridge ? contextBridge.subscribe(listener) : () => {}),
      [contextBridge],
    ),
    () => (contextBridge ? contextBridge.getSnapshot() : EMPTY_CONTEXT_SNAPSHOT),
    () => (contextBridge ? contextBridge.getSnapshot() : EMPTY_CONTEXT_SNAPSHOT),
  );
  const persistentState = usePersistentSession(store, sessionId);

  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
  const setOpen = useCallback((next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === 'function' ? next(open) : next;
    if (controlledOpen === undefined) setUncontrolledOpen(resolved);
    onOpenChange?.(resolved);
  }, [open, controlledOpen, onOpenChange]);

  const [compacting, setCompacting] = useState(false);
  const [compactFeedback, setCompactFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [coords, setCoords] = useState<{ bottom: number; left: number }>({ bottom: 64, left: 16 });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) setCompactFeedback(null);
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const syncPosition = () => {
      const el = triggerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const popWidth = 276;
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
  }, [open, snap.hasOccupancy, snap.usage !== null, compactFeedback !== null]);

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
  }, [open, setOpen]);

  const handleCompact = async () => {
    if (compacting) return;
    setCompacting(true);
    setCompactFeedback(null);
    try {
      const res = await store.compactSession(sessionId);
      if (res.compacted) {
        const msg = locale === 'zh'
          ? (res.shadowedCount !== undefined && res.shadowedTokens !== undefined
              ? `已压缩 ${res.shadowedCount} 条历史（释放 ~${formatCompactTokens(res.shadowedTokens)} tokens）`
              : '上下文已压缩')
          : res.message;
        setCompactFeedback({ ok: true, text: msg });
      } else {
        const msg = locale === 'zh' && res.ok
          ? '当前暂无可压缩的历史消息'
          : res.message;
        setCompactFeedback({ ok: res.ok, text: msg });
      }
    } catch (err) {
      setCompactFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setCompacting(false);
    }
  };

  const zh = locale === 'zh';
  const strokeDash = snap.hasOccupancy
    ? `${(RING_CIRCUMFERENCE * Math.max(2, snap.percent)) / 100} ${RING_CIRCUMFERENCE}`
    : `0 ${RING_CIRCUMFERENCE}`;

  const tooltipText = (() => {
    if (!snap.hasOccupancy || snap.usedTokens === null || snap.contextWindow === null) {
      return zh ? '查看上下文与 Token 用量' : 'Inspect context & token usage';
    }
    const base = zh
      ? `上下文 ${formatCompactTokens(snap.usedTokens)} / ${formatCompactTokens(snap.contextWindow)} (${snap.percent}%)`
      : `Context ${formatCompactTokens(snap.usedTokens)} / ${formatCompactTokens(snap.contextWindow)} (${snap.percent}%)`;
    if (snap.usage?.cacheHitRate !== null && snap.usage?.cacheHitRate !== undefined) {
      return zh
        ? `${base} · 缓存命中 ${snap.usage.cacheHitRate}%`
        : `${base} · Cache Hit ${snap.usage.cacheHitRate}%`;
    }
    return base;
  })();

  const persistentActive = isActivePersistentStatus(persistentState.status);
  const ultraActive = persistentState.ultraMode === true;

  const breakdown = snap.breakdown;
  const usage = snap.usage;

  const sharePct = (tokens: number): string => {
    if (!snap.contextWindow || snap.contextWindow <= 0) return '';
    const pct = (tokens / snap.contextWindow) * 100;
    return pct < 0.1 && tokens > 0 ? '<0.1%' : `${Math.round(pct * 10) / 10}%`;
  };

  const popoverNode = open && typeof document !== 'undefined'
    ? createPortal(
        <div
          ref={popoverRef}
          className="dsh-astra-ctx-card"
          style={{ bottom: coords.bottom, left: coords.left }}
          role="dialog"
          aria-label={zh ? '上下文与 Token 统计' : 'Context & Token Telemetry'}
          data-astra-context-popover
        >
          {/* Header: Live Occupancy % + Health Badge + Window Capacity */}
          <div className="dsh-astra-ctx-head">
            <div className="dsh-astra-ctx-head-left">
              <span className={`dsh-astra-ctx-pct dsh-astra-ctx-pct--${snap.health}`} data-astra-context-percent>
                {snap.hasOccupancy ? `${snap.percent}%` : '0%'}
              </span>
              <span className={`dsh-astra-ctx-badge dsh-astra-ctx-badge--${snap.health}`}>
                {healthLabel(snap.health, locale)}
              </span>
              {ultraActive && <span className="dsh-astra-ctx-mode dsh-astra-ctx-mode--ultra">Ultra</span>}
              {persistentActive && <span className="dsh-astra-ctx-mode dsh-astra-ctx-mode--persistent">∞</span>}
            </div>
            <div className="dsh-astra-ctx-head-right">
              {snap.hasOccupancy && snap.usedTokens !== null && snap.contextWindow !== null ? (
                <>
                  <span className="dsh-astra-ctx-figures">
                    ~{formatCompactTokens(snap.usedTokens)} / {formatCompactTokens(snap.contextWindow)}
                  </span>
                  {snap.remainingTokens !== null && (
                    <span className="dsh-astra-ctx-sub">
                      {zh
                        ? `剩余 ${formatCompactTokens(snap.remainingTokens)}`
                        : `${formatCompactTokens(snap.remainingTokens)} free`}
                    </span>
                  )}
                </>
              ) : (
                <span className="dsh-astra-ctx-sub">
                  {modelName ? `${modelName} · ` : ''}
                  {zh ? '发送消息后上报' : 'Awaiting first turn'}
                </span>
              )}
            </div>
          </div>

          {/* Multi-segment Context Composition Bar */}
          <div className="dsh-astra-ctx-bar" aria-hidden>
            {breakdown && snap.hasOccupancy ? (
              <>
                {breakdown.systemWidthPct > 0 && (
                  <div
                    className="dsh-astra-ctx-seg dsh-astra-ctx-seg--system"
                    style={{ width: `${breakdown.systemWidthPct}%` }}
                  />
                )}
                {breakdown.toolsWidthPct > 0 && (
                  <div
                    className="dsh-astra-ctx-seg dsh-astra-ctx-seg--tools"
                    style={{ width: `${breakdown.toolsWidthPct}%` }}
                  />
                )}
                {breakdown.messageWidthPct > 0 && (
                  <div
                    className="dsh-astra-ctx-seg dsh-astra-ctx-seg--messages"
                    style={{ width: `${breakdown.messageWidthPct}%` }}
                  />
                )}
              </>
            ) : snap.hasOccupancy ? (
              <div
                className={`dsh-astra-ctx-seg dsh-astra-ctx-seg--${snap.health}`}
                style={{ width: `${snap.percent}%` }}
              />
            ) : null}
          </div>

          {/* Context Breakdown Rows */}
          {breakdown && (
            <div className="dsh-astra-ctx-section" data-astra-context-breakdown>
              <div className="dsh-astra-ctx-row">
                <span className="dsh-astra-ctx-row-label">
                  <span className="dsh-astra-ctx-dot dsh-astra-ctx-dot--system" aria-hidden />
                  {zh ? '系统提示词' : 'System Prompt'}
                </span>
                <span className="dsh-astra-ctx-row-val">
                  ~{formatCompactTokens(breakdown.systemTokens)}
                  {snap.contextWindow ? <span className="dsh-astra-ctx-row-pct">{sharePct(breakdown.systemTokens)}</span> : null}
                </span>
              </div>
              <div className="dsh-astra-ctx-row">
                <span className="dsh-astra-ctx-row-label">
                  <span className="dsh-astra-ctx-dot dsh-astra-ctx-dot--tools" aria-hidden />
                  {zh ? '工具定义' : 'Tool Schemas'}
                </span>
                <span className="dsh-astra-ctx-row-val">
                  ~{formatCompactTokens(breakdown.toolsTokens)}
                  {snap.contextWindow ? <span className="dsh-astra-ctx-row-pct">{sharePct(breakdown.toolsTokens)}</span> : null}
                </span>
              </div>
              <div className="dsh-astra-ctx-row">
                <span className="dsh-astra-ctx-row-label">
                  <span className="dsh-astra-ctx-dot dsh-astra-ctx-dot--messages" aria-hidden />
                  {zh ? '对话消息' : 'Messages'}
                </span>
                <span className="dsh-astra-ctx-row-val">
                  ~{formatCompactTokens(breakdown.messageTokens)}
                  {snap.contextWindow ? <span className="dsh-astra-ctx-row-pct">{sharePct(breakdown.messageTokens)}</span> : null}
                </span>
              </div>
              {snap.remainingTokens !== null && (
                <div className="dsh-astra-ctx-row">
                  <span className="dsh-astra-ctx-row-label">
                    <span className="dsh-astra-ctx-dot dsh-astra-ctx-dot--free" aria-hidden />
                    {zh ? '剩余空间' : 'Available'}
                  </span>
                  <span className="dsh-astra-ctx-row-val">
                    ~{formatCompactTokens(snap.remainingTokens)}
                    <span className="dsh-astra-ctx-row-pct">{100 - snap.percent}%</span>
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Cumulative Session Token & KV Cache Analytics */}
          {usage && (
            <div className="dsh-astra-ctx-usage" data-astra-context-usage>
              <div className="dsh-astra-ctx-usage-head">
                <span>{zh ? '本会话累计 Token' : 'Session Cumulative'}</span>
                <span className="dsh-astra-ctx-usage-total">{formatCompactTokens(usage.totalTokens)}</span>
              </div>
              <div className="dsh-astra-ctx-grid">
                <div className="dsh-astra-ctx-tile">
                  <span className="dsh-astra-ctx-tile-label">{zh ? '输入 (Input)' : 'Input'}</span>
                  <span className="dsh-astra-ctx-tile-val">{formatCompactTokens(usage.totalInputTokens)}</span>
                  {usage.uncachedInputTokens > 0 && usage.cacheReadTokens > 0 && (
                    <span className="dsh-astra-ctx-tile-sub">
                      {zh ? `未缓存 ${formatCompactTokens(usage.uncachedInputTokens)}` : `Uncached ${formatCompactTokens(usage.uncachedInputTokens)}`}
                    </span>
                  )}
                </div>
                <div className="dsh-astra-ctx-tile">
                  <span className="dsh-astra-ctx-tile-label">{zh ? '输出 (Output)' : 'Output'}</span>
                  <span className="dsh-astra-ctx-tile-val">{formatCompactTokens(usage.outputTokens)}</span>
                  <span className="dsh-astra-ctx-tile-sub">{zh ? '含推理思考' : 'Incl. reasoning'}</span>
                </div>
                <div className="dsh-astra-ctx-tile">
                  <span className="dsh-astra-ctx-tile-label">{zh ? '缓存读取' : 'Cache Read'}</span>
                  <span className="dsh-astra-ctx-tile-val">{formatCompactTokens(usage.cacheReadTokens)}</span>
                  {usage.cacheWriteTokens > 0 && (
                    <span className="dsh-astra-ctx-tile-sub">
                      {zh ? `写入 ${formatCompactTokens(usage.cacheWriteTokens)}` : `Write ${formatCompactTokens(usage.cacheWriteTokens)}`}
                    </span>
                  )}
                </div>
                <div className="dsh-astra-ctx-tile">
                  <span className="dsh-astra-ctx-tile-label">{zh ? '缓存命中率' : 'Cache Hit'}</span>
                  <span className={`dsh-astra-ctx-tile-val${(usage.cacheHitRate ?? 0) >= 50 ? ' dsh-astra-ctx-tile-val--good' : ''}`}>
                    {usage.cacheHitRate !== null ? `${usage.cacheHitRate}%` : '—'}
                  </span>
                  {usage.cacheHitRate !== null && (
                    <div className="dsh-astra-ctx-hitbar" aria-hidden>
                      <div
                        className="dsh-astra-ctx-hitbar-fill"
                        style={{ width: `${Math.min(100, usage.cacheHitRate)}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {!snap.hasOccupancy && !usage && (
            <div className="dsh-astra-ctx-empty">
              {zh
                ? '开始对话后，这里会实时展示上下文占用分布、剩余空间与 KV 缓存命中率。'
                : 'Send a message to see live context breakdown, remaining headroom, and KV cache hit rate.'}
            </div>
          )}

          {/* Footer Action: One-click Context Compaction */}
          <div className="dsh-astra-ctx-footer">
            <button
              type="button"
              className="dsh-astra-ctx-compact-btn"
              disabled={compacting || !snap.hasOccupancy}
              data-astra-context-compact
              onClick={() => void handleCompact()}
            >
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden>
                <path
                  d="M3 5.5L8 2.5L13 5.5M3 10.5L8 13.5L13 10.5M8 2.5V6.5M8 9.5V13.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>
                {compacting
                  ? (zh ? '正在压缩…' : 'Compacting…')
                  : (zh ? '压缩上下文 (/compact)' : 'Compact Context')}
              </span>
            </button>
            {compactFeedback && (
              <div
                className={`dsh-astra-ctx-feedback${compactFeedback.ok ? '' : ' dsh-astra-ctx-feedback--err'}`}
                role="status"
              >
                {compactFeedback.text}
              </div>
            )}
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`dsh-astra-ctx-ring dsh-astra-ctx-ring--${snap.health}${open ? ' dsh-astra-ctx-ring--open' : ''}`}
        aria-label={tooltipText}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={tooltipText}
        data-astra-context-trigger
        onClick={() => setOpen(v => !v)}
      >
        <svg className="dsh-astra-ctx-svg" viewBox="0 0 16 16" width="15" height="15" aria-hidden>
          <circle className="dsh-astra-ctx-track" cx="8" cy="8" r={RING_RADIUS} />
          <circle
            className={`dsh-astra-ctx-arc dsh-astra-ctx-arc--${snap.health}`}
            cx="8"
            cy="8"
            r={RING_RADIUS}
            strokeDasharray={strokeDash}
            transform="rotate(-90 8 8)"
          />
        </svg>
        {snap.hasOccupancy && (
          <span className="dsh-astra-ctx-ring-pct">{snap.percent}%</span>
        )}
      </button>
      {popoverNode}
    </>
  );
}
