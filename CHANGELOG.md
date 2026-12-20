# Changelog

All notable changes to `dsh-astra-persistent` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.5.0] - 2026-12-20

### Added
- **Enriched Context & Token Telemetry Ring (`AstraContextRing` + `SessionContextBridge`)**:
  - Embedded a color-coded circular context occupancy ring (`0–50%` Optimal, `50–75%` Moderate, `75–90%` High, `≥90%` Critical) right beside the effort/Ultra/Persistent pill inside `conversation.input.model`, automatically suppressing duplicate bare native rings via `:has(.dsh-astra-ctx-ring)`.
  - Click-open theme-following telemetry popover showing:
    - Live occupancy percentage, health badge, active `Ultra`/`∞` mode chips, exact used/window capacity, and remaining headroom.
    - Multi-segment composition bar and per-category breakdown (`System Prompt`, `Tool Schemas`, `Messages`, `Available`) with exact window shares.
    - Cumulative session token analytics (`Input` / `Uncached`, `Output` incl. reasoning, `Cache Read` / `Cache Write`, and `KV Cache Hit Rate` progress bar).
    - One-click **Compact Context (`/compact`)** button wired to a new Host endpoint (`POST /api/plugins/persistent-mode/sessions/:id/compact`) invoking DSH's official `compaction.compactNow` service.

## [0.4.0] - 2026-12-20

### Added
- **Codex-Style `Ultra` Mode (`xhigh` + Proactive Parallel Subagent Orchestration)**:
  - Added an `Ultra` stop at the top of the Astra reasoning slider (right before the `∞` Persistent orb), plus `/ultra [on|off|status]` and `/persistent ultra [on|off]` slash commands and `POST /api/plugins/persistent-mode/sessions/:id/ultra` REST endpoint.
  - Selecting `Ultra` automatically elevates the model's wire `reasoningEffort` to `xhigh` (or the model's highest supported tier such as `max` on DeepSeek V4.1 / `high` on 3-tier models) AND injects a session-scoped `persistent-mode:ultra-subagents` system prompt guiding aggressive parallel fan-out across DSH's native subagent tools (`subagent`, `subagent_fork`, `list_agents`, `wait_agent`, `send_message`, `team_task_*`) with parallel reconnaissance, disjoint-scope parallel edits, and independent adversarial verification.
  - Works standalone OR combined orthogonally with `∞ Persistent` (`Ultra · Persistent`).
- **Compact All-English Effort Pill & Full 4-Tier DeepSeek Support**:
  - Compacted popover card (`252px` wide, `34px` tall slider), removed the `off` filter on `deepseek-account` / `deepseek-official` so all 4 tiers (`Off / Low / High / Max`) plus `Ultra` are selectable, and standardized the composer seat & slider UI to clean all-English copy with tier-tinted pill styling.

## [0.3.0] - 2026-12-20

### Added
- **Full `dsh-auto-reasoning` Integration**:
  - Unified host sub-export (`dsh-astra-persistent/auto-reasoning`) providing automatic reasoning capability reconciliation across `@deepseek-ai/dsh-llm-pi-ai` providers, 67 mainstream model rules across 14 brands, protocol templates, and Typert upstream `/models` effort sync (`autoReasoningUpstream.read`, compatible with DSH `0.3.0-rc.4` `@deepseek-ai/dsh-credentials`).
  - Integrated the full Settings → **推理强度** page (`settings.section` `id: 'reasoning'`) directly into `dsh-astra-persistent/client` alongside **持续模式**, and unified `model-efforts.ts` to read the shared 67-model rules as a single source of truth.
- **Embedded Composer Model + Effort/Persistent Seat (`AstraModelEffortSeat`)**:
  - Mounted directly into `conversation.input.model` (`priority: -100`), placing `[Model ▾]` and the inline `[Medium / ∞ Persistent]` trigger pill side-by-side in the composer's reasoning-effort slot (removing the separate standalone `[∞]` button and cleanly signalling `dsh-claude-style` to hand back the seat without duplicate buttons).
  - Clicking the model trigger opens a theme-following model picker menu with instant search (>4 models) and provider grouping; clicking the effort pill opens the Astra cosmic metaball slider directly above it.
- **100% Theme-Following UI (Light & Dark Mode)**:
  - Replaced hardcoded dark card/track colors with DSH native theme CSS variables (`--dsw-specific-menu`, `--dsw-alias-bg-base`, `--dsw-alias-bg-module-platform`, `--dsw-alias-label-*`, `--dsw-alias-border-*`, `color-mix`), added a sculpted circular orb socket (`.dsh-astra-orb-well`) and `corner-shape: round` so Light Mode and Dark Mode both look crisp and native.
  - Live anchor tracking keeps the popover aligned above the effort pill even when the Persistent status dock opens or closes.

## [0.2.0] - 2026-12-20

### Added
- **GPT-6.3 Astra Cosmic Metaball Slider UI (`AstraCosmicSlider`)**:
  - Replaced the plain popover form with an authentic GPT-6.3 Astra dark obsidian glass popover card (`⚡`, dynamic blue→violet title + clickable `<Model Name> ›` subtitle, `↻` reset/extend).
  - Liquid white SVG metaball filter (`feGaussianBlur` + `feColorMatrix`) fusing the draggable slider thumb and the `∞` orb across the track gap during pull-to-engage and pull-to-disengage gestures.
  - Real-time animated starfield particle `<canvas>` transitioning from blue effort fill → aurora blue-violet warning (`使用额度消耗更快` / `Uses quota faster`) → 550ms hold-to-enable ring (`继续按住即可启用` / `Keep holding to enable`) → deep cosmic purple nebula when latched into `Persistent` mode.
- **Universal Mainstream Model & Reasoning Effort Integration (`model-efforts.ts`)**:
  - Connects optionally to DSH's `modelDirectories` service (`@deepseek-ai/dsh-client-ui-model-selection`) to read and switch the live session model and its supported reasoning effort tiers (`关闭 / 极低 / 轻度 / 中 / 高 / 极高 / 最高`) directly from the slider.
  - Inline provider-grouped model switcher drawer (`<Model Name> ›`) and mainstream fallback profiles covering OpenAI GPT-6.3/6.2/6.1/6/5.x, Claude 5.5/5/4.x, DeepSeek V4.1/V4/R1, Gemini 4/3.x, Qwen 4/3.x, Kimi K3/K2, GLM 5.x, xAI Grok 4.x, MiniMax, StepFun, Ant Ring/Ling, Doubao, Hunyuan, and Mistral.
  - Collapsible `⚡` tuning drawer retaining full access to time budget presets (`30m`–`24h`), custom minutes, max turns, and Self-Audit toggle.

## [0.1.0] - 2026-12-20

### Added
- **Universal Persistent Mode Engine (`PersistentModeService`)**:
  - Configurable wall-clock time budget (`1m` – `24h`, default `60m`) and turn caps (`maxTurns`) working across any LLM configured in DeepSeek Harness (`@deepseek-ai/dsh`).
  - Phase progression (`planning` → `working` → `wrapping_up` → `auditing`) with KV-cache-friendly static protocol section and dynamic per-turn telemetry context.
  - Race-safe continuation driver handling DSH `turn/end` vs `agent.status === 'running'` (`waitForAgentIdle`).
  - Atomic JSON session persistence under `~/.dsh/persistent-mode/` with safe restart pause (`resumeOnStartup: false`).
- **Model-Facing Tools (`ctx.tools`)**:
  - `persistent_clock`, `persistent_checkpoint`, `persistent_finish` (with mandatory 2-stage adversarial Self-Audit challenge), and `persistent_need_input` (clean human escalation pause).
- **Resilience & Safety Guardrails**:
  - Error classification for `429` (`Retry-After`), `5xx`/timeouts with exponential backoff, `max-tokens` seamless resume, `context_overflow` recovery, immediate permanent-error (`401`/`402`/`403`/`404`) circuit breaker, stagnation fingerprint breaker, and strict user-abort priority.
- **Slash Commands (`/persistent`)**:
  - `start`, `on`, `pause`, `resume`, `extend`, `steer`, `status`, `stop`, `help`.
- **Native Web & Desktop UI**:
  - Composer right-toolbar `∞` violet toggle pill (`conversation.input.right`) with Portal budget popover.
  - Live status dock (`conversation.input.dock`) with 1-second countdown, phase progress bar, checkpoint details drawer, pause/resume/+30m/stop controls, and clickable `persistent_need_input` quick-reply chips.
  - Dedicated Settings panel (`settings.section` + `settings.section.icon`) and REST + SSE bridge (`/api/plugins/persistent-mode/*`).
- **Packaging & Compatibility**:
  - Compatible with DeepSeek Harness `>=0.2.0-alpha.0` (verified on Desktop `0.2.2-rc.5` and Web `0.3.0-rc.4`).
  - Dual-bundle build (Node ESM host + Browser `window.__ModuleLoader__.load` client), CI verification, and automated GitHub Release + npm publish workflows.
