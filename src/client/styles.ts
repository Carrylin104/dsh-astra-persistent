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
 * GPT-6.3 Astra Cosmic Metaball Popover Card
 * ========================================================================= */
.dsh-astra-card {
  position: fixed;
  z-index: 9999;
  width: 312px;
  max-width: calc(100vw - 24px);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: linear-gradient(180deg, rgba(35, 36, 41, 0.97) 0%, rgba(26, 27, 31, 0.98) 100%);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  color: #f3f4f6;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.48), 0 2px 10px rgba(0, 0, 0, 0.28);
  padding: 13px 16px 15px;
  box-sizing: border-box;
  font-family: inherit;
  animation: dsh-astra-pop 0.16s cubic-bezier(0.2, 0.9, 0.2, 1);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.dsh-astra-card--cosmic {
  border-color: rgba(167, 139, 250, 0.34);
  box-shadow:
    0 18px 44px rgba(0, 0, 0, 0.52),
    0 0 28px rgba(139, 92, 246, 0.2),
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
  grid-template-columns: 28px 1fr 28px;
  align-items: start;
  gap: 6px;
  margin-bottom: 13px;
}

.dsh-astra-icon-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #8e929b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.dsh-astra-icon-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.08);
  color: #e5e7eb;
}

.dsh-astra-icon-btn--active {
  background: rgba(139, 92, 246, 0.22);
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
  min-height: 40px;
  text-align: center;
  min-width: 0;
}

.dsh-astra-title {
  font-size: 15.5px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.01em;
  color: #6bb6ff;
  transition: color 0.2s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.dsh-astra-title--violet {
  color: #b79cff;
  text-shadow: 0 0 14px rgba(167, 139, 250, 0.35);
}

.dsh-astra-subtitle {
  margin-top: 3px;
  font-size: 12.5px;
  line-height: 1.3;
  color: #9ca3af;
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
  border: none;
  background: transparent;
  padding: 1px 6px;
  border-radius: 6px;
  cursor: pointer;
  font-family: inherit;
}

.dsh-astra-subtitle--btn:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #e5e7eb;
}

.dsh-astra-subtitle--warn {
  color: #cbd5e1;
}

.dsh-astra-subtitle--hold {
  color: #ddd6fe;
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
  padding: 2px 0;
}

.dsh-astra-slider-row {
  position: relative;
  width: 280px;
  height: 44px;
  user-select: none;
  touch-action: none;
  cursor: grab;
  outline: none;
}

.dsh-astra-slider-row:active {
  cursor: grabbing;
}

.dsh-astra-slider-row:focus-visible .dsh-astra-track {
  box-shadow: 0 0 0 2px rgba(167, 139, 250, 0.65);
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
  width: 224px;
  height: 44px;
  border-radius: 999px;
  background: #303137;
  overflow: hidden;
  box-shadow:
    inset 0 1px 3px rgba(0, 0, 0, 0.48),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06);
}

.dsh-astra-blue-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, #0d7dff 0%, #2494ff 65%, #3ea5ff 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
}

.dsh-astra-smooth {
  transition: width 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;
}

.dsh-astra-cosmic-fill {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, #3c7cff 0%, #6b54ff 42%, #9a54ff 76%, #bf6bff 100%);
  transition: opacity 0.22s ease, background 0.35s ease;
  pointer-events: none;
}

.dsh-astra-cosmic-fill--latched {
  background: linear-gradient(90deg, #3b1e73 0%, #5731a6 50%, #44227d 100%);
  box-shadow:
    inset 0 0 16px rgba(167, 139, 250, 0.32),
    inset 0 0 0 1px rgba(196, 181, 253, 0.22);
}

.dsh-astra-stars {
  position: absolute;
  left: 0;
  top: 0;
  width: 224px;
  height: 44px;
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
  width: 5px;
  height: 5px;
  border-radius: 999px;
  transform: translate(-50%, -50%);
  background: rgba(255, 255, 255, 0.26);
  transition: background-color 0.16s ease;
}

.dsh-astra-dot--filled {
  background: rgba(255, 255, 255, 0.55);
}

/* Liquid Gooey Metaball Layer */
.dsh-astra-goo-svg {
  position: absolute;
  left: 0;
  top: 0;
  width: 280px;
  height: 44px;
  pointer-events: none;
  overflow: visible;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.32));
}

.dsh-astra-thumb-smooth {
  transition: cx 0.22s cubic-bezier(0.22, 1, 0.36, 1), r 0.2s ease;
}

/* Crisp Unfiltered ∞ Orb Foreground */
.dsh-astra-orb-hit {
  position: absolute;
  left: 236px;
  top: 0;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: #2c2d33;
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
  width: 21px;
  height: 21px;
  display: block;
}

.dsh-astra-hold-ring {
  position: absolute;
  inset: 0;
  width: 44px;
  height: 44px;
  pointer-events: none;
}

/* Compact Active Controls Bar */
.dsh-astra-active-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  flex-wrap: wrap;
}

.dsh-astra-chip-btn {
  height: 26px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: #e5e7eb;
  font-size: 11.5px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.dsh-astra-chip-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12);
}

.dsh-astra-chip-btn--violet {
  background: rgba(139, 92, 246, 0.26);
  border-color: rgba(167, 139, 250, 0.45);
  color: #ede9fe;
}

.dsh-astra-chip-btn--danger {
  border-color: rgba(248, 113, 113, 0.4);
  color: #fca5a5;
}

.dsh-astra-chip-btn--danger:hover:not(:disabled) {
  background: rgba(239, 68, 68, 0.16);
}

/* Collapsible Model & Budget Drawers inside Astra Card */
.dsh-astra-drawer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dsh-astra-drawer-title {
  font-size: 11.5px;
  font-weight: 600;
  color: #9ca3af;
}

.dsh-astra-drawer-label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  color: #9ca3af;
  margin-bottom: 5px;
}

.dsh-astra-model-list {
  max-height: 210px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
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
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: #71717a;
  padding: 2px 6px;
}

.dsh-astra-model-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 6px 8px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #e5e7eb;
  font-size: 12px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.dsh-astra-model-item:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.08);
}

.dsh-astra-model-item--selected {
  background: rgba(139, 92, 246, 0.22);
  color: #ddd6fe;
  font-weight: 600;
}

.dsh-astra-model-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.dsh-astra-model-tiers {
  flex: none;
  font-size: 10.5px;
  color: #9ca3af;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
}

.dsh-astra-empty {
  font-size: 12px;
  color: #9ca3af;
  padding: 6px 2px;
}

.dsh-astra-presets {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 5px;
}

.dsh-astra-preset-btn {
  height: 26px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: #e5e7eb;
  font-size: 11.5px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.12s ease;
}

.dsh-astra-preset-btn:hover {
  border-color: rgba(167, 139, 250, 0.65);
  color: #ddd6fe;
}

.dsh-astra-preset-btn--selected {
  background: rgba(139, 92, 246, 0.28);
  border-color: #a78bfa;
  color: #f5f3ff;
  font-weight: 600;
}

.dsh-astra-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.dsh-astra-input {
  width: 100%;
  box-sizing: border-box;
  height: 28px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #f3f4f6;
  font-size: 12px;
  font-family: inherit;
}

.dsh-astra-check {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 11.5px;
  color: #d1d5db;
  cursor: pointer;
}

.dsh-astra-check-hint {
  display: block;
  font-size: 10.5px;
  color: #9ca3af;
  margin-top: 2px;
}

.dsh-astra-cta {
  width: 100%;
  height: 32px;
  border: none;
  border-radius: 9px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 52%, #a855f7 100%);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(139, 92, 246, 0.35);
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
