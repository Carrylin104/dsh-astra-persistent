/**
 * Browser client entry (`dsh-astra-persistent/client`).
 * Registers UI components into DSH's typed slot system:
 * - `conversation.input.right` -> GPT-6.3 Astra style `∞` toggle pill + cosmic metaball slider
 * - `conversation.input.dock`  -> Live countdown, phase, checkpoints & controls dock
 * - `settings.section` + `settings.section.icon` -> Settings & active sessions panel
 *
 * Optionally attaches to DSH's `modelDirectories` service so the GPT-6.3 Astra
 * slider reads & switches reasoning effort across all mainstream models
 * configured in DSH, while cleanly falling back when `modelDirectories` is absent.
 */

import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type {} from '@deepseek-ai/dsh-client-locale/client';
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client';
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client';
import type {} from '@deepseek-ai/dsh-client-ui-session/client';
import type {} from '@deepseek-ai/dsh-client-ui-settings/client';
import type { InjectFace, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import { detectBrowserLocale, translate, type PersistentLocale } from '../shared/i18n.ts';
import { AstraCosmicSlider } from './components/AstraCosmicSlider.tsx';
import { PersistentSettingsSection } from './components/PersistentSettingsSection.tsx';
import { PersistentStatusDock } from './components/PersistentStatusDock.tsx';
import { PersistentTogglePill } from './components/PersistentTogglePill.tsx';
import { createSessionModelBridge, type SessionModelBridge } from './model-efforts.ts';
import { PersistentClientStore } from './store.ts';
import { mountPersistentStyles } from './styles.ts';

export { PersistentClientStore } from './store.ts';
export { AstraCosmicSlider } from './components/AstraCosmicSlider.tsx';
export { PersistentTogglePill } from './components/PersistentTogglePill.tsx';
export { PersistentStatusDock } from './components/PersistentStatusDock.tsx';
export { PersistentSettingsSection } from './components/PersistentSettingsSection.tsx';
export { createSessionModelBridge, formatEffortLabel, inferMainstreamEfforts } from './model-efforts.ts';

export const inject = ['slots'] as const;

interface ToggleInjected {
  readonly sessionId: SessionId;
  readonly store: PersistentClientStore;
  readonly getLocale: () => PersistentLocale;
  readonly modelBridge?: SessionModelBridge;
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

type ToggleSlotProps = PropsRuntime<'conversation.input.right'> & InjectFace<ToggleInjected>;
type DockSlotProps = PropsRuntime<'conversation.input.dock'> & InjectFace<SessionInjected>;
type SettingsSlotProps = PropsRuntime<'settings.section'> & InjectFace<RootInjected>;
type SettingsIconSlotProps = PropsRuntime<'settings.section.icon'>;

function ToggleSlotAdapter({ sessionId, store, getLocale, modelBridge }: ToggleSlotProps) {
  return (
    <PersistentTogglePill
      sessionId={sessionId}
      store={store}
      locale={getLocale()}
      modelBridge={modelBridge}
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
}

const DIRECTORY_OPTIONAL_SERVICES = ['remote', 'remote.session', 'remote.models', 'remote.subagents'] as const;

export function apply(ctx: ClientContext): void {
  const getLocale = (): PersistentLocale => resolveClientLocale(ctx);
  const store = new PersistentClientStore({ getLocale });
  const disposeStyles = mountPersistentStyles();

  // Lazily resolved scope that has declared `modelDirectories` + `remote.*`
  let modelScope: ClientContext | null = null;

  ctx.effect(() => () => {
    modelScope = null;
    store.dispose();
    disposeStyles();
  }, 'persistent-mode-client: store and styles');

  // Optionally attach to DSH's modelDirectories service (never blocks if absent)
  if (typeof ctx.inject === 'function') {
    try {
      ctx.inject(['modelDirectories'] as never, (scope: ClientContext) => {
        const getter = (scope as unknown as { get?: (k: string) => unknown }).get;
        const extra = typeof getter === 'function'
          ? DIRECTORY_OPTIONAL_SERVICES.filter(s => getter.call(scope, s) !== undefined)
          : [];
        if (extra.length === 0) {
          modelScope = scope;
          scope.effect?.(() => () => {
            if (modelScope === scope) modelScope = null;
          });
          return;
        }
        scope.inject(extra as never, (fullScope: ClientContext) => {
          modelScope = fullScope;
          fullScope.effect?.(() => () => {
            if (modelScope === fullScope) modelScope = null;
          });
        });
      });
    } catch {
      /* gracefully operate without modelDirectories */
    }
  }

  const resolveModelBridge = (sessionId: SessionId): SessionModelBridge | undefined => {
    if (!modelScope) return undefined;
    try {
      const getter = (modelScope as unknown as { get?: (k: string) => unknown }).get;
      const models = getter?.call(modelScope, 'modelDirectories') as ModelDirectoriesServiceLike | undefined;
      if (!models || typeof models.directoryFor !== 'function') return undefined;
      const sessions = (ctx as unknown as { get?: (k: string) => unknown }).get?.('sessions') as SessionsServiceLike | undefined;
      const address = sessions?.subagentAddress?.(sessionId);
      const supportsSubagentModel = typeof (getter?.call(modelScope, 'remote.subagents') as { selectModelByUser?: unknown } | undefined)?.selectModelByUser === 'function';
      const available = address === undefined || (address?.mode === 'continuable' && supportsSubagentModel);
      const directory = models.directoryFor(sessionId);
      return createSessionModelBridge(directory as never, available, getLocale);
    } catch {
      return undefined;
    }
  };

  ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
    name: 'conversation.input.right',
    id: 'persistent-mode',
    order: 20,
    inject: (sessionId: SessionId): ToggleInjected => ({
      sessionId,
      store,
      getLocale,
      modelBridge: resolveModelBridge(sessionId),
    }),
  }, ToggleSlotAdapter));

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
