import z from '@deepseek-ai/schemastery';
import { createRequire, findPackageJSON } from 'node:module';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { LEVELS, assembleProviders, mergeConfig } from './policy.js';
import { mountUpstreamService } from './upstream.js';

export const name = 'auto-reasoning';
export const inject = ['configEditor', 'settings'];
export const Config = z.object({
  enabled: z.boolean().default(true).description('按已接入模型、内置目录和接口协议自动补齐推理能力').volatile(),
  defaultEffort: z.union(['provider', ...LEVELS]).default('medium').description('新接入供应商的默认推理强度').volatile(),
  followProvider: z.array(z.string()).default([]).description('明确选择跟随服务商默认的供应商').volatile()
});

export async function readInstalledCatalog() {
  // Reuse the exact pi-ai revision used by the adapter; never install a second model catalog.
  const local = createRequire(import.meta.url);
  const adapterUrl = pathToFileURL(local.resolve('@deepseek-ai/dsh-llm-pi-ai'));
  const manifestPath = findPackageJSON('@earendil-works/pi-ai', adapterUrl);
  if (!manifestPath) throw new Error('Missing adapter catalog');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const target = manifest.exports?.['./providers/all']?.import ?? manifest.exports?.['./providers/*']?.import?.replace('*', 'all');
  if (typeof target !== 'string') throw new Error('Unsupported catalog export');
  const { getBuiltinProviders, getBuiltinModels } = await import(new URL(target, pathToFileURL(manifestPath)).href);
  return getBuiltinProviders().flatMap(provider => getBuiltinModels(provider));
}

export function adapterEntries(editor) {
  return [...editor.entries()].filter(entry => entry.options?.name === '@deepseek-ai/dsh-llm-pi-ai' || entry.fiber?.runtime?.name === 'llm-pi-ai');
}

/** Serialized, coalescing lifecycle. Each write computes its change inside the native editor transaction. */
export function makeReconciler({ editor, catalog, enabled, preferred, onError }) {
  let stopped = false;
  let requested = false;
  let active;
  async function run() {
    do {
      requested = false;
      if (stopped || !enabled()) return;
      for (const entry of adapterEntries(editor)) {
        if (stopped) return;
        const desired = route => preferred(entry.options.id, route);
        // Cordis 4.1 keeps raw input in config and exposes the live volatile
        // references through effectiveConfig. Older Cordis used config for both.
        const current = (entry.fiber?.effectiveConfig ?? entry.fiber?.config)?.providers;
        if (!current?.get || !assembleProviders(current.get(), catalog, desired).length) continue;
        await editor.edit(entry, (raw = {}, inherited = {}) => {
          if (stopped || !enabled()) return raw;
          const effective = mergeConfig(inherited, raw);
          const changes = assembleProviders(effective.providers ?? {}, catalog, desired);
          if (!changes.length) return raw;
          const providers = { ...raw.providers };
          for (const change of changes) {
            const before = effective.providers[change.route];
            const patch = { ...providers[change.route] };
            if (change.profile.api !== before.api) patch.api = change.profile.api;
            if (change.profile.models !== before.models) patch.models = change.profile.models;
            if (change.profile.reasoning !== before.reasoning) patch.reasoning = change.profile.reasoning;
            providers[change.route] = patch;
          }
          return { ...raw, providers };
        });
      }
    } while (requested && !stopped);
  }
  return {
    schedule() {
      if (stopped) return Promise.resolve();
      requested = true;
      if (!active) active = Promise.resolve().then(run).catch(error => { requested = false; onError(error); }).finally(() => { active = undefined; if (requested && !stopped) this.schedule(); });
      return active;
    },
    async dispose() { stopped = true; await active; }
  };
}

export async function apply(ctx, config) {
  ctx.effect(() => ctx.settings.configure({ auto: false }, ctx.fiber));
  let catalog;
  try { catalog = await readInstalledCatalog(); }
  catch {
    catalog = [];
    ctx.logger.warn('自动推理：未找到兼容的本机模型目录，改用本地模型规则；仍可手动选择能力模板。');
  }
  try { await mountUpstreamService(ctx, catalog); }
  catch { ctx.logger.warn('自动推理：当前 Host 未提供上游档位读取接口；本地模型模板仍可使用。'); }
  const worker = makeReconciler({
    editor: ctx.configEditor,
    catalog,
    enabled: () => config.enabled.get(),
    preferred: (ns, route) => config.followProvider.get().includes(JSON.stringify([ns, route])) ? 'provider' : config.defaultEffort.get(),
    onError: () => ctx.logger.warn('自动推理：配置未能保存；请在设置页面检查供应商配置后重试。')
  });
  ctx.effect(() => () => worker.dispose());
  const schedule = () => {
    // Native save events run inside HMR's AsyncLocalStorage transaction. Even a
    // microtask/timer inherits that marker and a later editor.edit is rejected
    // as nested. Leave the marker before queueing; the editor still takes its
    // normal HMR lock and waits behind the original save.
    const executing = ctx.get?.('hmr')?.executing;
    return executing?.exit ? executing.exit(() => worker.schedule()) : worker.schedule();
  };
  // The native loader limits volatile events to the changed plugin's fiber.
  // Observe sibling adapter edits as well as this plugin's enabled/default refs.
  ctx.on('loader/volatile-update', () => { void schedule(); }, { global: true });
  // Profile reconciliation may restart entries instead of committing volatile refs.
  // Its completion event runs after all native loader activation work settles.
  for (const event of ['app-boot/config-reload', 'settings/document-updated', 'credentials/reference-updated', 'credentials/record-updated', 'llm/adapters-updated', 'internal/runtime']) ctx.on(event, () => { void schedule(); });
  // Do not hold plugin activation open while waiting for the editor's HMR lock.
  void schedule();
}
