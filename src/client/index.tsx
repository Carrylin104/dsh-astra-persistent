/**
 * Browser client entry (`dsh-astra-persistent/client`).
 * Registers UI components into DSH's typed slot system:
 * - `conversation.input.right` -> GPT-6.3a style `∞ Persistent` toggle pill
 * - `conversation.input.dock`  -> Live countdown, phase, checkpoints & controls dock
 * - `settings.section` + `settings.section.icon` -> Settings & active sessions panel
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
import { PersistentSettingsSection } from './components/PersistentSettingsSection.tsx';
import { PersistentStatusDock } from './components/PersistentStatusDock.tsx';
import { PersistentTogglePill } from './components/PersistentTogglePill.tsx';
import { PersistentClientStore } from './store.ts';
import { mountPersistentStyles } from './styles.ts';

export { PersistentClientStore } from './store.ts';
export { PersistentTogglePill } from './components/PersistentTogglePill.tsx';
export { PersistentStatusDock } from './components/PersistentStatusDock.tsx';
export { PersistentSettingsSection } from './components/PersistentSettingsSection.tsx';

export const inject = ['slots'] as const;

interface SessionInjected {
  readonly sessionId: SessionId;
  readonly store: PersistentClientStore;
  readonly getLocale: () => PersistentLocale;
}

interface RootInjected {
  readonly store: PersistentClientStore;
  readonly getLocale: () => PersistentLocale;
}

type ToggleSlotProps = PropsRuntime<'conversation.input.right'> & InjectFace<SessionInjected>;
type DockSlotProps = PropsRuntime<'conversation.input.dock'> & InjectFace<SessionInjected>;
type SettingsSlotProps = PropsRuntime<'settings.section'> & InjectFace<RootInjected>;
type SettingsIconSlotProps = PropsRuntime<'settings.section.icon'>;

function ToggleSlotAdapter({ sessionId, store, getLocale }: ToggleSlotProps) {
  return (
    <PersistentTogglePill
      sessionId={sessionId}
      store={store}
      locale={getLocale()}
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

export function apply(ctx: ClientContext): void {
  const getLocale = (): PersistentLocale => resolveClientLocale(ctx);
  const store = new PersistentClientStore({ getLocale });
  const disposeStyles = mountPersistentStyles();

  ctx.effect(() => () => {
    store.dispose();
    disposeStyles();
  }, 'persistent-mode-client: store and styles');

  ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
    name: 'conversation.input.right',
    id: 'persistent-mode',
    order: 20,
    inject: (sessionId: SessionId): SessionInjected => ({
      sessionId,
      store,
      getLocale,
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
