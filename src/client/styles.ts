/**
 * Scoped stylesheet injected into `document.head` for Persistent Mode UI.
 * Uses DSH native CSS variables (`--dsw-alias-*`, `--dsw-radius-*`) with
 * graceful fallbacks and GPT-6.3 Astra inspired violet accents.
 */

const STYLE_ELEMENT_ID = 'dsh-persistent-mode-styles';

export const PERSISTENT_MODE_CSS = `
.dsh-pm-pill {
  --pm-accent: #8b5cf6;
  --pm-accent-strong: #7c3aed;
  --pm-accent-bg: rgba(139, 92, 246, 0.14);
  --pm-accent-border: rgba(139, 92, 246, 0.42);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 9px;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  white-space: nowrap;
}

.dsh-pm-pill:hover {
  background: var(--dsw-alias-card-fill-hover, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-pm-pill--active {
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(168, 85, 247, 0.14));
  border-color: rgba(167, 139, 250, 0.5);
  color: #a78bfa;
  box-shadow: 0 0 12px rgba(139, 92, 246, 0.22), inset 0 0 0 1px rgba(196, 181, 253, 0.12);
}

.dsh-pm-pill--active:hover {
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.28), rgba(168, 85, 247, 0.22));
  color: #c4b5fd;
}

.dsh-pm-pill--warn {
  background: rgba(245, 158, 11, 0.14);
  border-color: rgba(245, 158, 11, 0.45);
  color: #d97706;
}

.dsh-pm-pill--error {
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.4);
  color: #dc2626;
}

.dsh-pm-infinity {
  font-size: 16px;
  line-height: 1;
  font-weight: 700;
}

.dsh-pm-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: currentColor;
  flex: none;
}

.dsh-pm-dot--pulse {
  animation: dsh-pm-pulse 1.6s ease-in-out infinite;
}

@keyframes dsh-pm-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.8); }
}

.dsh-pm-mono {
  font-variant-numeric: tabular-nums;
}

/* =========================================================================
 * Embedded Composer Model + Effort/Persistent Seat (conversation.input.model)
 * ========================================================================= */
.dsh-astra-seat {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  min-width: 0;
  position: relative;
}

.dsh-astra-model-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  max-width: 240px;
  height: 26px;
  padding: 0 7px;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, #525866);
  font-size: 13px;
  font-weight: 450;
  line-height: 20px;
  letter-spacing: -0.01em;
  font-family: inherit;
  cursor: pointer;
  outline: none;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.dsh-astra-model-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-model-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f7cff));
}

.dsh-astra-model-btn:disabled {
  color: var(--dsw-alias-label-dimmed, #9ca3af);
  cursor: default;
}

.dsh-astra-model-icon {
  display: var(--dsh-composer-model-icon-display, none);
  flex: none;
}

.dsh-astra-model-text {
  display: var(--dsh-composer-model-text-display, block);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-astra-model-chevron {
  flex: none;
  color: var(--dsw-alias-label-caption, var(--dsw-alias-label-tertiary, #8e929b));
  transition: transform 0.14s ease;
}

.dsh-astra-model-chevron--open {
  transform: rotate(180deg);
}

/* Inline Effort + Persistent Pill right beside the model name */
.dsh-astra-effort-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: var(--dsw-radius-sm, 6px);
  border: 1px solid transparent;
  background: rgba(77, 107, 254, 0.09);
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1;
  font-family: inherit;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  flex: none;
  outline: none;
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease, box-shadow 0.16s ease;
}

.dsh-astra-effort-pill:hover:not(:disabled) {
  background: rgba(77, 107, 254, 0.15);
}

.dsh-astra-effort-pill[data-effort-tier="off"],
.dsh-astra-effort-pill[data-effort-tier="none"] {
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #8e929b);
}

.dsh-astra-effort-pill[data-effort-tier="off"]:hover:not(:disabled),
.dsh-astra-effort-pill[data-effort-tier="none"]:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-secondary, #525866);
}

.dsh-astra-effort-pill[data-effort-tier="minimal"],
.dsh-astra-effort-pill[data-effort-tier="low"] {
  background: rgba(91, 124, 250, 0.08);
  color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 78%, var(--dsw-alias-label-secondary, #64748b));
}

.dsh-astra-effort-pill[data-effort-tier="medium"] {
  background: rgba(77, 107, 254, 0.1);
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
}

.dsh-astra-effort-pill[data-effort-tier="high"] {
  background: rgba(67, 97, 238, 0.12);
  color: var(--dsw-alias-state-business-primary, #4361ee);
}

.dsh-astra-effort-pill[data-effort-tier="xhigh"],
.dsh-astra-effort-pill[data-effort-tier="max"] {
  background: rgba(99, 102, 241, 0.14);
  color: color-mix(in srgb, #6366f1 84%, var(--dsw-alias-label-primary, #111827));
}

.dsh-astra-effort-pill[data-effort-tier="ultra"] {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.16), rgba(234, 88, 12, 0.12));
  border-color: rgba(245, 158, 11, 0.36);
  color: color-mix(in srgb, #d97706 84%, var(--dsw-alias-label-primary, #111827));
  font-weight: 600;
}

.dsh-astra-effort-pill[data-effort-tier="ultra"]:hover:not(:disabled) {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.24), rgba(234, 88, 12, 0.18));
}

.dsh-astra-effort-pill:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4d6bfe));
}

.dsh-astra-effort-pill:disabled {
  opacity: 0.55;
  cursor: default;
}

.dsh-astra-effort-pill--neutral {
  background: transparent;
  color: var(--dsw-alias-label-secondary, #525866);
}

.dsh-astra-effort-pill--neutral:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
}

.dsh-astra-effort-pill--active {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.18), rgba(168, 85, 247, 0.14));
  border-color: rgba(139, 92, 246, 0.45);
  color: color-mix(in srgb, #8b5cf6 78%, var(--dsw-alias-label-primary, #111827));
  box-shadow: 0 0 10px rgba(139, 92, 246, 0.18);
}

.dsh-astra-effort-pill--warn {
  background: rgba(245, 158, 11, 0.15);
  border-color: rgba(245, 158, 11, 0.45);
  color: var(--dsw-alias-state-warn-label, #d97706);
}

.dsh-astra-effort-pill--error {
  background: rgba(239, 68, 68, 0.14);
  border-color: rgba(239, 68, 68, 0.42);
  color: var(--dsw-alias-state-error-primary, #dc2626);
}

/* Theme-following Model Picker Popover */
.dsh-astra-model-menu {
  position: fixed;
  z-index: 9999;
  width: min(268px, calc(100vw - 24px));
  max-height: min(360px, calc(100vh - 96px));
  border-radius: var(--dsw-radius-lg, 12px);
  border: 1px solid var(--dsw-alias-border-inverted, var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1)));
  background: linear-gradient(var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff)), var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff))), var(--dsw-alias-bg-base, #ffffff);
  color: var(--dsw-alias-label-primary, #111827);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent, var(--dsw-shadow-lv3, 0 12px 32px rgba(15, 23, 42, 0.14)));
  padding: 5px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
  font-family: inherit;
  animation: dsh-astra-pop 0.14s cubic-bezier(0.2, 0.9, 0.2, 1);
}

.dsh-astra-model-search {
  width: 100%;
  box-sizing: border-box;
  height: 30px;
  padding: 0 9px;
  border-radius: var(--dsw-radius-md, 8px);
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.12));
  background: var(--dsw-alias-bg-module-platform, rgba(15, 23, 42, 0.04));
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12.5px;
  font-family: inherit;
  outline: none;
}

.dsh-astra-model-search:focus {
  border-color: var(--dsw-alias-state-business-primary, #4d6bfe);
}

.dsh-astra-model-search::placeholder {
  color: var(--dsw-alias-label-tertiary, #9ca3af);
}

/* =========================================================================
 * GPT-6.3 Astra Cosmic Metaball Popover Card (100% Theme-Following, Compact)
 * ========================================================================= */
.dsh-astra-card {
  position: fixed;
  z-index: 9999;
  width: 252px;
  max-width: calc(100vw - 24px);
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-inverted, var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1)));
  background: linear-gradient(var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff)), var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff))), var(--dsw-alias-bg-base, #ffffff);
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(18px));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, blur(18px));
  color: var(--dsw-alias-label-primary, #111827);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent, var(--dsw-shadow-lv3, 0 12px 28px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.08)));
  padding: 10px 12px 11px;
  box-sizing: border-box;
  font-family: inherit;
  animation: dsh-astra-pop 0.16s cubic-bezier(0.2, 0.9, 0.2, 1);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.dsh-astra-card--cosmic {
  border-color: rgba(124, 58, 237, 0.36);
  box-shadow:
    var(--dsw-elevation-prominent, 0 12px 28px rgba(15, 23, 42, 0.16)),
    0 0 20px rgba(124, 58, 237, 0.16);
}

.dsh-astra-card--ultra {
  border-color: rgba(245, 158, 11, 0.38);
  box-shadow:
    var(--dsw-elevation-prominent, 0 12px 28px rgba(15, 23, 42, 0.16)),
    0 0 18px rgba(245, 158, 11, 0.14);
}

.dark .dsh-astra-card--cosmic {
  border-color: rgba(167, 139, 250, 0.38);
  box-shadow:
    0 14px 34px rgba(0, 0, 0, 0.48),
    0 0 22px rgba(139, 92, 246, 0.22),
    inset 0 1px 0 rgba(216, 180, 254, 0.14);
}

@keyframes dsh-astra-pop {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.dsh-astra-header {
  display: grid;
  grid-template-columns: 24px 1fr 24px;
  align-items: start;
  gap: 4px;
  margin-bottom: 8px;
}

.dsh-astra-icon-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.dsh-astra-icon-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-icon-btn--active {
  background: rgba(124, 58, 237, 0.14);
  color: #7c3aed;
}

.dark .dsh-astra-icon-btn--active {
  background: rgba(139, 92, 246, 0.24);
  color: #c4b5fd;
}

.dsh-astra-icon-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.dsh-astra-title-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  text-align: center;
  min-width: 0;
}

.dsh-astra-title {
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: var(--dsw-alias-state-business-primary, #3b82f6);
  transition: color 0.2s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.dark .dsh-astra-title {
  color: #6bb6ff;
}

.dsh-astra-title--violet {
  color: color-mix(in srgb, #8b5cf6 82%, var(--dsw-alias-label-primary, #111827));
}

.dsh-astra-title--ultra {
  color: color-mix(in srgb, #d97706 84%, var(--dsw-alias-label-primary, #111827));
}

.dsh-astra-subtitle {
  margin-top: 1px;
  font-size: 11px;
  line-height: 1.25;
  color: var(--dsw-alias-label-secondary, #6b7280);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  transition: color 0.18s ease;
}

.dsh-astra-subtitle--btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  max-width: 100%;
  border: none;
  background: transparent;
  padding: 1px 6px;
  border-radius: 6px;
  cursor: pointer;
  font-family: inherit;
}

.dsh-astra-subtitle--btn > span:first-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.dsh-astra-subtitle--btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-subtitle--warn {
  color: var(--dsw-alias-label-primary, #334155);
}

.dsh-astra-subtitle--hold {
  color: color-mix(in srgb, #8b5cf6 80%, var(--dsw-alias-label-primary, #111827));
  font-weight: 500;
}

.dsh-astra-chevron {
  font-size: 13px;
  opacity: 0.7;
  line-height: 1;
}

/* Slider Container */
.dsh-astra-slider-wrap {
  display: flex;
  justify-content: center;
  padding: 1px 0;
}

.dsh-astra-slider-row {
  position: relative;
  width: 228px;
  height: 34px;
  user-select: none;
  touch-action: none;
  cursor: grab;
  outline: none;
}

.dsh-astra-slider-row:active {
  cursor: grabbing;
}

.dsh-astra-slider-row:focus-visible .dsh-astra-track {
  box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.55);
}

.dsh-astra-slider-row--disabled {
  opacity: 0.6;
  pointer-events: none;
}

.dsh-astra-slider-row--latched .dsh-astra-orb-hit {
  animation: dsh-astra-latch-pop 0.36s cubic-bezier(0.22, 1.3, 0.36, 1);
}

@keyframes dsh-astra-latch-pop {
  0% { transform: scale(0.92); }
  55% { transform: scale(1.09); }
  100% { transform: scale(1); }
}

.dsh-astra-track {
  position: absolute;
  left: 0;
  top: 0;
  width: 184px;
  height: 34px;
  corner-shape: round;
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform, #e6e8ee);
  overflow: hidden;
  box-shadow:
    inset 0 1px 2px rgba(15, 23, 42, 0.08),
    inset 0 0 0 1px var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.07));
}

.dark .dsh-astra-track {
  background: #2e3038;
  box-shadow:
    inset 0 1px 3px rgba(0, 0, 0, 0.48),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06);
}

/* Circular socket behind ∞ orb so the white orb reads crisply on Light Mode cards */
.dsh-astra-orb-well {
  position: absolute;
  left: 194px;
  top: 0;
  width: 34px;
  height: 34px;
  corner-shape: round;
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform, #e6e8ee);
  box-shadow:
    inset 0 1px 2px rgba(15, 23, 42, 0.08),
    inset 0 0 0 1px var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.07));
  pointer-events: none;
  transition: box-shadow 0.2s ease, background-color 0.2s ease;
}

.dark .dsh-astra-orb-well {
  background: #2e3038;
  box-shadow:
    inset 0 1px 3px rgba(0, 0, 0, 0.48),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06);
}

.dsh-astra-orb-well--violet {
  box-shadow:
    0 0 10px rgba(124, 58, 237, 0.28),
    inset 0 0 0 1.5px rgba(139, 92, 246, 0.42);
}

.dsh-astra-blue-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  corner-shape: round;
  border-radius: 999px;
  background: linear-gradient(90deg, #4b7cf8 0%, #5c8dff 58%, #74a4ff 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26);
  transition: background 0.25s ease;
}

.dark .dsh-astra-blue-fill {
  background: linear-gradient(90deg, #0d7dff 0%, #2494ff 65%, #3ea5ff 100%);
}

.dsh-astra-blue-fill--ultra,
.dark .dsh-astra-blue-fill--ultra {
  background: linear-gradient(90deg, #4b7cf8 0%, #6366f1 48%, #f59e0b 100%);
}

.dsh-astra-smooth {
  transition: width 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;
}

.dsh-astra-cosmic-fill {
  position: absolute;
  inset: 0;
  corner-shape: round;
  border-radius: 999px;
  background: linear-gradient(90deg, #3c7cff 0%, #6b54ff 42%, #9a54ff 76%, #bf6bff 100%);
  transition: opacity 0.22s ease, background 0.35s ease;
  pointer-events: none;
}

.dsh-astra-cosmic-fill--latched {
  background: linear-gradient(90deg, #3b1e73 0%, #5731a6 50%, #44227d 100%);
  box-shadow:
    inset 0 0 14px rgba(167, 139, 250, 0.32),
    inset 0 0 0 1px rgba(196, 181, 253, 0.24);
}

.dsh-astra-stars {
  position: absolute;
  left: 0;
  top: 0;
  width: 184px;
  height: 34px;
  pointer-events: none;
  transition: opacity 0.22s ease;
}

.dsh-astra-dots {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: opacity 0.18s ease;
}

.dsh-astra-dot {
  position: absolute;
  top: 50%;
  width: 4px;
  height: 4px;
  corner-shape: round;
  border-radius: 999px;
  transform: translate(-50%, -50%);
  background: var(--dsw-alias-label-tertiary, rgba(128, 128, 128, 0.45));
  opacity: 0.55;
  transition: background-color 0.16s ease, opacity 0.16s ease;
}

.dsh-astra-dot--filled {
  background: rgba(255, 255, 255, 0.78);
  opacity: 1;
}

/* Liquid Gooey Metaball Layer */
.dsh-astra-goo-svg {
  position: absolute;
  left: 0;
  top: 0;
  width: 228px;
  height: 34px;
  pointer-events: none;
  overflow: visible;
  filter: drop-shadow(0 1.5px 3.5px rgba(15, 23, 42, 0.18)) drop-shadow(0 0 1px rgba(15, 23, 42, 0.16));
}

.dark .dsh-astra-goo-svg {
  filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.36));
}

.dsh-astra-thumb-smooth {
  transition: cx 0.22s cubic-bezier(0.22, 1, 0.36, 1), r 0.2s ease;
}

/* Crisp Unfiltered ∞ Orb Foreground */
.dsh-astra-orb-hit {
  position: absolute;
  left: 194px;
  top: 0;
  width: 34px;
  height: 34px;
  padding: 0;
  border: none;
  corner-shape: round;
  border-radius: 999px;
  background: transparent;
  color: #334155;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: color 0.2s ease;
}

.dsh-astra-orb-hit--violet {
  color: #7c4dff;
}

.dsh-astra-orb-icon {
  width: 16px;
  height: 16px;
  display: block;
}

.dsh-astra-hold-ring {
  position: absolute;
  inset: 0;
  width: 34px;
  height: 34px;
  pointer-events: none;
}

/* Compact Ultra Effort Override Row */
.dsh-astra-ultra-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.08));
}

.dsh-astra-ultra-label {
  flex: none;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  letter-spacing: 0.01em;
}

.dsh-astra-ultra-chips {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 3px;
  min-width: 0;
}

.dsh-astra-ultra-chip {
  height: 20px;
  padding: 0 6px;
  border-radius: 5px;
  border: 1px solid transparent;
  background: var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.08));
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 10.5px;
  font-weight: 500;
  font-family: inherit;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease;
}

.dsh-astra-ultra-chip:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-ultra-chip--selected {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(245, 158, 11, 0.42);
  color: color-mix(in srgb, #d97706 84%, var(--dsw-alias-label-primary, #111827));
  font-weight: 600;
}

/* Compact Active Controls Bar */
.dsh-astra-active-bar {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 9px;
  flex-wrap: wrap;
}

.dsh-astra-chip-btn {
  height: 23px;
  padding: 0 8px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.12));
  background: var(--dsw-alias-bg-module-platform, rgba(15, 23, 42, 0.04));
  color: var(--dsw-alias-label-primary, #1f2937);
  font-size: 11px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.dsh-astra-chip-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.08));
}

.dsh-astra-chip-btn--violet {
  background: rgba(124, 58, 237, 0.14);
  border-color: rgba(124, 58, 237, 0.36);
  color: #6d28d9;
}

.dark .dsh-astra-chip-btn--violet {
  background: rgba(139, 92, 246, 0.26);
  border-color: rgba(167, 139, 250, 0.45);
  color: #ede9fe;
}

.dsh-astra-chip-btn--danger {
  border-color: rgba(239, 68, 68, 0.36);
  color: var(--dsw-alias-state-error-primary, #dc2626);
}

.dsh-astra-chip-btn--danger:hover:not(:disabled) {
  background: rgba(239, 68, 68, 0.12);
}

/* Collapsible Model & Budget Drawers inside Astra Card */
.dsh-astra-drawer {
  margin-top: 9px;
  padding-top: 9px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.09));
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dsh-astra-drawer-title {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary, #6b7280);
}

.dsh-astra-drawer-label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary, #6b7280);
  margin-bottom: 5px;
}

.dsh-astra-model-list {
  max-height: 230px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-right: 2px;
}

.dsh-astra-model-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dsh-astra-model-provider {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  padding: 4px 7px 2px;
}

.dsh-astra-model-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 6px 8px;
  border: none;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12.5px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.dsh-astra-model-item:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.06));
}

.dsh-astra-model-item--selected {
  background: rgba(77, 107, 254, 0.1);
  color: var(--dsw-alias-state-business-primary, #3b66f5);
  font-weight: 600;
}

.dark .dsh-astra-model-item--selected {
  background: rgba(139, 92, 246, 0.22);
  color: #ddd6fe;
}

.dsh-astra-model-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.dsh-astra-model-meta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
}

.dsh-astra-model-tiers {
  flex: none;
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform, rgba(15, 23, 42, 0.05));
}

.dsh-astra-empty {
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  padding: 8px 6px;
}

.dsh-astra-presets {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 4px;
}

.dsh-astra-preset-btn {
  height: 24px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.12));
  background: var(--dsw-alias-bg-module-platform, rgba(15, 23, 42, 0.04));
  color: var(--dsw-alias-label-primary, #1f2937);
  font-size: 11px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.12s ease;
}

.dsh-astra-preset-btn:hover {
  border-color: rgba(124, 58, 237, 0.55);
  color: #7c3aed;
}

.dark .dsh-astra-preset-btn:hover {
  color: #ddd6fe;
}

.dsh-astra-preset-btn--selected {
  background: rgba(124, 58, 237, 0.16);
  border-color: #8b5cf6;
  color: #6d28d9;
  font-weight: 600;
}

.dark .dsh-astra-preset-btn--selected {
  background: rgba(139, 92, 246, 0.28);
  border-color: #a78bfa;
  color: #f5f3ff;
}

.dsh-astra-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.dsh-astra-input {
  width: 100%;
  box-sizing: border-box;
  height: 26px;
  padding: 0 7px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.14));
  background: var(--dsw-alias-bg-module-platform, rgba(15, 23, 42, 0.04));
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 11.5px;
  font-family: inherit;
}

.dsh-astra-check {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 11px;
  color: var(--dsw-alias-label-primary, #374151);
  cursor: pointer;
}

.dsh-astra-check-hint {
  display: block;
  font-size: 10px;
  color: var(--dsw-alias-label-tertiary, #6b7280);
  margin-top: 2px;
}

.dsh-astra-cta {
  width: 100%;
  height: 28px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 52%, #a855f7 100%);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 3px 12px rgba(139, 92, 246, 0.32);
  transition: opacity 0.14s ease, transform 0.12s ease;
}

.dsh-astra-cta:hover:not(:disabled) {
  opacity: 0.94;
}

.dsh-astra-cta:disabled {
  opacity: 0.55;
  cursor: default;
}

.dsh-pm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));
  background: var(--dsw-alias-button-floating-fill, transparent);
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.12s ease, background-color 0.12s ease;
}

.dsh-pm-btn:disabled {
  opacity: 0.55;
  cursor: default;
}

.dsh-pm-btn--primary {
  flex: 1;
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  border-color: transparent;
  color: #ffffff;
}

.dsh-pm-btn--primary:hover:not(:disabled) {
  opacity: 0.92;
}

.dsh-pm-btn--danger {
  border-color: rgba(239, 68, 68, 0.4);
  color: #ef4444;
}

.dsh-pm-btn--sm {
  height: 24px;
  padding: 0 8px;
  font-size: 11.5px;
  border-radius: 6px;
}

.dsh-pm-cost-note {
  margin: 10px 0 0;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
  line-height: 1.4;
}

.dsh-pm-error {
  margin: 6px 0 0;
  font-size: 11.5px;
  color: #ef4444;
}

/* Status Dock (above composer) */
.dsh-pm-dock {
  box-sizing: border-box;
  width: 100%;
  border-radius: var(--dsw-radius-lg, 10px);
  border: 1px solid rgba(139, 92, 246, 0.34);
  background: var(--dsw-alias-card-fill, rgba(139, 92, 246, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
  padding: 8px 11px;
  margin-bottom: 6px;
  font-size: 12.5px;
}

.dsh-pm-dock--warn {
  border-color: rgba(245, 158, 11, 0.55);
  background: rgba(245, 158, 11, 0.08);
}

.dsh-pm-dock--done {
  border-color: rgba(16, 185, 129, 0.45);
  background: rgba(16, 185, 129, 0.07);
}

.dsh-pm-dock--error {
  border-color: rgba(239, 68, 68, 0.45);
  background: rgba(239, 68, 68, 0.07);
}

.dsh-pm-dock-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dsh-pm-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: rgba(139, 92, 246, 0.16);
  color: #8b5cf6;
  white-space: nowrap;
}

.dsh-pm-badge--warn {
  background: rgba(245, 158, 11, 0.18);
  color: #d97706;
}

.dsh-pm-badge--done {
  background: rgba(16, 185, 129, 0.18);
  color: #059669;
}

.dsh-pm-badge--error {
  background: rgba(239, 68, 68, 0.16);
  color: #dc2626;
}

.dsh-pm-phase-chip {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 5px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.25));
  color: var(--dsw-alias-label-secondary, #6b7280);
  white-space: nowrap;
}

.dsh-pm-dock-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #6b7280);
  white-space: nowrap;
}

.dsh-pm-dock-summary {
  flex: 1;
  min-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 12px;
}

.dsh-pm-dock-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.dsh-pm-progress {
  width: 100%;
  height: 3px;
  border-radius: 999px;
  background: rgba(139, 92, 246, 0.14);
  overflow: hidden;
  margin-top: 7px;
}

.dsh-pm-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #8b5cf6, #a855f7);
  transition: width 0.5s ease;
}

.dsh-pm-callout {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.35);
}

.dsh-pm-callout-title {
  font-weight: 600;
  font-size: 12px;
  color: #b45309;
  margin-bottom: 4px;
}

.dsh-pm-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.dsh-pm-option-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(217, 119, 6, 0.45);
  background: var(--dsw-alias-card-fill, #ffffff);
  color: inherit;
  font-size: 12px;
  cursor: pointer;
}

.dsh-pm-option-chip:hover {
  background: rgba(245, 158, 11, 0.18);
}

.dsh-pm-drawer {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.18));
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
}

.dsh-pm-drawer-list {
  margin: 4px 0 0;
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Shared form controls (used by Settings page & controls) */
.dsh-pm-label {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary, #6b7280);
  margin-bottom: 6px;
}

.dsh-pm-input {
  width: 100%;
  box-sizing: border-box;
  height: 30px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));
  background: var(--dsw-alias-bg-input, transparent);
  color: inherit;
  font-size: 12.5px;
  font-family: inherit;
}

.dsh-pm-checkbox-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12px;
  margin-bottom: 10px;
  cursor: pointer;
}

.dsh-pm-checkbox-hint {
  display: block;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
  margin-top: 2px;
}

.dsh-pm-btn-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

/* Settings Page */
.dsh-pm-settings {
  max-width: 680px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-size: 13px;
}

.dsh-pm-settings-card {
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22));
  border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-alias-card-fill, transparent);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dsh-pm-settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}

.dsh-pm-session-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.18));
}

/* =========================================================================
 * Enriched Context & Token Telemetry Ring (AstraContextRing)
 * ========================================================================= */
/* Hide duplicate bare native context ring when AstraContextRing is present */
[data-composer-card]:has(.dsh-astra-ctx-ring) ~ [data-composer-dock] > span:has(> button[aria-haspopup="dialog"] svg circle[stroke-dasharray]),
[data-composer-card]:has(.dsh-astra-ctx-ring) [data-dsh-claude-context-meter] {
  display: none !important;
}

.dsh-astra-ctx-ring {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 5px;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  font-family: inherit;
  line-height: 1;
  cursor: pointer;
  user-select: none;
  flex: none;
  outline: none;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.dsh-astra-ctx-ring:hover,
.dsh-astra-ctx-ring--open {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-ctx-ring:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4d6bfe));
}

.dsh-astra-ctx-ring--high {
  color: #ea580c;
}

.dsh-astra-ctx-ring--critical {
  color: #ef4444;
}

.dsh-astra-ctx-svg {
  display: block;
  flex: none;
}

.dsh-astra-ctx-track {
  fill: none;
  stroke: var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.3));
  stroke-width: 2;
}

.dsh-astra-ctx-arc {
  fill: none;
  stroke: var(--dsw-alias-state-business-primary, #4d6bfe);
  stroke-width: 2.1;
  stroke-linecap: round;
  transition: stroke-dasharray 0.35s ease, stroke 0.25s ease;
}

.dsh-astra-ctx-arc--healthy { stroke: #10b981; }
.dsh-astra-ctx-arc--moderate { stroke: #4b7cf8; }
.dsh-astra-ctx-arc--high { stroke: #f59e0b; }
.dsh-astra-ctx-arc--critical { stroke: #ef4444; }

.dsh-astra-ctx-ring-pct {
  letter-spacing: -0.02em;
}

/* Enriched Theme-Following Context Popover */
.dsh-astra-ctx-card {
  position: fixed;
  z-index: 9999;
  width: 276px;
  max-width: calc(100vw - 24px);
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-inverted, var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1)));
  background: linear-gradient(var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff)), var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff))), var(--dsw-alias-bg-base, #ffffff);
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(18px));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, blur(18px));
  color: var(--dsw-alias-label-primary, #111827);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent, var(--dsw-shadow-lv3, 0 12px 28px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.08)));
  padding: 11px 13px;
  box-sizing: border-box;
  font-family: inherit;
  animation: dsh-astra-pop 0.15s cubic-bezier(0.2, 0.9, 0.2, 1);
}

.dsh-astra-ctx-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.dsh-astra-ctx-head-left {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.dsh-astra-ctx-pct {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-ctx-pct--high { color: #d97706; }
.dsh-astra-ctx-pct--critical { color: #ef4444; }

.dsh-astra-ctx-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 1.5px 6px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.12));
  color: var(--dsw-alias-label-secondary, #6b7280);
}

.dsh-astra-ctx-badge--healthy {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

.dsh-astra-ctx-badge--moderate {
  background: rgba(75, 124, 248, 0.14);
  color: var(--dsw-alias-state-business-primary, #3b66f5);
}

.dsh-astra-ctx-badge--high {
  background: rgba(245, 158, 11, 0.16);
  color: #d97706;
}

.dsh-astra-ctx-badge--critical {
  background: rgba(239, 68, 68, 0.15);
  color: #dc2626;
}

.dsh-astra-ctx-mode {
  font-size: 9.5px;
  font-weight: 600;
  padding: 1.5px 5px;
  border-radius: 999px;
}

.dsh-astra-ctx-mode--ultra {
  background: rgba(245, 158, 11, 0.16);
  color: #d97706;
}

.dsh-astra-ctx-mode--persistent {
  background: rgba(139, 92, 246, 0.16);
  color: #8b5cf6;
}

.dsh-astra-ctx-head-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
  min-width: 0;
}

.dsh-astra-ctx-figures {
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #111827);
  white-space: nowrap;
}

.dsh-astra-ctx-sub {
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* Stacked Context Bar */
.dsh-astra-ctx-bar {
  display: flex;
  gap: 1.5px;
  height: 6px;
  margin: 9px 0 10px;
  corner-shape: round;
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.14));
  overflow: hidden;
}

.dsh-astra-ctx-seg {
  height: 100%;
  min-width: 2px;
  border-radius: 1px;
  transition: width 0.3s ease;
}

.dsh-astra-ctx-seg--system { background: #4b7cf8; }
.dsh-astra-ctx-seg--tools { background: #8b5cf6; }
.dsh-astra-ctx-seg--messages { background: #14b8a6; }
.dsh-astra-ctx-seg--healthy { background: #10b981; }
.dsh-astra-ctx-seg--moderate { background: #4b7cf8; }
.dsh-astra-ctx-seg--high { background: #f59e0b; }
.dsh-astra-ctx-seg--critical { background: #ef4444; }

/* Composition Breakdown Rows */
.dsh-astra-ctx-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dsh-astra-ctx-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  line-height: 1.35;
}

.dsh-astra-ctx-row-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}

.dsh-astra-ctx-dot {
  width: 7px;
  height: 7px;
  corner-shape: round;
  border-radius: 2px;
  flex: none;
}

.dsh-astra-ctx-dot--system { background: #4b7cf8; }
.dsh-astra-ctx-dot--tools { background: #8b5cf6; }
.dsh-astra-ctx-dot--messages { background: #14b8a6; }
.dsh-astra-ctx-dot--free { background: var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.32)); }

.dsh-astra-ctx-row-val {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-ctx-row-pct {
  font-size: 10px;
  font-weight: 400;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  min-width: 30px;
  text-align: right;
}

/* Cumulative Token & KV Cache Card */
.dsh-astra-ctx-usage {
  margin-top: 9px;
  padding-top: 9px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.08));
}

.dsh-astra-ctx-usage-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  margin-bottom: 6px;
}

.dsh-astra-ctx-usage-total {
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-ctx-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}

.dsh-astra-ctx-tile {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px 8px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.06));
}

.dsh-astra-ctx-tile-label {
  font-size: 10px;
  color: var(--dsw-alias-label-tertiary, #8e929b);
}

.dsh-astra-ctx-tile-val {
  font-size: 12.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #111827);
  line-height: 1.2;
}

.dsh-astra-ctx-tile-val--good {
  color: #10b981;
}

.dsh-astra-ctx-tile-sub {
  font-size: 9.5px;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  font-variant-numeric: tabular-nums;
}

.dsh-astra-ctx-hitbar {
  height: 3px;
  border-radius: 999px;
  background: var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.2));
  overflow: hidden;
  margin-top: 2px;
}

.dsh-astra-ctx-hitbar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #10b981, #34d399);
  transition: width 0.3s ease;
}

.dsh-astra-ctx-empty {
  font-size: 11px;
  line-height: 1.45;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  padding: 2px 0 4px;
}

/* Footer Compact Action */
.dsh-astra-ctx-footer {
  margin-top: 9px;
  padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.08));
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.dsh-astra-ctx-compact-btn {
  width: 100%;
  height: 26px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.12));
  background: var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 11px;
  font-weight: 500;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.dsh-astra-ctx-compact-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14));
}

.dsh-astra-ctx-compact-btn:disabled {
  opacity: 0.48;
  cursor: default;
}

.dsh-astra-ctx-feedback {
  font-size: 10.5px;
  line-height: 1.35;
  color: #10b981;
  text-align: center;
}

.dsh-astra-ctx-feedback--err {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}
`;

let styleMountCount = 0;

export function mountPersistentStyles(): () => void {
  if (typeof document === 'undefined') return () => {};
  styleMountCount += 1;
  if (!document.getElementById(STYLE_ELEMENT_ID)) {
    const el = document.createElement('style');
    el.id = STYLE_ELEMENT_ID;
    el.textContent = PERSISTENT_MODE_CSS;
    document.head.appendChild(el);
  }
  return () => {
    styleMountCount = Math.max(0, styleMountCount - 1);
    if (styleMountCount === 0) {
      document.getElementById(STYLE_ELEMENT_ID)?.remove();
    }
  };
}
