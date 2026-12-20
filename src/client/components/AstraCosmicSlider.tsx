/**
 * GPT-6.3 Astra style Liquid Metaball + Cosmic Starfield Slider.
 *
 * Recreates the signature interaction:
 * - Blue pill slider with discrete stops (model reasoning efforts or duration budgets)
 * - Pulling right across the gap stretches a liquid white SVG metaball bridge into the `∞` orb
 * - Track shifts into an aurora blue->violet gradient with drifting starfield particles
 * - Holding at `∞` (~550ms) latches into deep cosmic nebula Persistent Mode
 * - Dragging left out of `∞` stretches the liquid bridge back out to disengage cleanly
 * - Quick-click on `∞` or stop dots and keyboard arrows also work seamlessly
 */

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';

export interface AstraSliderStop {
  readonly id: string;
  readonly label: string;
}

export type AstraSliderPhase = 'normal' | 'approaching' | 'holding' | 'persistent' | 'detaching';

export interface AstraCosmicSliderProps {
  readonly stops: readonly AstraSliderStop[];
  readonly selectedIndex: number;
  readonly persistentActive: boolean;
  readonly disabled?: boolean;
  readonly orbAriaEnable: string;
  readonly orbAriaDisable: string;
  readonly onSelectStop: (index: number) => void;
  readonly onEngagePersistent: () => void;
  readonly onDisengagePersistent: (targetIndex: number) => void;
  readonly onVisualChange?: (state: {
    phase: AstraSliderPhase;
    previewIndex: number;
    holdProgress: number;
  }) => void;
}

const TOTAL_WIDTH = 228;
const TRACK_WIDTH = 184;
const ROW_HEIGHT = 34;
const STOP_MIN_X = 17;
const STOP_MAX_X = 167;
const ORB_CENTER_X = 211;
const ORB_RADIUS = 15;
const THUMB_RADIUS = 14.2;
const ENGAGE_ZONE_X = 172;
const HOLD_THRESHOLD_X = 191;
const HOLD_DURATION_MS = 550;

interface StarParticle {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  twinkleSpeed: number;
  tint: string;
}

function createStarfield(count: number): StarParticle[] {
  const tints = [
    '255, 255, 255',
    '236, 224, 255',
    '210, 228, 255',
    '246, 214, 255',
  ];
  const stars: StarParticle[] = [];
  // Deterministic PRNG so SSR/hydration & snapshots stay consistent
  let seed = 0x5a3c9e17;
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < count; i++) {
    stars.push({
      x: next() * TRACK_WIDTH,
      y: 3 + next() * (ROW_HEIGHT - 6),
      r: 0.6 + next() * 1.15,
      speed: 4.5 + next() * 12,
      phase: next() * Math.PI * 2,
      twinkleSpeed: 1.5 + next() * 3.2,
      tint: tints[i % tints.length]!,
    });
  }
  return stars;
}

function stopXAt(index: number, count: number): number {
  if (count <= 1) return STOP_MAX_X;
  const clamped = Math.max(0, Math.min(count - 1, index));
  return STOP_MIN_X + (clamped / (count - 1)) * (STOP_MAX_X - STOP_MIN_X);
}

function nearestStopIndex(x: number, count: number): number {
  if (count <= 1) return 0;
  const ratio = Math.max(0, Math.min(1, (x - STOP_MIN_X) / (STOP_MAX_X - STOP_MIN_X)));
  return Math.round(ratio * (count - 1));
}

export function AstraCosmicSlider({
  stops,
  selectedIndex,
  persistentActive,
  disabled = false,
  orbAriaEnable,
  orbAriaDisable,
  onSelectStop,
  onEngagePersistent,
  onDisengagePersistent,
  onVisualChange,
}: AstraCosmicSliderProps) {
  const reactId = useId();
  const gooFilterId = useMemo(
    () => `dsh-pm-goo-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [reactId],
  );

  const safeIndex = Math.max(0, Math.min(Math.max(0, stops.length - 1), selectedIndex));
  const restingX = persistentActive ? ORB_CENTER_X : stopXAt(safeIndex, stops.length);

  const [dragX, setDragX] = useState<number | null>(null);
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const [justLatched, setJustLatched] = useState<boolean>(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const starsRef = useRef<StarParticle[] | null>(null);

  const dragMetaRef = useRef<{
    pointerId: number;
    startX: number;
    startClientX: number;
    startTime: number;
    startedPersistent: boolean;
    startedOnOrb: boolean;
    latchedDuringDrag: boolean;
  } | null>(null);

  const holdStartRef = useRef<number | null>(null);
  const holdRafRef = useRef<number | null>(null);

  const cancelHoldTimer = useCallback(() => {
    holdStartRef.current = null;
    if (holdRafRef.current !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    setHoldProgress(0);
  }, []);

  useEffect(() => () => cancelHoldTimer(), [cancelHoldTimer]);

  // Clear latch flash after bounce finishes
  useEffect(() => {
    if (!justLatched) return;
    const t = setTimeout(() => setJustLatched(false), 450);
    return () => clearTimeout(t);
  }, [justLatched]);

  const currentX = dragX !== null ? dragX : restingX;
  const isDragging = dragX !== null;

  // Derive visual phase matching the GPT-6.3 Astra video choreography
  const phase: AstraSliderPhase = (() => {
    if (persistentActive) {
      if (isDragging && currentX < HOLD_THRESHOLD_X) {
        return currentX >= ENGAGE_ZONE_X ? 'detaching' : 'normal';
      }
      return 'persistent';
    }
    if (isDragging) {
      if (currentX >= HOLD_THRESHOLD_X) return 'holding';
      if (currentX >= ENGAGE_ZONE_X) return 'approaching';
    }
    return 'normal';
  })();

  const previewIndex = useMemo(() => {
    if (!isDragging) return safeIndex;
    return nearestStopIndex(Math.min(currentX, STOP_MAX_X), stops.length);
  }, [isDragging, currentX, safeIndex, stops.length]);

  useEffect(() => {
    onVisualChange?.({ phase, previewIndex, holdProgress });
  }, [phase, previewIndex, holdProgress, onVisualChange]);

  // Cosmic nebula opacity: 0 on blue stops, ramps smoothly across engage zone, 1 when latched
  const cosmicStrength = (() => {
    if (phase === 'persistent') return 1;
    if (currentX <= STOP_MAX_X - 4) return 0;
    return Math.max(0, Math.min(1, (currentX - (STOP_MAX_X - 4)) / (HOLD_THRESHOLD_X - (STOP_MAX_X - 4))));
  })();

  // Start / stop hold-to-engage timer whenever pointer enters or leaves hold zone
  useEffect(() => {
    if (phase !== 'holding' || persistentActive || disabled) {
      if (holdStartRef.current !== null) cancelHoldTimer();
      return;
    }
    if (holdStartRef.current !== null) return;

    const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    holdStartRef.current = startedAt;

    const tick = () => {
      if (holdStartRef.current === null) return;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const ratio = Math.min(1, (now - holdStartRef.current) / HOLD_DURATION_MS);
      setHoldProgress(ratio);
      if (ratio >= 1) {
        holdStartRef.current = null;
        holdRafRef.current = null;
        if (dragMetaRef.current) {
          dragMetaRef.current.latchedDuringDrag = true;
        }
        setDragX(null);
        setJustLatched(true);
        onEngagePersistent();
        return;
      }
      if (typeof requestAnimationFrame === 'function') {
        holdRafRef.current = requestAnimationFrame(tick);
      }
    };

    if (typeof requestAnimationFrame === 'function') {
      holdRafRef.current = requestAnimationFrame(tick);
    }
  }, [phase, persistentActive, disabled, cancelHoldTimer, onEngagePersistent]);

  // Animated cosmic starfield canvas (runs ONLY when cosmicStrength > 0)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || cosmicStrength <= 0.01) return;
    if (typeof window === 'undefined' || typeof requestAnimationFrame !== 'function') return;

    let ctx2d: CanvasRenderingContext2D | null = null;
    try {
      ctx2d = canvas.getContext('2d');
    } catch {
      return;
    }
    if (!ctx2d) return;

    if (!starsRef.current) {
      starsRef.current = createStarfield(42);
    }

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(TRACK_WIDTH * dpr);
    canvas.height = Math.round(ROW_HEIGHT * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const stars = starsRef.current!;
      const speedBoost = phase === 'holding' ? 2.1 : phase === 'approaching' ? 1.55 : 1.0;

      ctx2d.clearRect(0, 0, TRACK_WIDTH, ROW_HEIGHT);
      for (const s of stars) {
        s.x += s.speed * speedBoost * dt;
        if (s.x > TRACK_WIDTH + 4) {
          s.x = -4;
        }
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.001 * s.twinkleSpeed + s.phase));
        const alpha = twinkle * cosmicStrength * (phase === 'persistent' ? 0.92 : 0.98);
        ctx2d.beginPath();
        ctx2d.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx2d.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(3)})`;
        ctx2d.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [cosmicStrength > 0.01, phase]);

  const clientXToLocalX = (clientX: number): number => {
    const el = rootRef.current;
    if (!el) return restingX;
    const rect = el.getBoundingClientRect();
    const scale = rect.width > 0 ? TOTAL_WIDTH / rect.width : 1;
    const raw = (clientX - rect.left) * scale;
    return Math.max(STOP_MIN_X, Math.min(ORB_CENTER_X, raw));
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    const localX = clientXToLocalX(e.clientX);
    const startedOnOrb = localX >= TRACK_WIDTH;

    dragMetaRef.current = {
      pointerId: e.pointerId,
      startX: localX,
      startClientX: e.clientX,
      startTime: Date.now(),
      startedPersistent: persistentActive,
      startedOnOrb,
      latchedDuringDrag: false,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic test events may not have active pointer capture */
    }

    if (startedOnOrb && !persistentActive) {
      // Starting directly on the orb keeps thumb in place until user drags or taps
      return;
    }

    setDragX(localX);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId || meta.latchedDuringDrag) return;
    const localX = clientXToLocalX(e.clientX);
    if (meta.startedOnOrb && !meta.startedPersistent && Math.abs(e.clientX - meta.startClientX) < 5) {
      return;
    }
    setDragX(localX);
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    dragMetaRef.current = null;
    cancelHoldTimer();

    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* ignore */
    }

    if (meta.latchedDuringDrag) {
      setDragX(null);
      return;
    }

    const endX = clientXToLocalX(e.clientX);
    const movedPx = Math.abs(e.clientX - meta.startClientX);
    const elapsed = Date.now() - meta.startTime;
    const isTap = movedPx < 6 && elapsed < 350;

    setDragX(null);

    if (isTap && meta.startedOnOrb) {
      if (meta.startedPersistent) {
        onDisengagePersistent(safeIndex);
      } else {
        setJustLatched(true);
        onEngagePersistent();
      }
      return;
    }

    if (meta.startedPersistent) {
      // Dragged left out of `∞` onto the track -> disengage persistent & pick stop
      if (endX < HOLD_THRESHOLD_X) {
        const targetIdx = nearestStopIndex(Math.min(endX, STOP_MAX_X), stops.length);
        onDisengagePersistent(targetIdx);
      }
      return;
    }

    // Normal mode: if released in engage zone before 550ms hold completed, spring back to last stop
    if (endX >= ENGAGE_ZONE_X) {
      onSelectStop(Math.max(0, stops.length - 1));
      return;
    }

    const nextIdx = nearestStopIndex(endX, stops.length);
    onSelectStop(nextIdx);
  };

  const handleSliderKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (persistentActive) return;
      if (safeIndex < stops.length - 1) {
        onSelectStop(safeIndex + 1);
      } else {
        setJustLatched(true);
        onEngagePersistent();
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (persistentActive) {
        onDisengagePersistent(Math.max(0, stops.length - 1));
      } else if (safeIndex > 0) {
        onSelectStop(safeIndex - 1);
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (persistentActive) onDisengagePersistent(0);
      else onSelectStop(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      if (!persistentActive) {
        setJustLatched(true);
        onEngagePersistent();
      }
    }
  };

  const handleOrbButtonClick = () => {
    if (disabled) return;
    if (persistentActive) {
      onDisengagePersistent(safeIndex);
    } else {
      setJustLatched(true);
      onEngagePersistent();
    }
  };

  // Compute liquid thumb position & blue fill width
  const blueFillWidth = Math.max(ROW_HEIGHT, Math.min(TRACK_WIDTH, currentX + THUMB_RADIUS + 2.5));
  const activeStopId = stops[isDragging ? previewIndex : safeIndex]?.id;
  const isUltraFill = !persistentActive && cosmicStrength < 0.35 && activeStopId === '__ultra__';
  const isOrbViolet = phase === 'holding' || phase === 'persistent';
  const ringCircumference = 2 * Math.PI * 15;
  const ringOffset = ringCircumference * (1 - holdProgress);

  // Subtle stretch bridge circle between track edge and orb when in metaball overlap range
  const bridgeProximity = Math.max(0, Math.min(1, 1 - Math.abs(currentX - 189) / 26));
  const thumbRadius = phase === 'persistent' && !isDragging ? ORB_RADIUS - 0.8 : THUMB_RADIUS;

  return (
    <div
      ref={rootRef}
      className={`dsh-astra-slider-row${disabled ? ' dsh-astra-slider-row--disabled' : ''}${justLatched ? ' dsh-astra-slider-row--latched' : ''}`}
      data-persistent-slider
      data-phase={phase}
      role="slider"
      tabIndex={0}
      aria-label="Reasoning & Persistent Mode Slider"
      aria-valuemin={0}
      aria-valuemax={stops.length}
      aria-valuenow={persistentActive ? stops.length : safeIndex}
      aria-valuetext={persistentActive ? 'Persistent' : (stops[safeIndex]?.label ?? '')}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onKeyDown={handleSliderKeyDown}
    >
      {/* Layer 1: Left Stadium Track (Blue Progress + Cosmic Aurora/Nebula + Starfield Canvas + Stop Dots) */}
      <div className="dsh-astra-track">
        {/* Normal Blue (or Ultra Gold) Progress Fill */}
        <div
          className={`dsh-astra-blue-fill${isUltraFill ? ' dsh-astra-blue-fill--ultra' : ''}${!isDragging ? ' dsh-astra-smooth' : ''}`}
          style={{
            width: `${(blueFillWidth / TRACK_WIDTH) * 100}%`,
            opacity: Math.max(0, 1 - cosmicStrength * 1.15),
          }}
        />

        {/* Cosmic Aurora (approaching/holding) -> Deep Nebula Purple (persistent) */}
        <div
          className={`dsh-astra-cosmic-fill${phase === 'persistent' ? ' dsh-astra-cosmic-fill--latched' : ''}`}
          style={{ opacity: cosmicStrength }}
        />

        {/* Drifting Starlight Particles */}
        <canvas
          ref={canvasRef}
          className="dsh-astra-stars"
          width={TRACK_WIDTH}
          height={ROW_HEIGHT}
          style={{ opacity: cosmicStrength }}
          aria-hidden
        />

        {/* Discrete Stop Dots */}
        <div className="dsh-astra-dots" style={{ opacity: Math.max(0, 1 - cosmicStrength * 1.4) }}>
          {stops.map((stop, idx) => {
            const cx = stopXAt(idx, stops.length);
            const filled = cx <= currentX + 2;
            return (
              <span
                key={stop.id}
                className={`dsh-astra-dot${filled ? ' dsh-astra-dot--filled' : ''}`}
                style={{ left: `${(cx / TRACK_WIDTH) * 100}%` }}
                title={stop.label}
                data-stop-id={stop.id}
              />
            );
          })}
        </div>
      </div>

      {/* Layer 1b: Circular Socket behind ∞ Orb (keeps white orb crisp in Light Mode) */}
      <div
        className={`dsh-astra-orb-well${isOrbViolet ? ' dsh-astra-orb-well--violet' : ''}`}
        aria-hidden
      />

      {/* Layer 2: Liquid Gooey Metaball SVG (White Draggable Thumb + White ∞ Orb) */}
      <svg
        className="dsh-astra-goo-svg"
        viewBox={`0 0 ${TOTAL_WIDTH} ${ROW_HEIGHT}`}
        aria-hidden
      >
        <defs>
          <filter id={gooFilterId} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>

        <g filter={`url(#${gooFilterId})`}>
          {/* Right ∞ Orb Base */}
          <circle cx={ORB_CENTER_X} cy={ROW_HEIGHT / 2} r={ORB_RADIUS} fill="#ffffff" />

          {/* Subtle liquid waist enhancer during mid-gap fusion */}
          {bridgeProximity > 0.05 && (
            <ellipse
              cx={(currentX + ORB_CENTER_X) / 2}
              cy={ROW_HEIGHT / 2}
              rx={8.5 * bridgeProximity}
              ry={7.2 * bridgeProximity}
              fill="#ffffff"
            />
          )}

          {/* Draggable Thumb */}
          <circle
            className={!isDragging ? 'dsh-astra-thumb-smooth' : undefined}
            cx={currentX}
            cy={ROW_HEIGHT / 2}
            r={thumbRadius}
            fill="#ffffff"
          />
        </g>
      </svg>

      {/* Layer 3: Crisp Unfiltered ∞ Orb Interactive Overlay + Hold Charge Ring */}
      <button
        type="button"
        className={`dsh-astra-orb-hit${isOrbViolet ? ' dsh-astra-orb-hit--violet' : ''}`}
        data-persistent-orb
        aria-pressed={persistentActive}
        aria-label={persistentActive ? orbAriaDisable : orbAriaEnable}
        title={persistentActive ? orbAriaDisable : orbAriaEnable}
        onClick={(e) => {
          // Pointer drag/tap handler already owns mouse/touch clicks; this handles keyboard Enter/Space & synthetic clicks
          if (e.detail === 0) handleOrbButtonClick();
        }}
      >
        {/* Circular Hold-to-Engage Progress Ring */}
        {holdProgress > 0.01 && (
          <svg className="dsh-astra-hold-ring" viewBox="0 0 34 34" aria-hidden>
            <circle
              cx="17"
              cy="17"
              r="15"
              fill="none"
              stroke="#8b5cf6"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              transform="rotate(-90 17 17)"
            />
          </svg>
        )}

        {/* Crisp Vector Infinity Symbol */}
        <svg className="dsh-astra-orb-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"
            stroke="currentColor"
            strokeWidth="2.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}
