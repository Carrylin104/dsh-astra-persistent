# dsh-astra-persistent

[![CI](https://github.com/Carrylin104/dsh-astra-persistent/actions/workflows/ci.yml/badge.svg)](https://github.com/Carrylin104/dsh-astra-persistent/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/dsh-astra-persistent)](https://www.npmjs.com/package/dsh-astra-persistent)
[![License: MIT](https://img.shields.io/badge/License-MIT-violet.svg)](./LICENSE)

[简体中文](./README.zh-CN.md) | **English**

Bring **GPT-6.3 Astra style Persistent Mode (持续模式)** to **any model** running inside **DeepSeek Harness (`@deepseek-ai/dsh`)**.

Instead of stopping after a single turn with partial work, `dsh-astra-persistent` gives any LLM (DeepSeek, Claude, Gemini, OpenAI, local models, etc.) a disciplined, budget-aware autonomous loop with wall-clock awareness, milestone checkpoints, dual-gate adversarial self-audit before finishing, transient error recovery, stagnation circuit breakers, slash commands, and a native DSH Web UI (`∞ Persistent` toggle + live status dock + settings panel).

---

## Feature Comparison with GPT-6.3 Astra Persistent Mode

| Capability | GPT-6.3 Astra Persistent Mode | `dsh-astra-persistent` |
| :--- | :--- | :--- |
| **Model Support** | GPT-6.3 Astra only | **Any model configured in DSH** |
| **Long-Horizon Budget** | Up to 24h deadline | Configurable `1m` – `24h` (default `60m`) + max turns |
| **Wall-Clock Awareness** | Hosted `clock` tool | `persistent_clock` tool + live dynamic phase telemetry |
| **Autonomous Multi-Turn Loop** | Native background continuation | Race-safe `turn/end` + `agent.whenIdle()` continuation driver |
| **Self-Audit & Verification** | Built-in self-correction | Mandatory 2-stage Self-Audit challenge inside `persistent_finish` |
| **Human Escalation** | Stops when blocked | `persistent_need_input` pauses cleanly + clickable quick-reply chips |
| **User Steering & Abort Safety** | Pause / resume / steer mid-run | Pause shifts deadline forward; user Stop/Esc immediately pauses (never fights user) |
| **Resilience Guardrails** | Server-managed | 429 `Retry-After` / 5xx exponential backoff, `max-tokens` resume, stagnation breaker |
| **Web UI Controls** | Composer `∞` violet button | Composer `∞` violet toggle pill + input dock status bar + Settings section |

---

## Installation

Compatible with **DeepSeek Harness `>=0.2.0-alpha.0`** (both **Web / CLI** and **Desktop**).

### Option 1: Install from npm (Recommended)

```bash
dsh plugin --profile web add dsh-astra-persistent
```

### Option 2: Install Directly from GitHub

```bash
dsh plugin --profile web add github:Carrylin104/dsh-astra-persistent
```

### Option 3: Install from GitHub Release Tarball (`.tgz`)

```bash
dsh plugin --profile web add https://github.com/Carrylin104/dsh-astra-persistent/releases/download/v0.2.0/dsh-astra-persistent-0.2.0.tgz
```

> **DSH Desktop users**: Install via `dshmarket` (after registry listing), or add the package / tarball URL / local `link:` entry into your Desktop profile (`~/.dsh/profiles/desktop/package.json`), then fully restart DeepSeek Harness Desktop.

### Option 4: Local Clone (One-Click Script)

**Windows (PowerShell):**
```powershell
.\scripts\install-local.ps1
```

**macOS / Linux:**
```bash
chmod +x ./scripts/install-local.sh
./scripts/install-local.sh
```

Or zero-install quick preview via `--patch`:
```bash
npx @deepseek-ai/dsh@latest web --patch /absolute/path/to/dsh-astra-persistent/cordis.patch.yml
```

---

## Usage

### 1. Web UI / Desktop UI (Recommended)

1. Open DSH Desktop or DSH Web UI (`http://127.0.0.1:3080`).
2. Click the **`∞`** pill button in the composer action bar (`conversation.input.right`).
3. Choose a preset time budget (`30m`, `1h`, `2h`, `6h`, `12h`, `24h`), max turns, and Self-Audit toggle, then click **Enable Persistent Mode**.
4. Send your goal prompt. The **Live Status Dock** appears right above the composer showing:
   - Status & phase (`Planning` → `Working` → `Wrapping Up` → `Self-Auditing`)
   - Live 1-second countdown timer & progress bar
   - Turn counter & latest checkpoint summary (click **Details** to expand checkpoints & verified criteria)
   - Quick actions: **Pause / Resume**, **+30m**, **Stop**
   - Blocking question banner with clickable option chips whenever the agent invokes `persistent_need_input`

### 2. Slash Commands (`/persistent`)

Works in DSH Desktop, Web UI, and CLI:

```text
/persistent start 2h Refactor auth service and make all tests pass
/persistent on 4h                  # Arm persistent mode for your next prompt
/persistent pause                  # Pause (preserves remaining time budget)
/persistent resume                 # Resume and wake agent if idle
/persistent extend 30m             # Extend time budget (+30m)
/persistent steer Focus on Postgres edge cases first
/persistent status                 # Inspect budget, phase, turns, checkpoints
/persistent stop                   # Turn off persistent mode
```

### 3. Model-Facing Tools

Registered automatically via `ctx.tools`:

- **`persistent_clock`** — Returns wall-clock time, elapsed/remaining budget, percent used, remaining turns, current phase, and pacing guidance.
- **`persistent_checkpoint`** — Records structured milestones (`summary`, `completedItems`, `nextSteps`, `verificationStatus`), streams them to the Web UI dock, and resets stagnation tracking.
- **`persistent_finish`** — Finalizes the persistent run with `summary` and `verifiedCriteria`. When `requireSelfAudit: true`, the **first call** triggers an adversarial Self-Audit challenge; the model must verify all claims empirically and confirm with `auditConfirmed: true`.
- **`persistent_need_input`** — Pauses the loop cleanly when human credentials, irreversible approvals, or product decisions are required; resumes automatically on the user's next reply.

---

## Configuration (`cordis.patch.yml` or Settings → Persistent Mode)

| Option | Default | Description |
| :--- | :--- | :--- |
| `defaultDurationMinutes` | `60` | Default budget in minutes (`1` – `1440`) |
| `maxDurationMinutes` | `1440` | Maximum allowed budget in minutes (`24h`) |
| `maxTurns` | `40` | Default maximum autonomous turns per run |
| `wrapUpLeadMinutes` | `10` | Minimum lead time before entering `wrapping_up` phase |
| `wrapUpLeadRatio` | `0.15` | Budget fraction threshold for `wrapping_up` phase |
| `requireSelfAudit` | `true` | Enforce 2-stage self-audit challenge before `persistent_finish` |
| `cooldownMs` | `3000` | Cooldown delay between autonomous turns (ms) |
| `maxConsecutiveErrors` | `5` | Consecutive transient errors before circuit breaker trips |
| `maxStagnantTurns` | `3` | Consecutive stagnant/no-progress turns before circuit breaker trips |
| `baseRetryDelayMs` | `5000` | Base exponential backoff delay for 429 / 5xx retries (ms) |
| `maxRetryDelayMs` | `120000` | Cap for exponential backoff delay (ms) |
| `resumeOnStartup` | `false` | Safely pause running sessions on DSH host restart (prevents surprise spend) |
| `enableBrowserNotifications` | `true` | Optional desktop notifications on completion, input requests, or stops |

---

## Safety & Cost Guardrails

- **Token Usage Warning**: Long-horizon autonomous execution consumes substantially more tokens than single-turn chat. Define clear acceptance criteria and pick an appropriate duration/turn cap.
- **User Abort Priority**: Clicking Stop/Cancel immediately transitions the run to `paused_user`; the plugin never fights the user with immediate auto-continue.
- **Safe Host Restarts**: By default (`resumeOnStartup: false`), if DSH restarts while a run was active, it restores into `paused_user` with a one-click Resume banner so tokens are never spent unexpectedly.
- **Permanent Error Isolation**: `401`/`402`/`403`/`404` auth, billing, and missing-model errors trip the circuit breaker immediately rather than burning retries.

---

## Development & Verification

```bash
npm install
npm run typecheck
npm run build
npm test
npm run pack:check
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) and [CHANGELOG.md](./CHANGELOG.md) for release and contribution guidelines.

## License

[MIT](./LICENSE) © [Carryli](https://github.com/Carrylin104)
