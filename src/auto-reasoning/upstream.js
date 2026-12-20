/** Read advertised capabilities from the configured endpoint. Never runs inference. */
import { LEVELS, upstreamRemoteContribution } from './policy.js';
import { modelRule, endpointKind } from './model-rules.js';

const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const wire = value => typeof value === 'string' && /^[A-Za-z0-9_.:-]{1,128}$/.test(value);
const unavailable = message => ({ status: 'unavailable', message });
const notPublished = () => unavailable('上游未公布明确的推理档位，当前配置已保留；可继续使用模型模板或手动勾选。');
class UpstreamReadError extends Error {}
const failure = message => new UpstreamReadError(message);

function effortMap(value, nullMeansUnsupported = false) {
  if (value === false) return false;
  if (!object(value)) return undefined;
  const entries = [];
  for (const [key, mapped] of Object.entries(value)) {
    if (!LEVELS.includes(key)) return undefined;
    if (mapped === null && nullMeansUnsupported) continue;
    if (mapped !== null && !wire(mapped) || mapped === null && key !== 'off') return undefined;
    entries.push([key, mapped]);
  }
  if (!entries.length) return undefined;
  return entries.every(([key]) => key === 'off') ? false : Object.fromEntries(entries);
}

function effortEnum(values) {
  if (!Array.isArray(values) || !values.length || values.some(value => typeof value !== 'string' || ![...LEVELS, 'none'].includes(value))) return undefined;
  if (values.includes('none') && values.includes('off')) return undefined;
  // 'none' is an explicit upstream spelling. Never turn an omitted value into off.
  return effortMap(Object.fromEntries(values.map(value => [value === 'none' ? 'off' : value, value === 'off' ? null : value])));
}

/** Only explicit metadata is accepted; names and supported_parameters do not imply tiers. */
export function advertisedReasoning(entry, api, hostname) {
  if (!object(entry)) return notPublished();
  const adaptive = api === 'anthropic-messages' && (entry.compat?.forceAdaptiveThinking === true || entry.capabilities?.thinking?.types?.adaptive?.supported === true);
  const ready = (efforts, field) => ({ status: 'ready', efforts, field, ...(adaptive ? { compat: { forceAdaptiveThinking: true } } : {}) });
  for (const field of ['reasoningEfforts', 'reasoning_efforts']) {
    if (!Object.hasOwn(entry, field)) continue;
    const efforts = Array.isArray(entry[field]) ? effortEnum(entry[field]) : effortMap(entry[field]);
    return efforts === undefined ? unavailable('上游档位格式无法安全映射，当前配置已保留。') : ready(efforts, field);
  }
  if (Object.hasOwn(entry, 'thinkingLevelMap')) {
    const efforts = effortMap(entry.thinkingLevelMap, true);
    return efforts === undefined ? notPublished() : ready(efforts, 'thinkingLevelMap');
  }
  if (hostname === 'api.deepseek.com' && api !== 'anthropic-messages' && entry.effort?.supported_levels !== undefined) {
    const efforts = effortEnum(entry.effort.supported_levels);
    if (!efforts) return unavailable('上游包含当前 DSH 无法识别的档位，当前配置已保留。');
    // The official list only enumerates levels for thinking mode. Its two V4
    // models also support an explicit disable control on both OpenAI formats.
    if (['deepseek-flash', 'deepseek-v4-pro'].includes(entry.id)) efforts.off = api === 'openai-responses' ? 'none' : null;
    return ready(efforts, 'effort.supported_levels');
  }
  const candidates = [
    ['supported_reasoning_efforts', entry.supported_reasoning_efforts],
    ['reasoning_effort.enum', entry.reasoning_effort?.enum],
    ['reasoning.effort.enum', entry.reasoning?.effort?.enum],
    ['capabilities.reasoning_effort.enum', entry.capabilities?.reasoning_effort?.enum],
    ['capabilities.reasoning.effort.enum', entry.capabilities?.reasoning?.effort?.enum]
  ];
  for (const [field, values] of candidates) {
    if (values === undefined) continue;
    const efforts = effortEnum(values);
    return efforts === undefined ? unavailable('上游包含当前 DSH 无法识别的档位，当前配置已保留。') : ready(efforts, field);
  }
  const caps = entry.capabilities;
  if (api === 'anthropic-messages' && object(caps)) {
    if (caps.thinking?.supported === false) return { status: 'ready', efforts: false, field: 'capabilities.thinking.supported' };
    if (caps.effort?.supported === true && caps.thinking?.types?.adaptive?.supported === true) {
      const efforts = Object.fromEntries(LEVELS.filter(level => level !== 'off' && caps.effort[level]?.supported === true).map(level => [level, level]));
      if (!Object.keys(efforts).length) return notPublished();
      if (caps.thinking.types.disabled?.supported === true) efforts.off = null;
      return { status: 'ready', efforts, compat: { forceAdaptiveThinking: true }, field: 'capabilities.effort / thinking' };
    }
  }
  if (entry.reasoning === false || caps?.reasoning?.supported === false) return { status: 'ready', efforts: false, field: 'reasoning.supported' };
  return notPublished();
}

function listingRows(body) {
  if (Array.isArray(body?.data)) return body.data;
  if (object(body?.models)) return Object.entries(body.models).filter(([, value]) => object(value)).map(([id, value]) => ({ ...value, id }));
  throw failure('上游未返回可读取的模型列表，当前配置已保留。');
}

export function upstreamListingURL(baseURL, api) {
  if (typeof baseURL !== 'string') throw failure('请先在模型设置中配置接口地址。');
  let url;
  try { url = new URL(baseURL); } catch { throw failure('接口地址无效，请检查模型设置。'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw failure('接口地址需要为不含凭据、查询参数和片段的 HTTP(S) 基础地址。');
  if (!['openai-completions', 'openai-responses', 'anthropic-messages'].includes(api)) throw failure('当前接口协议暂不支持读取上游推理档位，请使用模型模板。');
  let path = url.pathname.replace(/\/+$/, '');
  if (api === 'anthropic-messages' && !path.endsWith('/v1')) path += '/v1';
  url.pathname = path + '/models';
  if (api === 'anthropic-messages') url.searchParams.set('limit', '1000');
  return url;
}

async function boundedJSON(response, maxBytes) {
  if (Number(response.headers.get('content-length')) > maxBytes) {
    await response.body?.cancel();
    throw failure('上游模型列表过大，已停止读取；当前配置已保留。');
  }
  const reader = response.body?.getReader();
  if (!reader) throw failure('上游返回了空的模型列表。');
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) throw failure('上游模型列表过大，已停止读取；当前配置已保留。');
      chunks.push(value);
    }
  } finally { await reader.cancel().catch(() => {}); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  try { return JSON.parse(new TextDecoder().decode(bytes)); }
  catch { throw failure('上游未返回有效 JSON，当前配置已保留。'); }
}

function wirePolicy(profile, model, advertised) {
  if (advertised.status !== 'ready' || advertised.efforts === false) return advertised;
  if (profile.api === 'anthropic-messages') {
    if (advertised.compat?.forceAdaptiveThinking !== true) return unavailable('上游未明确公布自适应思考能力，当前配置已保留；请使用与接口一致的模型模板。');
    return advertised;
  }
  if (profile.api !== 'openai-completions') return advertised;
  const rule = modelRule(profile, { id: model.id });
  const endpoint = endpointKind(profile);
  const fallbackFormat = ['openrouter', 'together', 'deepseek', 'zai'].includes(endpoint) ? endpoint : 'openai';
  const format = model.compat?.thinkingFormat ?? profile.compat?.thinkingFormat ?? rule?.compat?.thinkingFormat ?? fallbackFormat;
  if (['together', 'chat-template', 'qwen-chat-template'].includes(format)) return unavailable('当前推理协议使用思考开关或预算，无法直接采用上游强度枚举；当前配置已保留。');
  return { ...advertised, compat: {
    thinkingFormat: format,
    supportsReasoningEffort: !['openrouter'].includes(format),
    supportsThinkingTokenBudget: false,
    requiresReasoningContentOnAssistantMessages: ['deepseek', 'zai'].includes(format),
    chatTemplateKwargs: {}, chatTemplateArgs: {}
  } };
}

/** Credentials stay inside this Host call and are sent only to the saved endpoint. */
export async function readUpstreamModel({ profile, model, resolveKey, signal, fetcher = fetch, timeoutMs = 12000, maxBytes = 4 * 1024 * 1024 }) {
  const api = profile.api;
  const url = upstreamListingURL(profile.baseURL, api);
  const controller = AbortSignal.any([AbortSignal.timeout(timeoutMs), ...(signal ? [signal] : [])]);
  const headers = new Headers(profile.headers ?? {});
  headers.set('accept', 'application/json');
  const key = await resolveKey();
  if (key !== undefined && (typeof key !== 'string' || !key.trim() || /[\r\n]/.test(key))) throw failure('接入服务的凭据无效，请在模型设置中更新。');
  if (api === 'anthropic-messages') {
    if (!headers.has('anthropic-version')) headers.set('anthropic-version', '2026-10-21');
    if (key !== undefined) headers.set('x-api-key', key.trim());
  } else if (key !== undefined) headers.set('authorization', 'Bearer ' + key.trim());
  let found;
  const seen = new Set();
  for (let page = 0; page < 5; page++) {
    let response;
    try { response = await fetcher(url.href, { method: 'GET', headers, redirect: 'error', signal: controller }); }
    catch { throw failure(controller.aborted ? '读取上游档位已取消或超时，当前配置已保留。' : '无法连接上游模型接口，请检查地址和连接；当前配置已保留。'); }
    if (!response.ok) {
      await response.body?.cancel();
      throw failure([401, 403].includes(response.status) ? '上游鉴权失败，请检查接入服务的凭据；当前配置已保留。' : '上游模型接口请求失败（HTTP ' + response.status + '），当前配置已保留。');
    }
    let body;
    try { body = await boundedJSON(response, maxBytes); }
    catch (error) { if (controller.aborted) throw failure('读取上游档位已取消或超时，当前配置已保留。'); throw error; }
    const matches = listingRows(body).filter(entry => object(entry) && entry.id === model.id);
    if (matches.length > 1) return unavailable('上游返回了重复模型，无法确定档位；当前配置已保留。');
    if (matches.length) { found = matches[0]; break; }
    if (body.has_more !== true) break;
    const cursor = body.last_id;
    if (typeof cursor !== 'string' || !cursor || cursor.length > 512 || seen.has(cursor)) break;
    seen.add(cursor);
    url.searchParams.set('after_id', cursor);
  }
  if (!found) return unavailable('上游模型列表中未找到当前模型，或列表未能完整读取；当前配置已保留。');
  return { ...wirePolicy(profile, model, advertisedReasoning(found, api, url.hostname)), fetchedAt: new Date().toISOString() };
}

/** Register an explicitly validated Remote; optional Typert support never blocks older Hosts. */
export async function mountUpstreamService(ctx, catalog) {
  const { TypertRemoteService, Remote } = await import('@deepseek-ai/dsh-typert-protocol');
  const piAi = await import('@deepseek-ai/dsh-llm-pi-ai');
  const credentialsModule = await import('@deepseek-ai/dsh-credentials').catch(() => undefined);
  const recordKeyFor = typeof piAi.recordKeyFor === 'function'
    ? piAi.recordKeyFor
    : typeof credentialsModule?.credentialKey === 'function'
      ? providerId => credentialsModule.credentialKey('llm-pi-ai', providerId)
      : undefined;
  const { launchEnvironmentOf } = await import('@deepseek-ai/dsh-launch-environment');
  const initializers = [];
  class UpstreamService extends TypertRemoteService {
    constructor(context) {
      super(context, 'autoReasoningUpstream');
      for (const initialize of initializers) initialize.call(this);
    }
    async read(ns, route, modelId, revision) {
      try {
        const entry = [...this.ctx.configEditor.entries()].find(entry => entry.options?.id === ns && (entry.options?.name === '@deepseek-ai/dsh-llm-pi-ai' || entry.fiber?.runtime?.name === 'llm-pi-ai'));
        const descriptor = this.ctx.settings.describe({ redactSecrets: true }).find(row => row.ns === ns);
        if (!entry || descriptor?.revision !== revision) throw failure('模型配置已变化，请刷新后重新读取上游档位。');
        const stored = (entry.fiber.effectiveConfig ?? entry.fiber.config).providers.get()?.[route];
        const model = stored?.models?.map(value => typeof value === 'string' ? { id: value } : value).find(value => value?.id === modelId);
        if (!stored || !model) throw failure('模型已变化，请刷新后重新读取上游档位。');
        const directory = this.ctx.get('llm')?.listConfigurableProviders?.().find(value => value.settingsNs === ns && value.provider === route);
        const builtin = catalog.find(value => value.provider === route && value.id === modelId);
        const profile = { ...structuredClone(stored), api: stored.api ?? builtin?.api, baseURL: stored.baseURL ?? builtin?.baseUrl ?? directory?.defaultBaseURL };
        const resolveKey = async () => {
          const credentials = this.ctx.get('credentials');
          const resolveRef = async name => {
            if (!credentials) return launchEnvironmentOf(this.ctx).get(name)?.value;
            const ref = typeof credentialsModule?.isCredentialRefName === 'function'
              ? (credentialsModule.isCredentialRefName(name) ? credentialsModule.credentialRef(name) : undefined)
              : name;
            if (ref === undefined) return undefined;
            return (await credentials.resolve(ref))?.value;
          };
          if (profile.apiKeyEnv) {
            const value = await resolveRef(profile.apiKeyEnv);
            if (!value) throw failure('接入服务指定的凭据未找到，请检查模型设置。');
            return value;
          }
          let record;
          let recordKey;
          try { recordKey = recordKeyFor?.(route); } catch { /* Route ids outside the store grammar may still use header authentication. */ }
          if (recordKey) record = await credentials?.readRecord?.(recordKey);
          if (record?.kind === 'api-key' && record.key) return record.key;
          if (record?.kind === 'grant') throw failure('此连接使用 OAuth 登录，暂不支持读取其上游档位；请使用模型模板。');
          for (const name of directory?.nativeAuth?.env ?? []) {
            if (!/API_KEY$|^HF_TOKEN$/.test(name)) continue;
            const value = record?.env?.[name] ?? await resolveRef(name);
            if (value) return value;
          }
          return undefined;
        };
        const result = await readUpstreamModel({ profile, model, resolveKey, signal: this.ctx.invocation?.signal });
        const after = this.ctx.settings.describe({ redactSecrets: true }).find(row => row.ns === ns);
        if (after?.revision !== revision) throw failure('模型配置已变化，请刷新后重新读取上游档位。');
        return result;
      } catch (error) {
        // Return only our fixed messages, never endpoint bodies or credential-service errors.
        if (error instanceof UpstreamReadError) return unavailable(error.message);
        return unavailable('读取上游档位失败，请检查模型连接；当前配置已保留。');
      }
    }
  }
  Remote(UpstreamService.prototype.read, { kind: 'method', name: 'read', static: false, private: false, addInitializer: fn => initializers.push(fn) });
  ctx.plugin(UpstreamService);
  ctx.inject(['typert'], scoped => scoped.typert.remotes.register(upstreamRemoteContribution()));
}
