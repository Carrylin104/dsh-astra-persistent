# dsh-astra-persistent（DSH 持续模式插件）

[![CI](https://github.com/Carrylin104/dsh-astra-persistent/actions/workflows/ci.yml/badge.svg)](https://github.com/Carrylin104/dsh-astra-persistent/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/dsh-astra-persistent)](https://www.npmjs.com/package/dsh-astra-persistent)
[![License: MIT](https://img.shields.io/badge/License-MIT-violet.svg)](./LICENSE)

**简体中文** | [English](./README.md)

将类似 **GPT-6.3 Astra 持续模式（Persistent Mode）** 的长时长自主攻坚能力引入 **DeepSeek Harness (`@deepseek-ai/dsh`)**，并且支持在 DSH 内的**任意模型**（DeepSeek / Claude / Gemini / OpenAI / 本地模型等）上激活使用。

安装本插件后，AI 不再在单轮回复后半途而废，而是围绕既定目标在预算时间内跨轮自主规划、编码、运行测试验证、自我纠错、通过批判式自检门禁后才正式交卷；同时提供完整的 Web / 桌面端 `∞` 开关、实时状态 Dock、设置面板与 `/persistent` 斜杠命令。

---

## 核心特性对照

| 能力维度 | GPT-6.3 Astra 持续模式 | `dsh-astra-persistent` |
| :--- | :--- | :--- |
| **模型支持** | 仅限 GPT-6.3 Astra | **DSH 内任意模型通用** |
| **时间与轮次预算** | 最高 24h 截止时间 | 支持 `1m` ~ `24h`（默认 `60m`）+ 最大轮次上限 |
| **时钟感知** | 托管 `clock` 工具 | `persistent_clock` 工具 + 动态阶段遥测上下文 |
| **自主多轮循环** | 后台持续推进 | 规避 DSH `turn/end` 状态竞态的安全续跑驱动器 |
| **双保险验收门禁** | 内置自我验证 | `persistent_finish` 首次调用强制触发一轮对抗式 Self-Audit 复核 |
| **阻塞人工求助** | 遇歧义停下询问 | `persistent_need_input` 优雅挂起 + UI 快捷选项芯片，回复即自动恢复 |
| **随时干预与安全中止** | 暂停 / 恢复 / 改目标 | 暂停期间自动顺延截止时间；用户点停止立即暂停，绝不抢跑 |
| **故障自愈与熔断** | 服务端托管 | 429 `Retry-After` / 5xx 指数退避、`max-tokens` 无缝续写、停滞空转熔断 |
| **原生 UI 交互** | 输入框紫色 `∞` 按钮 | 输入框紫色 `∞` 开关胶囊 + 输入框上方实时状态 Dock + 设置页管理 |

---

## 快速安装

兼容 **DeepSeek Harness `>=0.2.0-alpha.0`**（支持 **Web / CLI** 与 **桌面端 Desktop**）。

### 方式一：通过 npm 一行安装（推荐）

```bash
dsh plugin --profile web add dsh-astra-persistent
```

### 方式二：通过 GitHub 仓库一行直装

仓库内置预构建产物 `dist/`，无需本地编译即可直接安装：

```bash
dsh plugin --profile web add github:Carrylin104/dsh-astra-persistent
```

### 方式三：通过 GitHub Release 离线包（`.tgz`）安装

```bash
dsh plugin --profile web add https://github.com/Carrylin104/dsh-astra-persistent/releases/download/v0.2.0/dsh-astra-persistent-0.2.0.tgz
```

> **DSH 桌面端用户**：可在 `dshmarket` 上架后直接搜索安装，或将插件包 / Release `.tgz` 链接 / 本地 `link:` 路径加入桌面 profile（`~/.dsh/profiles/desktop/package.json` 的 `dependencies` 与 `dsh.profile.bundles`），完全退出并重启桌面端即可生效。

### 方式四：本地克隆一键脚本安装

**Windows（PowerShell）：**
```powershell
.\scripts\install-local.ps1
```

**macOS / Linux：**
```bash
chmod +x ./scripts/install-local.sh
./scripts/install-local.sh
```

或零侵入快速试跑（`--patch`）：
```bash
npx @deepseek-ai/dsh@latest web --patch "/你的绝对路径/dsh-astra-persistent/cordis.patch.yml"
```

---

## 使用指南

### 1. 界面交互（推荐）

1. 打开 DSH 桌面端或 Web UI（默认 `http://127.0.0.1:3080`）。
2. 点击输入框工具栏右侧的 **`∞`** 胶囊按钮。
3. 选择预设时间预算（`30m` / `1h` / `2h` / `6h` / `12h` / `24h`）或自定义分钟数、最大轮次及“完结前强制自检复核”，点击 **激活持续模式**。
4. 发送你的复杂目标任务，输入框上方会自动弹出 **实时状态 Dock**：
   - 实时状态与阶段（`规划阶段` → `执行攻坚` → `收尾冲刺` → `自检复核`）
   - 本地 1 秒平滑倒计时与进度条
   - 当前轮次与最新里程碑摘要（点击 **详情** 可展开查看全部里程碑、转向记录与验收证据清单）
   - 快捷控制：**暂停 / 继续运行**、**+30m**、**停止持续模式**
   - 当 Agent 调用 `persistent_need_input` 时，高亮显示阻塞问题与可点击的选项按钮

### 2. 斜杠命令（`/persistent`）

在桌面端、Web UI 和 CLI 均可直接使用（不污染模型对话历史）：

```text
/persistent start 2h 重构认证模块并确保全部单元测试通过
/persistent on 4h                  # 预激活持续模式，发送下一条消息即开始计时
/persistent pause                  # 暂停持续循环（保留剩余时间预算）
/persistent resume                 # 恢复运行并唤醒空闲 Agent
/persistent extend 30m             # 延长 30 分钟预算
/persistent steer 优先排查数据库并发死锁问题
/persistent status                 # 查看当前预算、阶段、轮次与最新里程碑
/persistent stop                   # 停止当前会话的持续模式
```

### 3. 模型侧内置工具

插件通过 `ctx.tools` 自动向模型注册 4 个平台无关工具：

- **`persistent_clock`**：查询当前时间、已用/剩余预算、预算百分比、剩余轮次与阶段建议。
- **`persistent_checkpoint`**：上报阶段里程碑（已完成项、下一步计划、验证状态），实时同步到 UI 并重置停滞计数器。
- **`persistent_finish`**：提交最终验收总结与证据清单。开启 `requireSelfAudit` 时，首次调用会进入 **自检复核（Self-Audit）**，要求模型用真实命令/检查复核后再传 `auditConfirmed: true` 正式完结。
- **`persistent_need_input`**：仅在缺少凭证、高风险确认或真实需求歧义时挂起循环等待用户回答；用户回复后自动恢复执行。

---

## 安全护栏与费用提醒

- **Token 消耗提醒**：持续模式会跨多轮连续思考与调用工具，Token 消耗显著高于普通单轮问答，请明确验收目标并合理设定预算。
- **人工中止优先**：用户在 DSH 中点击停止按钮（`user-abort`）时，插件立即切入 `paused_user`，绝不自动续跑和用户抢控制权。
- **重启防意外扣费**：默认 `resumeOnStartup: false`，若 DSH 进程意外重启，运行中的持续会话会安全恢复为 `paused_user`，等待你确认点击“继续运行”。
- **永久错误秒级熔断**：遇到 `401`/`402`/`403`/`404`（Key 无效、余额不足、模型不存在）立即触发安全熔断，避免无效重试。

---

## 本地开发与验证

```bash
npm install
npm run typecheck
npm run build
npm test
npm run pack:check
```

更多贡献与版本发布说明请参阅 [CONTRIBUTING.md](./CONTRIBUTING.md) 与 [CHANGELOG.md](./CHANGELOG.md)。

## 开源协议

[MIT](./LICENSE) © [Carryli](https://github.com/Carrylin104)
