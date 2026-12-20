/** Pure configuration policy. No credentials, filesystem writes or network calls. */
import { modelRule, modelIdentity, endpointKind, MODEL_TEMPLATES, matchesModelTemplate } from './model-rules.js';
export const LEVELS = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
export const LABELS = { off: '关闭', minimal: '极低', low: '低', medium: '中', high: '高', xhigh: '极高', max: '最高' };
const THREE = { low: 'low', medium: 'medium', high: 'high' };
const FOUR = { ...THREE, xhigh: 'xhigh' };
const FIVE = { ...FOUR, max: 'max' };
const TOGGLE = { off: null, high: 'high' };
const BUDGET = { off: null, minimal: 'minimal', ...THREE };
const RESPONSES_APIS = ['openai-responses', 'azure-openai-responses', 'openai-codex-responses'];
const completions = (format, extra = {}) => ({
  thinkingFormat: format,
  supportsReasoningEffort: false,
  supportsThinkingTokenBudget: false,
  requiresReasoningContentOnAssistantMessages: false,
  chatTemplateKwargs: {},
  chatTemplateArgs: {},
  ...extra
});
export const PRESETS = {
  openai: { label: 'OpenAI Chat 三档', description: '适用于支持 low、medium、high 的 Chat Completions 接口。', efforts: THREE, compat: completions('openai', { supportsReasoningEffort: true }), api: 'openai-completions' },
  'openai-xhigh': { label: 'OpenAI Chat 四档（含 xhigh）', description: '接口需额外支持 xhigh。', efforts: FOUR, compat: completions('openai', { supportsReasoningEffort: true }), api: 'openai-completions' },
  'openai-max': { label: 'OpenAI Chat 五档（含 max）', description: '适用于明确支持 low 至 max 的模型或中转接口。', efforts: FIVE, compat: completions('openai', { supportsReasoningEffort: true }), api: 'openai-completions' },
  'openai-none': { label: 'OpenAI Chat 可关闭 / 极低 / 四档', description: '接口需支持 none、minimal 及 xhigh。', efforts: { off: 'none', minimal: 'minimal', ...FOUR }, compat: completions('openai', { supportsReasoningEffort: true }), api: 'openai-completions' },
  'responses-basic': { label: 'Responses 三档', description: '适用于支持 low、medium、high 的 Responses 接口。', efforts: THREE, api: 'openai-responses', apis: RESPONSES_APIS },
  responses: { label: 'Responses 四档（含 xhigh）', description: '接口需额外支持 xhigh。', efforts: FOUR, api: 'openai-responses', apis: RESPONSES_APIS },
  'responses-max': { label: 'Responses 五档（含 max）', description: '适用于明确支持 low 至 max 的模型或中转接口。', efforts: FIVE, api: 'openai-responses', apis: RESPONSES_APIS },
  'responses-none': { label: 'Responses 可关闭 / 极低 / 四档', description: '接口需支持 none、minimal 及 xhigh。', efforts: { off: 'none', minimal: 'minimal', ...FOUR }, api: 'openai-responses', apis: RESPONSES_APIS },
  deepseek: { label: 'DeepSeek 思考开关 / 高、最高', description: '适用于支持 high、max 和思考开关的 DeepSeek 兼容接口。', efforts: { off: null, high: 'high', max: 'max' }, compat: completions('deepseek', { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), api: 'openai-completions' },
  'deepseek-flash': { label: 'DeepSeek 思考开关 / 低、高、最高', description: '适用于支持 low、high、max 和思考开关的 DeepSeek 兼容接口。', efforts: { off: null, low: 'low', high: 'high', max: 'max' }, compat: completions('deepseek', { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), api: 'openai-completions' },
  'deepseek-toggle': { label: 'DeepSeek / Kimi 思考开关', description: '只发送思考开关，不发送 reasoning_effort。', efforts: TOGGLE, compat: completions('deepseek', { requiresReasoningContentOnAssistantMessages: true }), api: 'openai-completions' },
  'anthropic-adaptive': { label: 'Claude 自适应四档（含 max）', description: '适用于支持 adaptive thinking 的 Claude 模型或兼容接口。', efforts: { off: null, ...THREE, max: 'max' }, compat: { forceAdaptiveThinking: true }, api: 'anthropic-messages' },
  'anthropic-xhigh': { label: 'Claude 自适应五档（含 xhigh / max）', description: '模型或中转接口需明确支持 xhigh。', efforts: { off: null, ...FIVE }, compat: { forceAdaptiveThinking: true }, api: 'anthropic-messages' },
  'anthropic-budget': { label: 'Claude 传统思考预算', description: '适用于使用 budget_tokens 的传统扩展思考接口。', efforts: BUDGET, compat: { forceAdaptiveThinking: false }, api: 'anthropic-messages' },
  'zai-toggle': { label: 'GLM / 智谱 思考开关', description: '发送 thinking 开关并保留推理内容，不发送强度。', efforts: TOGGLE, compat: completions('zai', { requiresReasoningContentOnAssistantMessages: true }), api: 'openai-completions' },
  'qwen-toggle': { label: 'Qwen / 百炼 思考开关', description: '适用于使用 enable_thinking 的接口。', efforts: TOGGLE, compat: completions('qwen'), api: 'openai-completions' },
  'qwen-budget': { label: 'Qwen / 百炼 思考预算', description: '适用于同时支持 enable_thinking 和 thinking_budget 的接口。', efforts: BUDGET, compat: completions('qwen', { supportsThinkingTokenBudget: true, thinkingTokenBudgetField: 'thinking_budget' }), api: 'openai-completions' },
  'qwen-chat-template': { label: 'Qwen 本地服务（保留思考）', description: '适用于支持 chat_template_kwargs 与 preserve_thinking 的本地服务。', efforts: TOGGLE, compat: completions('qwen-chat-template'), api: 'openai-completions' },
  'string-thinking': { label: '通用字符串思考（thinking）', description: '通过顶层 thinking 字符串发送档位，适用于自带该参数的推理服务。', efforts: { off: 'none', ...THREE }, compat: completions('string-thinking'), api: 'openai-completions' },
  'ant-ling': { label: '蚂蚁 Ring / Ling 两档', description: '通过顶层 reasoning.effort 发送强度；仅高、极高两档。', efforts: { high: 'high', xhigh: 'xhigh' }, compat: completions('openrouter'), api: 'openai-completions' },
  'chat-template': { label: 'vLLM / SGLang 思考开关', description: '通过 chat_template_kwargs.enable_thinking 切换。', efforts: TOGGLE, compat: completions('chat-template', { chatTemplateKwargs: { enable_thinking: { $var: 'thinking.enabled' } } }), api: 'openai-completions' },
  'chat-template-budget': { label: 'vLLM / SGLang 思考预算', description: '服务端模板需支持 thinking_budget 参数。', efforts: BUDGET, compat: completions('chat-template', { chatTemplateKwargs: { enable_thinking: { $var: 'thinking.enabled' }, thinking_budget: { $var: 'thinking.budget', omitWhenOff: true } } }), api: 'openai-completions' },
  openrouter: { label: 'OpenRouter 四档 / 关闭', description: '通过嵌套 reasoning.effort 发送强度；具体档位以所选模型为准。', efforts: { off: 'none', ...FOUR }, compat: completions('openrouter'), api: 'openai-completions' },
  'together-toggle': { label: 'Together 思考开关', description: '适用于使用 reasoning.enabled 的接口。', efforts: TOGGLE, compat: completions('together'), api: 'openai-completions' },
  baseten: { label: 'Baseten 思考开关 / 三档', description: '接口需支持 chat_template_args.enable_thinking 与 reasoning_effort。', efforts: { off: null, ...THREE }, compat: completions('baseten', { supportsReasoningEffort: true, chatTemplateArgs: { enable_thinking: { $var: 'thinking.enabled' } } }), api: 'openai-completions' },
  disabled: { label: '不支持推理', description: '关闭本模型的推理能力声明。', efforts: false }
};
export const REASONING_COMPAT_KEYS = ['thinkingFormat', 'supportsReasoningEffort', 'requiresReasoningContentOnAssistantMessages', 'thinkingTokenBudgetField', 'supportsThinkingTokenBudget', 'forceAdaptiveThinking', 'chatTemplateKwargs', 'chatTemplateArgs'];

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const asModel = entry => typeof entry === 'string' ? { id: entry } : entry;
const sameValue = (a, b) => {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((value, index) => sameValue(value, b[index]));
  if (!isObject(a) || !isObject(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => Object.hasOwn(b, key) && sameValue(a[key], b[key]));
};

export function compatiblePresets(api) {
  return Object.entries(PRESETS).filter(([, preset]) => !api || !preset.api || (preset.apis ?? [preset.api]).includes(api));
}

/** Resolve named model templates against the connected service's actual wire protocol. */
export function modelPresets(profile, entry) {
  const actual = modelRule(profile, entry);
  const identity = modelIdentity(entry).split(':')[0];
  const transport = endpointKind(profile);
  const entries = MODEL_TEMPLATES.flatMap(template => {
    const rule = modelRule(profile, template.modelId);
    if (!rule) return [];
    const compat = rule.api === 'openai-completions' ? completions(rule.compat?.thinkingFormat ?? 'openai', rule.compat) : rule.compat;
    const note = transport === 'together' ? '当前 Together 接口仅配置思考开关，不提供分档。'
      : transport === 'openrouter' ? '使用 OpenRouter 的 reasoning.effort 参数。'
      : transport === 'qwen' ? '使用百炼的模型档位与 enable_thinking 参数。' : '';
    return [[template.id, { ...template, ...rule, compat, label: template.label,
      description: template.description + (note ? ' ' + note : ''),
      recommended: Boolean(actual && matchesModelTemplate(template, entry) && sameValue(actual.efforts, rule.efforts) && sameValue(actual.compat, rule.compat)) }]];
  });
  // A dated model can match its family and a dedicated snapshot. Prefer the
  // exact canonical ID or alias so the picker highlights only one template.
  const recommended = entries.find(([, preset]) => preset.recommended
      && [preset.modelId, ...preset.aliases].some(id => id.toLowerCase() === identity))
    ?? entries.find(([, preset]) => preset.recommended);
  if (!recommended) return entries;
  for (const entry of entries) entry[1].recommended = entry === recommended;
  return [recommended, ...entries.filter(entry => entry !== recommended)];
}

function matchesPreset(profile, model, preset) {
  if (!sameValue(model.reasoningEfforts, preset.efforts)) return false;
  if (preset.efforts === false) return true;
  const compat = { ...profile.compat, ...model.compat };
  // Empty optional dictionaries are materialized by the native schema.
  return REASONING_COMPAT_KEYS.every(key => {
    const expected = preset.compat?.[key];
    const actual = compat[key];
    return expected === undefined ? actual === undefined || (isObject(actual) && !Object.keys(actual).length) : sameValue(actual, expected);
  });
}

/** A model name is shown as active only when both its identity and full policy match. */
export function identifyModelPreset(profile, entry) {
  const model = asModel(entry);
  if (!isObject(model)) return '';
  return modelPresets(profile, model).find(([, preset]) => preset.recommended && matchesPreset(profile, model, preset))?.[0] ?? '';
}

export function identifyPreset(profile, entry) {
  const model = asModel(entry);
  if (!isObject(model)) return '';
  return compatiblePresets(profile.api).find(([, preset]) => matchesPreset(profile, model, preset))?.[0] ?? '';
}

/** Construct one atomic, revision-checked native settings mutation. Paths are strings on the wire. */
export function presetOps(route, profile, index, presetId, preferred = 'medium') {
  const preset = modelPresets(profile, profile.models?.[index]).find(([id]) => id === presetId)?.[1]
    ?? compatiblePresets(profile.api).find(([id]) => id === presetId)?.[1];
  if (!preset) throw new Error('此模板与供应商接口协议不兼容。');
  return capabilityOps(route, profile, index, preset, preferred);
}

/** Explicitly asking to match a model again replaces only that model's old reasoning declaration. */
export function automaticPresetOps(route, profile, index, preferred = 'medium', catalog = []) {
  const target = asModel(profile.models?.[index]);
  const automatic = automaticModel(catalog, route, profile, { id: target?.id });
  if (!automatic) throw new Error('未找到该模型与接口协议的匹配规则，请手动选择能力模板。');
  return capabilityOps(route, profile, index, automatic, preferred);
}

/** Checkbox choices reflect actual declarations; selecting a subset never invents wire values. */
export function strengthSelection(profile, entry) {
  const model = asModel(entry);
  const configured = isObject(model) && Object.hasOwn(model, 'reasoningEfforts');
  const automatic = configured ? undefined : automaticModel([], '', profile, model);
  const efforts = configured ? model.reasoningEfforts : automatic?.efforts;
  const available = levelsFromEfforts(efforts);
  return { available, selected: [...available], efforts, automatic };
}

export function strengthOps(route, profile, index, selected, preferred = 'medium') {
  if (!Array.isArray(profile.models) || !Number.isInteger(index) || index < 0 || index >= profile.models.length) throw new Error('模型已变化，请刷新后重试。');
  const target = asModel(profile.models[index]);
  const selection = strengthSelection(profile, target);
  if (!Array.isArray(selected) || !selected.length) throw new Error('请至少勾选一个强度。');
  if (new Set(selected).size !== selected.length || selected.some(level => !selection.available.includes(level))) throw new Error('所选强度不可用，请刷新或重新选择能力模板。');
  const efforts = selected.every(level => level === 'off') ? false : Object.fromEntries(LEVELS.filter(level => selected.includes(level)).map(level => [level, selection.efforts[level]]));
  if (selection.automatic) return capabilityOps(route, profile, index, { ...selection.automatic, efforts }, preferred);
  const next = { ...profile, models: [...profile.models] };
  next.models[index] = { ...target, reasoningEfforts: efforts };
  const ops = [{ op: 'set', path: ['providers', route, 'models', String(index)], value: next.models[index] }];
  repairDefault(ops, route, profile, next, preferred);
  return ops;
}

/** Apply only explicitly advertised upstream levels, through the native atomic mutation. */
export function upstreamOps(route, profile, index, advertised, selected, preferred = 'medium') {
  if (advertised?.status !== 'ready') throw new Error('请先读取上游公布的推理档位。');
  const available = levelsFromEfforts(advertised.efforts);
  if (!Array.isArray(selected) || !selected.length || new Set(selected).size !== selected.length || selected.some(level => !available.includes(level))) throw new Error('请选择上游实际公布的至少一个档位。');
  const efforts = selected.every(level => level === 'off') ? false : Object.fromEntries(LEVELS.filter(level => selected.includes(level)).map(level => [level, advertised.efforts[level]]));
  return capabilityOps(route, profile, index, { efforts, compat: advertised.compat, api: profile.api }, preferred);
}

/** Small compiler-independent Typert contract shared by the Host and bundled settings page. */
export function upstreamRemoteContribution() {
  const string = { mode: 'strict', typeSymbol: 'string', create: () => ({ parse(value) { if (typeof value !== 'string' || !value || value.length > 512) throw new Error('无效的模型地址。'); return value; } }) };
  const integer = { mode: 'strict', typeSymbol: 'number', create: () => ({ parse(value) { if (!Number.isSafeInteger(value) || value < 0) throw new Error('无效的配置版本。'); return value; } }) };
  return { package: 'dsh-auto-reasoning', descriptors: [{
    id: 'dsh-auto-reasoning#autoReasoningUpstream/read', service: 'autoReasoningUpstream', namespace: 'autoReasoningUpstream', method: 'read', invocation: { kind: 'direct' },
    parameters: ['ns', 'route', 'modelId', 'revision'].map(name => ({ name, wire: name, source: 'json', codec: name === 'revision' ? integer : string })),
    result: { mode: 'strict', typeSymbol: 'UpstreamReasoning', create: () => ({ parse(value) {
      if (!isObject(value) || !['ready', 'unavailable'].includes(value.status)) throw new Error('无效的上游能力响应。');
      if (value.status === 'ready' && !levelsFromEfforts(value.efforts).length) throw new Error('无效的上游档位。');
      return value;
    } }) }
  }] };
}

function repairDefault(ops, route, profile, next, preferred) {
  const common = commonLevels([], route, next);
  if (!profile.reasoning || !common.includes(profile.reasoning)) {
    const effort = chooseDefault(preferred, common);
    if (effort !== undefined) ops.push({ op: 'set', path: ['providers', route, 'reasoning'], value: effort });
    else if (profile.reasoning !== undefined) ops.push({ op: 'unset', path: ['providers', route, 'reasoning'] });
  }
}

function capabilityOps(route, profile, index, preset, preferred) {
  if (!Array.isArray(profile.models) || !Number.isInteger(index) || index < 0 || index >= profile.models.length) throw new Error('模型已变化，请刷新后重试。');
  const target = asModel(profile.models[index]);
  if (!isObject(target) || typeof target.id !== 'string') throw new Error('模型配置无效。');
  const ops = [];
  const next = { ...profile, models: [...profile.models] };
  const inherited = Object.fromEntries(REASONING_COMPAT_KEYS.filter(key => profile.compat?.[key] !== undefined).map(key => [key, profile.compat[key]]));
  // A missing model field cannot cancel a route-level budget or format. Move these
  // defaults onto each model first, preserving siblings while cleaning the target.
  for (const key of Object.keys(inherited)) ops.push({ op: 'unset', path: ['providers', route, 'compat', key] });
  for (const [position, entry] of profile.models.entries()) {
    const model = asModel(entry);
    if (!isObject(model)) throw new Error('模型配置无效。');
    if (position !== index && !Object.keys(inherited).length) continue;
    const compat = { ...inherited, ...model.compat };
    if (position === index) {
      for (const key of REASONING_COMPAT_KEYS) delete compat[key];
      Object.assign(compat, structuredClone(preset.compat ?? {}));
    }
    const normalized = { ...model, ...(position === index ? { reasoningEfforts: structuredClone(preset.efforts) } : {}) };
    if (Object.keys(compat).length) normalized.compat = compat;
    else delete normalized.compat;
    next.models[position] = normalized;
    ops.push({ op: 'set', path: ['providers', route, 'models', String(position)], value: normalized });
  }
  // The adapter accepts api on the provider, not on individual model entries.
  if (!profile.api && preset.api) {
    next.api = preset.api;
    ops.push({ op: 'set', path: ['providers', route, 'api'], value: preset.api });
  }
  repairDefault(ops, route, profile, next, preferred);
  return ops;
}

export function levelsFromEfforts(efforts) {
  if (efforts === false) return ['off'];
  if (!efforts || typeof efforts !== 'object') return [];
  return LEVELS.filter(level => Object.hasOwn(efforts, level));
}

export function catalogEfforts(model) {
  if (!model?.reasoning) return false;
  const efforts = {};
  for (const level of LEVELS) {
    const wire = model.thinkingLevelMap?.[level];
    if (wire === null || ((level === 'xhigh' || level === 'max') && wire === undefined)) continue;
    // Only 'off' can mean "supported, omit the wire parameter" in the DSH schema.
    // pi-ai aliases minimal to low for adaptive Claude when its sparse map omits
    // that level. An explicit "minimal" declaration would bypass that native alias.
    const fallback = level === 'minimal' && model.api === 'anthropic-messages' && model.compat?.forceAdaptiveThinking ? 'low' : level;
    efforts[level] = wire ?? (level === 'off' ? null : fallback);
  }
  return efforts;
}

export function canonicalProvider(id) {
  if (typeof id !== 'string') return undefined;
  const bare = modelIdentity(id);
  if (/^(gpt-|o[1-9](?:-|$)|chatgpt-)/.test(bare)) return 'openai';
  if (/^deepseek-/.test(bare)) return 'deepseek';
  if (/^claude-/.test(bare)) return 'anthropic';
  if (/^gemini-/.test(bare)) return 'google';
  if (/^qwen/.test(bare)) return 'alibaba';
  if (/^glm-/.test(bare)) return 'zai';
  if (/^kimi-/.test(bare)) return 'moonshot';
  return undefined;
}

/** Match exact catalog identities; arbitrary suffixes and unknown model names are never guessed. */
export function findCatalogModel(catalog, route, profile, entry) {
  const id = typeof entry === 'string' ? entry : entry?.id;
  if (typeof id !== 'string') return undefined;
  const api = profile.api;
  const bare = modelIdentity(id);
  const preferred = canonicalProvider(id);
  const candidates = catalog.filter(m => m.id.toLowerCase() === id.toLowerCase() || (preferred && m.provider === preferred && m.id.toLowerCase() === bare));
  const compatible = candidates.filter(m => !api || m.api === api || (preferred === 'openai' && api === 'openai-completions' && m.api === 'openai-responses'));
  return compatible.find(m => m.provider === route && m.id === id)
    ?? compatible.find(m => m.provider === preferred)
    ?? (compatible.length === 1 ? compatible[0] : undefined);
}

/** Explain recognition without putting internal bookkeeping into the native model schema. */
export function automaticModel(catalog, route, profile, entry) {
  const model = asModel(entry);
  if (!isObject(model) || typeof model.id !== 'string') return undefined;
  const source = findCatalogModel(catalog, route, profile, model);
  const rule = modelRule(profile, model);
  if (Object.hasOwn(model, 'reasoningEfforts')) return { source: 'configured', label: model.reasoningEfforts === false ? '已关闭推理，自动配置会保留' : '已有能力配置，自动配置会保留', api: profile.api ?? source?.api ?? rule?.api, efforts: model.reasoningEfforts };
  if (source) {
    const api = profile.api ?? source.api;
    const fromCatalog = { source: 'catalog', label: '内置模型目录：' + source.id, api, efforts: catalogEfforts(source), compat: reasoningCompat(source, api) };
    // Several catalog entries declare generic reasoning but omit the service's wire
    // controls. A known protocol rule is more precise than five invented effort levels.
    const endpoint = endpointKind(profile);
    const wireOverride = ['openrouter', 'together', 'qwen'].includes(endpoint) || (endpoint === 'local' && rule?.family === 'qwen');
    const knownModelWithoutEfforts = rule && rule.api === api && !rule.inferred && !source.thinkingLevelMap
      && ['openai', 'anthropic', 'google'].includes(rule.family);
    const chatWireOverride = api === 'openai-completions' && (wireOverride || (!source.thinkingLevelMap && !fromCatalog.compat?.thinkingFormat));
    if (source.reasoning && rule && (knownModelWithoutEfforts || chatWireOverride)) return { ...rule, source: 'rule', label: '模型规则：' + rule.label };
    return fromCatalog;
  }
  return rule ? { ...rule, source: 'rule', label: (rule.inferred ? '系列匹配：' : '模型规则：') + rule.label } : undefined;
}

export function capabilities(catalog, route, profile, entry) {
  if (isObject(entry) && Object.hasOwn(entry, 'reasoningEfforts')) return entry.reasoningEfforts;
  const model = findCatalogModel(catalog, route, profile, entry);
  return model ? catalogEfforts(model) : undefined;
}

export function commonLevels(catalog, route, profile) {
  const models = profile.models?.length ? profile.models : catalog.filter(m => m.provider === route).map(model => ({ ...model, ...profile.modelOverrides?.[model.id] }));
  if (!models.length) return [];
  return models.reduce((common, entry) => {
    const offered = levelsFromEfforts(capabilities(catalog, route, profile, entry));
    return common.filter(level => offered.includes(level));
  }, LEVELS);
}

export function chooseDefault(preferred, supported) {
  if (preferred === 'provider' || !LEVELS.includes(preferred) || !supported.length) return undefined;
  if (supported.includes(preferred)) return preferred;
  // Keep an enabled preference enabled; pick the nearest offered level, upward on a tie.
  if (preferred === 'off') return undefined;
  return supported.filter(level => level !== 'off').sort((a, b) => Math.abs(LEVELS.indexOf(a) - LEVELS.indexOf(preferred)) - Math.abs(LEVELS.indexOf(b) - LEVELS.indexOf(preferred)) || LEVELS.indexOf(b) - LEVELS.indexOf(a))[0];
}

export function reasoningCompat(source, api) {
  if (source.provider === 'openai' && api === 'openai-completions') return { thinkingFormat: 'openai', supportsReasoningEffort: true };
  const keys = api === 'anthropic-messages' ? ['forceAdaptiveThinking'] : api === 'openai-completions' ? REASONING_COMPAT_KEYS.filter(key => key !== 'forceAdaptiveThinking') : [];
  return Object.fromEntries(keys.filter(key => source.compat?.[key] !== undefined).map(key => [key, source.compat[key]]));
}

/** Fill absent declarations using the installed catalog, then model/protocol rules. Manual values win. */
export function assembleProviders(providers, catalog, preferred = 'medium') {
  const changes = [];
  for (const [route, profile] of Object.entries(providers ?? {})) {
    if (!profile || typeof profile !== 'object') continue;
    const desired = typeof preferred === 'function' ? preferred(route) : preferred;
    let changed = false;
    const next = { ...profile };
    if (Array.isArray(profile.models) && profile.models.length) {
      // A provider can have only one api. Infer it only when every model agrees.
      if (!profile.api) {
        const policies = profile.models.map(entry => automaticModel(catalog, route, profile, entry));
        const apis = new Set(policies.map(policy => policy?.api));
        if (apis.size === 1 && ['openai-completions', 'openai-responses', 'anthropic-messages'].includes(policies[0]?.api)) {
          next.api = policies[0].api;
          changed = true;
        } else if (!catalog.some(model => model.provider === route)) continue;
      }
      next.models = profile.models.map(entry => {
        const model = typeof entry === 'string' ? { id: entry } : entry;
        if (!model || typeof model !== 'object' || Object.hasOwn(model, 'reasoningEfforts')) return entry;
        const source = automaticModel(catalog, route, next, model);
        if (!source || source.source === 'configured') return entry;
        // A route-level compatibility switch is also an explicit user choice.
        const compat = Object.fromEntries(Object.entries(source.compat ?? {}).filter(([key]) => profile.compat?.[key] === undefined && model.compat?.[key] === undefined));
        changed = true;
        return { ...model, reasoningEfforts: structuredClone(source.efforts), ...(Object.keys(compat).length ? { compat: { ...compat, ...model.compat } } : {}) };
      });
    }
    if (profile.reasoning === undefined && desired !== 'provider') {
      const effort = chooseDefault(desired, commonLevels(catalog, route, next));
      if (effort !== undefined && effort !== 'off') { next.reasoning = effort; changed = true; }
      else if (effort === 'off' && desired === 'off') { next.reasoning = effort; changed = true; }
    }
    if (changed) changes.push({ route, profile: next });
  }
  return changes;
}

/** Same offline policy for the explicit settings-page action. One native transaction per provider. */
export function automaticOps(route, profile, preferred = 'medium', catalog = []) {
  if (!isObject(profile)) return [];
  const [change] = assembleProviders({ [route]: profile }, catalog, preferred);
  if (!change) return [];
  const ops = [];
  for (const key of ['api', 'models', 'reasoning']) {
    if (!sameValue(change.profile[key], profile[key]) && change.profile[key] !== undefined) ops.push({ op: 'set', path: ['providers', route, key], value: change.profile[key] });
  }
  return ops;
}

/** Native config editor merge: object keys merge; arrays and scalars replace. */
export function mergeConfig(base, patch) {
  const plain = value => value && typeof value === 'object' && !Array.isArray(value);
  if (!plain(base) || !plain(patch)) return structuredClone(patch);
  const out = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    out[key] = plain(out[key]) && plain(value) ? mergeConfig(out[key], value) : structuredClone(value);
  }
  return out;
}
