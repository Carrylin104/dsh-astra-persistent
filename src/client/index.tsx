/**
 * Browser client entry (`dsh-astra-persistent/client`).
 *
 * Unified client plugin combining:
 * 1. `conversation.input.model` (priority: -100) -> Embedded `[Model ▾] [Effort / ∞]`
 *    seat with theme-following model picker & GPT-6.3 Astra liquid metaball +
 *    cosmic starfield reasoning/Persistent slider. Replaces native ModelSelect
 *    and cleanly signals `dsh-claude-style` to hand back the model seat.
 * 2. `conversation.input.dock` -> Live Persistent Mode countdown, phase,
 *    checkpoints & controls dock.
 * 3. `settings.section` (`id: 'reasoning'`, order: 15) -> Integrated
 *    `dsh-auto-reasoning` Settings page (auto-config, 67 mainstream model
 *    templates, protocol templates, custom effort checkboxes, upstream sync).
 * 4. `settings.section` (`id: 'persistent-mode'`, order: 85) + icon ->
 *    Persistent Mode settings & active sessions overview.
 */

import * as React from 'react';
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type {} from '@deepseek-ai/dsh-client-locale/client';
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client';
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client';
import type {} from '@deepseek-ai/dsh-client-ui-session/client';
import type {} from '@deepseek-ai/dsh-client-ui-settings/client';
import type { InjectFace, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import { createClientPlugin as createAutoReasoningClientPlugin } from '../auto-reasoning/client-source.js';
import * as autoReasoningPolicy from '../auto-reasoning/policy.js';
import { detectBrowserLocale, translate, type PersistentLocale } from '../shared/i18n.ts';
import { AstraContextRing } from './components/AstraContextRing.tsx';
import { AstraCosmicSlider } from './components/AstraCosmicSlider.tsx';
import { AstraModelEffortSeat } from './components/AstraModelEffortSeat.tsx';
import { PersistentSettingsSection } from './components/PersistentSettingsSection.tsx';
import { PersistentStatusDock } from './components/PersistentStatusDock.tsx';
import { PersistentTogglePill } from './components/PersistentTogglePill.tsx';
import {
  createSessionContextBridge,
  formatCompactTokens,
  type SessionContextBridge,
  type SessionProjectionsLike,
} from './context-bridge.ts';
import { createSessionModelBridge, type SessionModelBridge } from './model-efforts.ts';
import { PersistentClientStore } from './store.ts';
import { mountPersistentStyles } from './styles.ts';

export { PersistentClientStore } from './store.ts';
export { AstraContextRing } from './components/AstraContextRing.tsx';
export { AstraCosmicSlider } from './components/AstraCosmicSlider.tsx';
export { AstraModelEffortSeat } from './components/AstraModelEffortSeat.tsx';
export { PersistentTogglePill } from './components/PersistentTogglePill.tsx';
export { PersistentStatusDock } from './components/PersistentStatusDock.tsx';
export { PersistentSettingsSection } from './components/PersistentSettingsSection.tsx';
export { createSessionContextBridge, formatCompactTokens } from './context-bridge.ts';
export {
  createSessionModelBridge,
  formatCompactEffortLabel,
  formatEffortLabel,
  inferMainstreamEfforts,
  resolveUltraEffortId,
  ULTRA_STOP_ID,
} from './model-efforts.ts';

export const inject = ['slots'] as const;

interface ModelSeatInjected {
  readonly sessionId: SessionId;
  readonly store: PersistentClientStore;
  readonly getLocale: () => PersistentLocale;
  readonly modelBridge?: SessionModelBridge;
  readonly contextBridge?: SessionContextBridge;
}

interface SessionInjected {
  readonly sessionId: SessionId;
  readonly store: PersistentClientStore;
  readonly getLocale: () => PersistentLocale;
}

interface RootInjected {
  readonly store: PersistentClientStore;
  readonly getLocale: () => PersistentLocale;
}

type ModelSeatSlotProps = PropsRuntime<'conversation.input.model'> & InjectFace<ModelSeatInjected>;
type DockSlotProps = PropsRuntime<'conversation.input.dock'> & InjectFace<SessionInjected>;
type SettingsSlotProps = PropsRuntime<'settings.section'> & InjectFace<RootInjected>;
type SettingsIconSlotProps = PropsRuntime<'settings.section.icon'>;

function ModelSeatSlotAdapter({
  sessionId,
  locked,
  store,
  getLocale,
  modelBridge,
  contextBridge,
}: ModelSeatSlotProps) {
  return (
    <AstraModelEffortSeat
      sessionId={sessionId}
      locked={locked}
      store={store}
      locale={getLocale()}
      modelBridge={modelBridge}
      contextBridge={contextBridge}
    />
  );
}

function DockSlotAdapter({ sessionId, store, getLocale, inputActions }: DockSlotProps) {
  const onSelectOption = typeof inputActions?.setDraft === 'function'
    ? (optionText: string) => {
        inputActions.setDraft(optionText);
      }
    : undefined;

  return (
    <PersistentStatusDock
      sessionId={sessionId}
      store={store}
      locale={getLocale()}
      onSelectOption={onSelectOption}
    />
  );
}

function SettingsSlotAdapter({ store, getLocale }: SettingsSlotProps) {
  return (
    <PersistentSettingsSection
      store={store}
      locale={getLocale()}
    />
  );
}

function SettingsIconAdapter({ size }: SettingsIconSlotProps) {
  return (
    <span
      aria-hidden
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        fontSize: Math.max(14, size),
        fontWeight: 700,
        lineHeight: 1,
      }}
    >
      ∞
    </span>
  );
}

function resolveClientLocale(ctx: ClientContext): PersistentLocale {
  try {
    const localeService = (ctx as unknown as { get?: (k: string) => unknown }).get?.('locale') as
      | { current?: string; getLocale?: () => string }
      | undefined;
    const active = typeof localeService?.getLocale === 'function'
      ? localeService.getLocale()
      : localeService?.current;
    return detectBrowserLocale(active);
  } catch {
    return detectBrowserLocale();
  }
}

interface ModelDirectoriesServiceLike {
  directoryFor(sessionId: SessionId): {
    readonly store: {
      getSnapshot(): unknown;
      subscribe(listener: () => void): () => void;
    };
    load(): Promise<unknown>;
    select(selection: { provider: string; model: string; reasoningEffort?: string }): Promise<unknown>;
  };
}

interface SessionsServiceLike {
  subagentAddress?(sessionId: SessionId): { mode?: string } | undefined;
  binding?(sessionId: SessionId): {
    readonly session?: {
      readonly projections?: SessionProjectionsLike;
    };
  } | undefined;
}

const DIRECTORY_OPTIONAL_SERVICES = ['remote', 'remote.session', 'remote.models', 'remote.subagents'] as const;

function resolveUiPrimitives(): Record<string, unknown> | null {
  try {
    // Resolved via DSH's client module loader (`window.__ModuleLoader__`) in CJS client bundle
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@deepseek-ai/dsh-client-ui-primitives') as Record<string, unknown>;
    if (mod && typeof mod.Button !== 'undefined' && typeof mod.Switch !== 'undefined' && typeof mod.Menu !== 'undefined') {
      return mod;
    }
  } catch {
    /* ignore if absent in minimal test environment */
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@deepseek-ai/dsh-client-ui-primitives/client') as Record<string, unknown>;
    if (mod && typeof mod.Button !== 'undefined') return mod;
  } catch {
    /* ignore */
  }
  return null;
}

export function apply(ctx: ClientContext): void {
  const getLocale = (): PersistentLocale => resolveClientLocale(ctx);
  const store = new PersistentClientStore({ getLocale });
  const disposeStyles = mountPersistentStyles();

  ctx.effect(() => () => {
    store.dispose();
    disposeStyles();
  }, 'persistent-mode-client: store and styles');

  // 1. Mount embedded Model + Effort/Astra Persistent seat into `conversation.input.model`
  //    with priority -100 so it cleanly takes over the composer model/effort area
  //    (and signals dsh-claude-style to hand back the seat with zero duplicate pills).
  const registerModelSeat = (scope: ClientContext) => {
    const getter = (scope as unknown as { get?: (k: string) => unknown }).get;
    const models = getter?.call(scope, 'modelDirectories') as ModelDirectoriesServiceLike | undefined;
    const sessions = getter?.call(scope, 'sessions') as SessionsServiceLike | undefined;
    const supportsSubagentModel = typeof (getter?.call(scope, 'remote.subagents') as { selectModelByUser?: unknown } | undefined)?.selectModelByUser === 'function';

    const bridgeCache = new WeakMap<object, SessionModelBridge>();
    const contextCache = new WeakMap<object, SessionContextBridge>();

    scope.slots.inject('conversation.input.model', () => scope.slots.register({
      name: 'conversation.input.model',
      priority: -100,
      inject: (sessionId: SessionId): ModelSeatInjected => {
        let modelBridge: SessionModelBridge | undefined;
        let contextBridge: SessionContextBridge | undefined;
        if (models && typeof models.directoryFor === 'function') {
          try {
            const address = sessions?.subagentAddress?.(sessionId);
            const available = address === undefined || (address?.mode === 'continuable' && supportsSubagentModel);
            const directory = models.directoryFor(sessionId);
            const cached = bridgeCache.get(directory);
            if (cached) {
              modelBridge = cached;
            } else {
              modelBridge = createSessionModelBridge(directory as never, available, getLocale);
              bridgeCache.set(directory, modelBridge);
            }
          } catch {
            modelBridge = undefined;
          }
        }
        if (sessions && typeof sessions.binding === 'function') {
          try {
            const binding = sessions.binding(sessionId);
            const projections = binding?.session?.projections;
            if (projections) {
              const cachedCtx = contextCache.get(projections);
              if (cachedCtx) {
                contextBridge = cachedCtx;
              } else {
                contextBridge = createSessionContextBridge(projections);
                contextCache.set(projections, contextBridge);
              }
            }
          } catch {
            contextBridge = undefined;
          }
        }
        return {
          sessionId,
          store,
          getLocale,
          modelBridge,
          contextBridge,
        };
      },
    } as never, ModelSeatSlotAdapter));
  };

  if (typeof ctx.inject === 'function') {
    try {
      ctx.inject(['slots', 'modelDirectories', 'sessions'] as never, (scope: ClientContext) => {
        const getter = (scope as unknown as { get?: (k: string) => unknown }).get;
        const extra = typeof getter === 'function'
          ? DIRECTORY_OPTIONAL_SERVICES.filter(s => getter.call(scope, s) !== undefined)
          : [];
        if (extra.length === 0) {
          registerModelSeat(scope);
          return;
        }
        scope.inject(extra as never, registerModelSeat);
      });
    } catch {
      /* fallback below when modelDirectories/sessions are not mounted */
    }

    // 2. Mount integrated `dsh-auto-reasoning` Settings -> 推理强度 page
    try {
      ctx.inject(['slots', 'configForms', 'remote', 'remote.settings'] as never, (arScope: ClientContext) => {
        const ui = resolveUiPrimitives();
        if (!ui) return;
        const plugin = createAutoReasoningClientPlugin(React, autoReasoningPolicy, ui);
        plugin.apply(arScope);
      });
    } catch {
      /* gracefully skip settings page if host lacks configForms/remote.settings */
    }
  }

  // 3. Persistent Mode live status dock above composer
  ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
    name: 'conversation.input.dock',
    id: 'persistent-mode',
    order: 20,
    inject: (sessionId: SessionId): SessionInjected => ({
      sessionId,
      store,
      getLocale,
    }),
  }, DockSlotAdapter));

  // 4. Persistent Mode settings section
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'persistent-mode',
    order: 85,
    label: () => translate(getLocale(), 'settings.title'),
    inject: (): RootInjected => ({
      store,
      getLocale,
    }),
  }, SettingsSlotAdapter));

  ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
    name: 'settings.section.icon',
    id: 'persistent-mode',
  }, SettingsIconAdapter));
}
