# Changelog

All notable changes to `dsh-astra-persistent` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
