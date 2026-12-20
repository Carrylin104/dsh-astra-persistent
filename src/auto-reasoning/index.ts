/**
 * Integrated Auto-Reasoning host plugin entry (`dsh-astra-persistent/auto-reasoning`).
 * Re-exports the complete `dsh-auto-reasoning` reconciler, model rules, policy,
 * and upstream capability service so one unified package owns both automatic
 * reasoning configuration and the GPT-6.3 Astra effort + Persistent Mode UX.
 */

export {
  name,
  inject,
  Config,
  apply,
  readInstalledCatalog,
  adapterEntries,
  makeReconciler,
} from './host.js';

export * from './policy.js';
export * from './model-rules.js';
export * from './upstream.js';

import { name, inject, Config, apply } from './host.js';

export default {
  name,
  inject,
  Config,
  apply,
};
