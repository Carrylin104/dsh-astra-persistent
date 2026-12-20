/** Offline rules supplement the adapter's catalog; they never change model ids or contact providers. */
const THREE = { low: 'low', medium: 'medium', high: 'high' };
const FOUR = { ...THREE, xhigh: 'xhigh' };
const FIVE = { ...FOUR, max: 'max' };
const TOGGLE = { off: null, high: 'high' };
const RESPONSES = ['openai-responses', 'azure-openai-responses', 'openai-codex-responses'];
const CHAT = 'openai-completions';
const ANTHROPIC = 'anthropic-messages';
const chat = (thinkingFormat, extra = {}) => ({ thinkingFormat, supportsReasoningEffort: false, ...extra });
const DEEPSEEK_LEVELS = { low: 'low', high: 'high', max: 'max' };
const DEEPSEEK_CHAT = chat('deepseek', { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true });
const deepseekV4 = (api, efforts = DEEPSEEK_LEVELS) => api === 'openai-responses'
  ? { label: 'DeepSeek V4 / V4.1', api, efforts: { off: 'none', ...efforts }, family: 'deepseek' }
  : { label: 'DeepSeek V4 / V4.1', api: CHAT, efforts: { off: null, ...efforts }, compat: DEEPSEEK_CHAT, family: 'deepseek' };
// A new numeric version is not a dated snapshot of an older version. Keep
// aliases and dated snapshots, but do not match Sonnet 4-7 as Sonnet 4.
// Snapshots arrive as YYYYMMDD, YYYY-MM-DD or a short MMDD suffix such as -0731.
const boundary = '(?:$|-(?:\\d{8}|\\d{4}-\\d{2}-\\d{2}|\\d{4})(?:$|[-:@])|[-:@](?!\\d))';
const version = (id, pattern) => new RegExp('^(?:' + pattern + ')' + boundary).test(id);
const openaiSpecialized = /(?:^|-)(?:pro|chat|image|audio|realtime|search|transcribe|tts|embedding|codex|mini|nano|preview|cyber)(?:-|$)/;

/** Named templates share the same capability rules as automatic configuration. */
export const MODEL_TEMPLATES = [
  ['gpt-6.2-astra', 'GPT-6.2 Astra', 'OpenAI', '低、中、高、极高、最高。工具调用使用 Responses 接口。'],
  ['gpt-6.2-sol', 'GPT-6.2 Sol', 'OpenAI', '低、中、高、极高、最高。工具调用使用 Responses 接口。'],
  ['gpt-6-astra', 'GPT-6 Astra', 'OpenAI', '不支持关闭或极低。工具调用请使用 Responses 接口。'],
  ['gpt-6.1-sol', 'GPT-6.1 Sol', 'OpenAI', '不支持关闭或极低。工具调用请使用 Responses 接口。'],
  ['gpt-6.1-terra', 'GPT-6.1 Terra', 'OpenAI', '支持关闭及五档推理。工具调用请使用 Responses 接口。'],
  ['gpt-6-sol', 'GPT-6 Sol', 'OpenAI', '支持关闭及五档推理。工具调用请使用 Responses 接口。'],
  ['gpt-6-luna', 'GPT-6 Luna', 'OpenAI', '支持关闭及五档推理；需要工具调用时建议使用 Responses。'],
  ['gpt-5.6-sol', 'GPT-5.6 Sol', 'OpenAI', '支持关闭及五档推理。', ['gpt-5.6']],
  ['gpt-5.6-terra', 'GPT-5.6 Terra', 'OpenAI'],
  ['gpt-5.6-luna', 'GPT-5.6 Luna', 'OpenAI', '支持关闭及五档推理。'],
  ['gpt-5.5-pro', 'GPT-5.5 Pro', 'OpenAI', '官方 Responses 接口支持中、高、极高。'],
  ['gpt-5.5', 'GPT-5.5', 'OpenAI'],
  ['gpt-5.4-pro', 'GPT-5.4 Pro', 'OpenAI', '官方 Responses 接口支持中、高、极高。'],
  ['gpt-5.4', 'GPT-5.4', 'OpenAI'],
  ['gpt-5.4-mini', 'GPT-5.4 Mini', 'OpenAI', '支持关闭、低、中、高、极高。'],
  ['grok-4.7', 'Grok 4.7', 'xAI', '低、中、高、极高；不支持关闭或最高。', ['grok-4.6']],
  ['grok-4.5', 'Grok 4.5', 'xAI', '仅低、中、高三档。'],
  ['grok-4.3', 'Grok 4.3', 'xAI', '支持关闭及低、中、高。'],
  ['claude-opus-5', 'Claude Opus 5 / Sonnet 5', 'Claude', '五档自适应思考。Anthropic Messages 接口可关闭思考。', ['claude-sonnet-5']],
  ['claude-opus-5-5', 'Claude Opus 5.5', 'Claude', '始终自适应思考，不提供关闭。'],
  ['claude-sonnet-5-5', 'Claude Sonnet 5.5', 'Claude', '支持五档自适应思考。'],
  ['claude-haiku-5-5', 'Claude Haiku 5.5', 'Claude', '支持五档自适应思考。Anthropic Messages 接口也可关闭思考。'],
  ['claude-fable-5-1', 'Claude Fable 5 / 5.1', 'Claude', '五档自适应思考，不提供关闭。', ['claude-fable-5']],
  ['claude-fable-5-2', 'Claude Fable / Mythos 5.2', 'Claude', '五档自适应思考，不提供关闭。', ['claude-mythos-5-2']],
  ['claude-opus-4-8', 'Claude Opus 4.7 / 4.8', 'Claude', '五档自适应思考。Anthropic Messages 接口可关闭思考。', ['claude-opus-4-7']],
  ['claude-opus-4-6', 'Claude Opus 4.6', 'Claude', '支持关闭及低、中、高、最高；不支持极高。'],
  ['claude-sonnet-4-6', 'Claude Sonnet 4.6', 'Claude', '支持关闭及低、中、高、最高；不支持极高。'],
  ['deepseek-flash', 'DeepSeek V4.1 Flash（1017）', 'DeepSeek', '官方通过 deepseek-flash 调用 1017 版本，支持关闭、低、高、最高。', ['deepseek-v4.1-flash']],
  ['deepseek-v4-pro', 'DeepSeek V4 Pro', 'DeepSeek', '正式版支持关闭、低、高、最高。'],
  ['deepseek-v4-pro-0813', 'DeepSeek V4 Pro（0813）', 'DeepSeek', '适用于提供 0813 快照的接入服务。', ['deepseek-v4-pro-20260813']],
  ['deepseek-v4-flash', 'DeepSeek V4 Flash', 'DeepSeek', '支持关闭及低、高、最高。官方旧别名已转至 V4.1 Flash。'],
  ['deepseek-v4-flash-0731', 'DeepSeek V4 Flash（0731）', 'DeepSeek', '适用于提供 0731 快照的接入服务。', ['deepseek-v4-flash-20260731']],
  ['kimi-k3.1-pro', 'Kimi K3.1 Pro / Highspeed', 'Kimi', '官方接口始终思考，仅支持低、高、最高；百炼支持范围单独处理。', ['kimi-k3.1-pro-highspeed', 'k3.1-pro', 'k3.1-pro-highspeed']],
  ['kimi-k3', 'Kimi K3', 'Kimi', '支持低、高、最高。', ['kimi-k3-256k', 'k3', 'k3-256k']],
  ['kimi-for-coding', 'Kimi K2.8 Preview（Kimi Code）', 'Kimi', '对应 Kimi Code 的 kimi-for-coding，支持低、高、最高。'],
  ['kimi-for-coding-highspeed', 'Kimi K2.7 Code Highspeed', 'Kimi', '固定思考，无可调档位。关闭会切到其他模型。'],
  ['kimi-k2.6', 'Kimi K2.6', 'Kimi', '仅提供思考开关。'],
  ['kimi-k2.5', 'Kimi K2.5', 'Kimi', '仅提供思考开关。'],
  ['glm-5.4', 'GLM 5.4', 'GLM', '始终思考，仅支持低、高、最高。'],
  ['glm-5.3', 'GLM 5.3', 'GLM', '始终思考，仅支持低、高、最高。'],
  ['glm-5.3-flash', 'GLM 5.3 Flash / FlashX', 'GLM', '始终思考，仅支持低、高、最高。', ['glm-5.3-flashx']],
  ['glm-5.2', 'GLM 5.2', 'GLM', '支持关闭、高、最高。'],
  ['glm-5.1', 'GLM 5 / 5.1', 'GLM', '仅提供思考开关。', ['glm-5']],
  ['qwen4-max', 'Qwen4-Max', 'Qwen', '支持关闭、低、高、极高。', ['qwen4-max-preview']],
  ['qwen3.8-max', 'Qwen 3.8 Max', 'Qwen', '百炼：关闭、低、中、极高。本地服务保留原生思考，不发送关闭开关。'],
  ['qwen3.8-flash', 'Qwen 3.8 Flash', 'Qwen', '百炼：关闭、低、中、极高。本地服务保留原生思考。'],
  ['qwen3.7-plus', 'Qwen 3.7 Plus / Max / Flash', 'Qwen', '仅提供思考开关；本地服务使用聊天模板开关。', ['qwen3.7-max', 'qwen3.7-flash']],
  ['qwen3.5-27b', 'Qwen 3.5 混合思考', 'Qwen', '仅提供思考开关；不适用于 instruct、embedding 等专用变体。', ['qwen3.5-plus', 'qwen3.5-flash']],
  ['gemini-4-hydrogen', 'Gemini 4 Hydrogen', 'Gemini', 'OpenAI 兼容 Chat：低、中、高、极高。'],
  ['gemini-4-neon', 'Gemini 4 Neon', 'Gemini', 'OpenAI 兼容 Chat：低、中、高、极高。'],
  ['gemini-4-carbon', 'Gemini 4 Carbon', 'Gemini', 'OpenAI 兼容 Chat：低、中、高。'],
  ['gemini-4-argon', 'Gemini 4 Argon', 'Gemini', 'OpenAI 兼容 Chat：低、中、高。'],
  ['gemini-3.8-flash', 'Gemini 3.8 Flash', 'Gemini', 'OpenAI 兼容 Chat：低、中、高。官方 Gemini 3.7 Flash 已转至此版本。', ['gemini-3.7-flash']],
  ['gemini-3.6-flash', 'Gemini 3.6 Flash', 'Gemini', 'OpenAI 兼容 Chat：极低、低、中、高。官方 Gemini 3.5 Flash 已转至此版本。', ['gemini-3.5-flash']],
  ['gemini-3.5-flash-lite', 'Gemini 3.5 Flash-Lite', 'Gemini', 'OpenAI 兼容 Chat：极低、低、中、高。'],
  ['gemini-3.1-pro-preview', 'Gemini 3.1 Pro', 'Gemini', '仅适用于 OpenAI 兼容 Chat 接口；低、中、高三档。'],
  ['gemini-3.1-flash-lite', 'Gemini 3.1 Flash-Lite', 'Gemini', 'OpenAI 兼容 Chat：极低、低、中、高。', ['gemini-3.1-flash-lite-preview']],
  ['MiniMax-M4', 'MiniMax M4', 'MiniMax', '始终思考，支持低、中、高、极高、最高。'],
  ['MiniMax-M3.1-Flash', 'MiniMax M3.1 Flash', 'MiniMax', '始终思考，支持五档强度；不适用于 M3 或 M2.x。'],
  ['Ling-3.2-flash', '蚂蚁 Ling 3.2 Flash', 'Ling', '使用 thinking.type 启用或关闭思考。'],
  ['Ring-2.6-1T', '蚂蚁 Ring 2.6 1T', 'Ling', 'OpenAI 兼容 Chat：高、极高两档，使用 reasoning.effort 字段。'],
  ['step-5', '阶跃星辰 Step 5', 'StepFun', 'Chat Completions 和 Responses 支持低、中、高、极高、最高。'],
  ['step-5-preview', '阶跃星辰 Step 5 Preview', 'StepFun', 'Chat Completions 支持低、中、高。'],
  ['step-3.7-flash', '阶跃星辰 Step 3.7 Flash', 'StepFun', 'Chat Completions 支持低、中、高。'],
  ['hy4', '腾讯混元 Hy4 / Hy4 Flash', '混元', '适用于腾讯云 TokenHub 的 Chat Completions。仅提供高和关闭两档。', ['hy4-flash']],
  ['doubao-seed-2-1-pro-260915', '豆包 Seed 2.1 Pro / Lite', '豆包', '火山方舟 Chat Completions 和 Responses 支持关闭、低、中、高。', ['doubao-seed-2-1-lite-260915']],
  ['mistral-large-4', 'Mistral Large 4', 'Mistral', 'Chat Completions 支持低、中、高。', ['mistral-large-4-0']]
].map(([modelId, label, brand, description = '按所选模型的已知档位配置。', aliases = []]) => ({ id: 'model:' + modelId.toLowerCase(), modelId, label, brand, description, aliases }));

export function matchesModelTemplate(template, entry) {
  const id = modelIdentity(entry);
  return [template.modelId, ...template.aliases].some(candidate => {
    const name = candidate.toLowerCase();
    if (!id.startsWith(name)) return false;
    return /^(?:-(?:\d{8}|\d{4}-\d{2}-\d{2}|\d{4}))?(?::(?:free|nitro|floor))?$/.test(id.slice(name.length));
  });
}

export function modelIdentity(entry) {
  const id = typeof entry === 'string' ? entry : entry?.id;
  return typeof id === 'string' ? id.split('/').at(-1).toLowerCase() : '';
}

/** Inspect hostnames only. A relay's URL can select a wire protocol, never a model's capabilities. */
export function endpointKind(profile) {
  let host;
  try { host = new URL(profile.baseURL).hostname.toLowerCase(); } catch { return ''; }
  const domain = name => host === name || host.endsWith('.' + name);
  if (domain('openrouter.ai')) return 'openrouter';
  if (domain('together.ai') || domain('together.xyz')) return 'together';
  if (domain('dashscope.aliyuncs.com') || domain('maas.aliyuncs.com') || domain('qwencloudapi.com')) return 'qwen';
  if (domain('bigmodel.cn') || domain('z.ai')) return 'zai';
  if (domain('moonshot.ai') || domain('moonshot.cn') || domain('kimi.ai') || domain('deepseek.com')) return 'deepseek';
  if (host === 'localhost' || host === '[::1]' || /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(?:1[6-9]|2\d|3[01])\./.test(host)) return 'local';
  return '';
}

/** Rules declare verified versions first, then conservative family fallbacks without speculative max/off. */
export function modelRule(profile, entry) {
  const id = modelIdentity(entry);
  const endpoint = endpointKind(profile);
  let rule;
  if (!openaiSpecialized.test(id) && version(id, 'gpt-6\\.2-(?:astra|sol)')) rule = { label: 'GPT-6.2 Astra / Sol', api: 'openai-responses', efforts: FIVE, family: 'openai' };
  else if (!openaiSpecialized.test(id) && version(id, 'gpt-6-astra|gpt-6\\.1-sol')) rule = { label: 'GPT-6 Astra / GPT-6.1 Sol', api: 'openai-responses', efforts: FIVE, family: 'openai' };
  else if (!openaiSpecialized.test(id) && version(id, 'gpt-6-sol|gpt-6-luna|gpt-6\\.1-terra')) rule = { label: 'GPT-6 Sol / Luna / GPT-6.1 Terra', api: 'openai-responses', efforts: { off: 'none', ...FIVE }, family: 'openai' };
  // These exceptions are declared by the installed OpenAI catalog. Chat/pro
  // variants cannot inherit the capability of their similarly named base model.
  else if (version(id, 'gpt-5(?:\\.3)?-chat-latest')) rule = { label: 'OpenAI 非推理聊天模型', api: 'openai-responses', efforts: false, family: 'openai' };
  else if (version(id, 'gpt-5\\.2-chat-latest')) rule = { label: 'GPT-5.2 Chat', api: 'openai-responses', efforts: { medium: 'medium', xhigh: 'xhigh' }, family: 'openai' };
  else if (version(id, 'gpt-5-pro')) rule = { label: 'GPT-5 Pro', api: 'openai-responses', efforts: { high: 'high' }, family: 'openai' };
  else if (version(id, 'gpt-5\\.[245]-pro')) rule = { label: 'GPT-5 Pro 三档', api: 'openai-responses', efforts: { medium: 'medium', high: 'high', xhigh: 'xhigh' }, family: 'openai' };
  else if (version(id, 'gpt-5\\.3-codex-spark')) rule = { label: 'GPT-5.3 Codex Spark', api: 'openai-responses', efforts: FOUR, family: 'openai' };
  else if (version(id, 'gpt-5\\.3-codex|gpt-5\\.4-(?:mini|nano)')) rule = { label: 'OpenAI 已知推理模型', api: 'openai-responses', efforts: { off: 'none', ...FOUR }, family: 'openai' };
  else if (version(id, 'gpt-5-(?:mini|nano)')) rule = { label: 'GPT-5 Mini / Nano', api: 'openai-responses', efforts: { minimal: 'minimal', ...THREE }, family: 'openai' };
  else if (!openaiSpecialized.test(id) && version(id, 'gpt-5\\.6(?:-(?:sol|luna|terra))?')) rule = { label: 'GPT-5.6 推理模型', api: 'openai-responses', efforts: { off: 'none', ...FIVE }, family: 'openai' };
  else if (version(id, 'o1-pro|o3-(?:mini|pro)|o4-mini')) rule = { label: 'OpenAI o 系列推理模型', api: 'openai-responses', efforts: THREE, family: 'openai' };
  else if (version(id, 'gpt-daybreak-(?:blue|red)')) rule = { label: 'GPT Daybreak', api: 'openai-responses', efforts: { off: 'none', ...FIVE }, family: 'openai' };
  else if (version(id, 'gpt-oss-(?:120b|20b)')) rule = { label: 'GPT-OSS 开源推理', api: CHAT, efforts: THREE, compat: chat('openai', { supportsReasoningEffort: true }), family: 'gpt-oss' };
  else if (version(id, 'grok-4\\.[67]')) rule = { label: 'Grok 4.6 / 4.7', api: 'openai-responses', efforts: FOUR, family: 'openai' };
  else if (version(id, 'grok-4\\.5')) rule = { label: 'Grok 4.5', api: 'openai-responses', efforts: THREE, family: 'openai' };
  else if (version(id, 'grok-4\\.3')) rule = { label: 'Grok 4.3', api: 'openai-responses', efforts: { off: 'none', ...THREE }, family: 'openai' };
  else if (!openaiSpecialized.test(id) && version(id, 'gpt-5')) rule = { label: 'GPT-5', api: 'openai-responses', efforts: { minimal: 'minimal', ...THREE }, family: 'openai' };
  else if (!openaiSpecialized.test(id) && version(id, 'gpt-5\\.1')) rule = { label: 'GPT-5.1', api: 'openai-responses', efforts: { off: 'none', ...THREE }, family: 'openai' };
  else if (!openaiSpecialized.test(id) && version(id, 'gpt-5\\.[245]')) rule = { label: 'OpenAI 已知推理模型', api: 'openai-responses', efforts: { off: 'none', ...FOUR }, family: 'openai' };
  else if (!openaiSpecialized.test(id) && /^(?:gpt-(?:[5-9](?:\.|-)|[1-9]\d)|o[1-9](?:-|$))/.test(id)) rule = { label: 'OpenAI 推理模型系列', api: 'openai-responses', efforts: THREE, family: 'openai', inferred: true };
  else if (version(id, 'claude-(?:opus|sonnet)-5(?:-5)?|claude-opus-4-[78]|claude-haiku-5-5|claude-(?:fable|mythos)-5(?:-[12])?')) rule = { label: 'Claude 自适应五档', api: ANTHROPIC, efforts: FIVE, compat: { forceAdaptiveThinking: true }, family: 'anthropic' };
  else if (version(id, 'claude-(?:opus|sonnet)-4-6')) rule = { label: 'Claude 4.6 自适应', api: ANTHROPIC, efforts: { off: null, ...THREE, max: 'max' }, compat: { forceAdaptiveThinking: true }, family: 'anthropic' };
  else if (version(id, 'claude-(?:opus|sonnet|haiku)-4-5|claude-(?:opus|sonnet)-4(?:-[01])?|claude-3-7-sonnet')) rule = { label: 'Claude 扩展思考预算', api: ANTHROPIC, efforts: { off: null, minimal: 'minimal', ...THREE }, compat: { forceAdaptiveThinking: false }, family: 'anthropic' };
  else if (version(id, 'deepseek-v4-flash-(?:0731|20260731)|deepseek-v4-pro-(?:0813|20260813)')) rule = deepseekV4(profile.api);
  else if (version(id, 'deepseek-v4-(?:flash|pro)-\\d{4}')) rule = { label: 'DeepSeek V4 日期快照', api: CHAT, efforts: { off: null, high: 'high', max: 'max' }, compat: DEEPSEEK_CHAT, family: 'deepseek' };
  else if (version(id, 'deepseek-v4-pro') && (endpoint === 'qwen' || id.startsWith('deepseek-v4-pro-'))) rule = deepseekV4(profile.api, { high: 'high', max: 'max' });
  else if (version(id, 'deepseek-v4\\.1-flash|deepseek-v4-flash|deepseek-v4-pro|deepseek-flash')) rule = deepseekV4(profile.api);
  else if (version(id, 'kimi-k3(?:-256k)?|k3(?:-256k)?|(?:kimi-)?k3\\.1-pro|kimi-for-coding(?!-highspeed)')) {
    const label = id.startsWith('kimi-for-coding') ? 'Kimi K2.8 Preview' : /k3\.1-pro/.test(id) ? 'Kimi K3.1 Pro' : 'Kimi K3';
    const efforts = { low: 'low', high: 'high', max: 'max' };
    rule = profile.api === 'openai-responses'
      ? { label, api: 'openai-responses', efforts, family: 'kimi' }
      : { label, api: CHAT, efforts, compat: chat('openai', { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: 'kimi' };
  }
  else if (version(id, 'kimi-for-coding-highspeed')) rule = { label: 'Kimi K2.7 Code Highspeed', api: CHAT, efforts: { high: 'high' }, compat: chat('deepseek', { requiresReasoningContentOnAssistantMessages: true }), family: 'kimi' };
  else if (version(id, 'minimax-m4|minimax-m3\\.1-flash')) rule = { label: id.startsWith('minimax-m4') ? 'MiniMax M4' : 'MiniMax M3.1 Flash', api: CHAT, efforts: FIVE, compat: chat('openai', { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: 'minimax' };
  else if (id.startsWith('gemini-') && !/(?:^|-)(?:audio|embedding|image|live|transcribe|tts)(?:-|$)/.test(id)) {
    const geminiEfforts = version(id, 'gemini-4-(?:hydrogen|neon)') ? FOUR
      : version(id, 'gemini-4-(?:carbon|argon)|gemini-3\\.8-flash|gemini-3\\.7-flash|gemini-3\\.1-pro-preview') ? THREE
      : version(id, 'gemini-3\\.6-flash|gemini-3\\.5-flash(?:-lite)?|gemini-3\\.1-flash-lite|gemini-3-flash-preview') ? { minimal: 'minimal', ...THREE }
      : undefined;
    if (geminiEfforts) rule = { label: 'Gemini OpenAI 兼容接口', api: CHAT, efforts: geminiEfforts,
      compat: chat('openai', { supportsReasoningEffort: true }), family: 'google' };
  }
  else if (version(id, 'deepseek-v3\\.[12]|kimi-k2\\.[567]')) rule = { label: 'DeepSeek / Kimi 思考开关', api: CHAT, efforts: TOGGLE, compat: chat('deepseek', { requiresReasoningContentOnAssistantMessages: true }), family: 'deepseek' };
  else if (version(id, 'ring-2\\.6-1t')) rule = { label: '蚂蚁 Ring 2.6 1T', api: CHAT, efforts: { high: 'high', xhigh: 'xhigh' }, compat: chat('openrouter'), family: 'ant' };
  else if (version(id, 'ling-3\\.2-flash')) rule = { label: '蚂蚁 Ling 3.2 Flash', api: CHAT, efforts: TOGGLE, compat: chat('deepseek'), family: 'ant' };
  else if (version(id, 'glm-5\\.[34]')) rule = { label: 'GLM 5.3 / 5.4 固定思考', api: CHAT, efforts: { low: 'low', high: 'high', max: 'max' }, compat: chat('zai', { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: 'zai' };
  else if (version(id, 'glm-5\\.2')) rule = { label: 'GLM 5.2 思考强度', api: CHAT, efforts: { off: 'none', high: 'high', max: 'max' }, compat: chat('zai', { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: 'zai' };
  else if (version(id, 'glm-5(?:\\.1)?|glm-4\\.[567]')) rule = { label: 'GLM 思考开关', api: CHAT, efforts: TOGGLE, compat: chat('zai', { requiresReasoningContentOnAssistantMessages: true }), family: 'zai' };
  else if (version(id, 'step-5-preview|step-3\\.7-flash')) rule = { label: id.startsWith('step-5') ? 'Step 5 Preview' : 'Step 3.7 Flash', api: CHAT, efforts: THREE, compat: chat('openai', { supportsReasoningEffort: true }), family: 'stepfun' };
  else if (version(id, 'step-5')) rule = profile.api === 'openai-responses'
    ? { label: 'Step 5', api: 'openai-responses', efforts: FIVE, family: 'stepfun' }
    : { label: 'Step 5', api: CHAT, efforts: FIVE, compat: chat('openai', { supportsReasoningEffort: true }), family: 'stepfun' };
  else if (endpoint !== 'local' && version(id, 'hy4-flash|hy4(?!-preview)')) rule = { label: '混元 Hy4', api: CHAT, efforts: { off: 'no_think', high: 'high' }, compat: chat('openai', { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: 'hunyuan' };
  else if (version(id, 'doubao-seed-2-1-(?:pro|lite)-260915')) {
    const efforts = { off: 'none', ...THREE };
    rule = profile.api === 'openai-responses'
      ? { label: '豆包 Seed 2.1', api: 'openai-responses', efforts, family: 'doubao' }
      : { label: '豆包 Seed 2.1', api: CHAT, efforts, compat: chat('openai', { supportsReasoningEffort: true }), family: 'doubao' };
  }
  else if (version(id, 'mistral-large-4(?:-0)?')) rule = { label: 'Mistral Large 4', api: CHAT, efforts: THREE, compat: chat('openai', { supportsReasoningEffort: true }), family: 'mistral' };
  else if (version(id, 'qwen4-max(?:-preview)?')) {
    const efforts = { low: 'low', high: 'high', xhigh: 'xhigh' };
    rule = profile.api === 'openai-responses'
      ? { label: 'Qwen4-Max', api: 'openai-responses', efforts: { off: 'none', ...efforts }, family: 'qwen' }
      : { label: 'Qwen4-Max', api: CHAT, efforts: { off: null, ...efforts }, compat: chat('qwen', { supportsReasoningEffort: true }), family: 'qwen' };
  }
  else if (/^qwen(?:3(?:\.[5-8])?|4)(?:[-.:]|$)/.test(id) && !/(?:caption|embedding|rerank|guard|instruct|thinking)/.test(id)) {
    // Local services use the model's chat template; hosted DashScope uses enable_thinking.
    if (/^qwen3\.8(?:[-.:]|$)/.test(id)) {
      // This adapter cannot send both top-level effort and template switches. Let local
      // 3.8 keep its native thinking default, and expose only its three supported efforts.
      rule = { label: endpoint === 'local' ? 'Qwen 3.8 本地三档' : 'Qwen 3.8 思考强度', api: CHAT,
        efforts: { ...(endpoint === 'local' ? {} : { off: null }), low: 'low', medium: 'medium', xhigh: 'xhigh' },
        compat: chat(endpoint === 'local' ? 'openai' : 'qwen', { supportsReasoningEffort: true, supportsThinkingTokenBudget: false }), family: 'qwen' };
    } else rule = { label: endpoint === 'local' ? 'Qwen 本地聊天模板' : 'Qwen 思考开关', api: CHAT, efforts: TOGGLE,
      compat: endpoint === 'local' ? chat('chat-template', { chatTemplateKwargs: { enable_thinking: { $var: 'thinking.enabled' } } }) : chat('qwen'), family: 'qwen', inferred: endpoint !== 'qwen' && endpoint !== 'local' };
  }
  if (!rule) return undefined;
  const serviceChat = ['openrouter', 'together', 'qwen'].includes(endpoint);
  const api = profile.api ?? (serviceChat ? CHAT : rule.api);
  if (rule.family === 'openai') {
    if (api === CHAT) {
      if (version(id, 'gpt-5\\.[245]-pro') && endpoint !== 'openrouter') return undefined;
      rule = { ...rule, compat: chat('openai', { supportsReasoningEffort: true }) };
    }
    else if (!RESPONSES.includes(api)) return undefined;
  } else if (api !== rule.api && !(api === CHAT && serviceChat)) return undefined;
  if (api === ANTHROPIC && version(id, 'claude-haiku-5-5|claude-opus-5(?!-5)|claude-sonnet-5(?!-5)|claude-opus-4-[78]')) rule = { ...rule, efforts: { off: null, ...FIVE } };
  // The transport belongs to the connected service, even when the underlying model is DeepSeek or Claude.
  if (api === CHAT && endpoint === 'openrouter') rule = { ...rule, compat: chat('openrouter'), efforts: rule.efforts === false ? false : Object.fromEntries(Object.entries(rule.efforts).map(([key, value]) => [key, key === 'off' ? 'none' : value])) };
  else if (api === CHAT && endpoint === 'together') rule = { ...rule, efforts: rule.efforts === false ? false : Object.hasOwn(rule.efforts, 'off') ? TOGGLE : { high: 'high' }, compat: chat('together') };
  else if (api === CHAT && endpoint === 'qwen' && !['openai', 'qwen'].includes(rule.family)) {
    // Model Studio has its own model-specific effort ranges and uses enable_thinking.
    // Preserve fixed-thinking restrictions instead of reducing every model to a toggle.
    if (rule.family === 'kimi' && !version(id, 'kimi-for-coding(?:-highspeed)?')) rule = { ...rule, efforts: { off: null, ...THREE, max: 'max' }, compat: chat('qwen', { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }) };
    else if (['deepseek', 'zai'].includes(rule.family)) rule = { ...rule,
      efforts: Object.fromEntries(Object.entries(rule.efforts).map(([key, value]) => [key, key === 'off' ? null : value])),
      compat: chat('qwen', { supportsReasoningEffort: rule.compat?.supportsReasoningEffort ?? false, requiresReasoningContentOnAssistantMessages: true }) };
    else return undefined;
  }
  return { ...rule, api };
}
