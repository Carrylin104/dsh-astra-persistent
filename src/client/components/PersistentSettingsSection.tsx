/**
 * Settings page registered into `settings.section` (and automatically linked
 * in the DSH Plugins page for `dsh-astra-persistent`).
 */

import { useEffect, useState } from 'react';
import { formatDurationMs } from '../../shared/duration.ts';
import { translate, type PersistentLocale } from '../../shared/i18n.ts';
import type { PersistentPluginConfig } from '../../shared/types.ts';
import {
  useActivePersistentSessions,
  usePersistentConfig,
  type PersistentClientStore,
} from '../store.ts';

export interface PersistentSettingsSectionProps {
  readonly store: PersistentClientStore;
  readonly locale: PersistentLocale;
}

export function PersistentSettingsSection({ store, locale }: PersistentSettingsSectionProps) {
  const remoteConfig = usePersistentConfig(store);
  const activeSessions = useActivePersistentSessions(store);

  const [draft, setDraft] = useState<PersistentPluginConfig>(remoteConfig);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(remoteConfig);
  }, [remoteConfig]);

  const t = (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) =>
    translate(locale, key, params);

  const handleSave = async (): Promise<void> => {
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      await store.saveConfig(draft);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (): Promise<void> => {
    setSaving(true);
    setError(null);
    try {
      await store.saveConfig({ reset: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="dsh-pm-settings" data-persistent-settings>
      <div>
        <h2 style={{ margin: '0 0 4px', fontSize: 18 }}>∞ {t('settings.title')}</h2>
        <p style={{ margin: 0, opacity: 0.72, fontSize: 13 }}>{t('settings.subtitle')}</p>
      </div>

      <div className="dsh-pm-settings-card">
        <div className="dsh-pm-settings-grid">
          <label>
            <span className="dsh-pm-label">{t('settings.defaultDuration')}</span>
            <input
              className="dsh-pm-input"
              type="number"
              min={1}
              max={1440}
              value={draft.defaultDurationMinutes}
              onChange={(e) => setDraft(d => ({ ...d, defaultDurationMinutes: Number(e.target.value) || 60 }))}
            />
          </label>
          <label>
            <span className="dsh-pm-label">{t('settings.maxDuration')}</span>
            <input
              className="dsh-pm-input"
              type="number"
              min={1}
              max={1440}
              value={draft.maxDurationMinutes}
              onChange={(e) => setDraft(d => ({ ...d, maxDurationMinutes: Number(e.target.value) || 1440 }))}
            />
          </label>
          <label>
            <span className="dsh-pm-label">{t('settings.maxTurns')}</span>
            <input
              className="dsh-pm-input"
              type="number"
              min={1}
              max={500}
              value={draft.maxTurns}
              onChange={(e) => setDraft(d => ({ ...d, maxTurns: Number(e.target.value) || 40 }))}
            />
          </label>
          <label>
            <span className="dsh-pm-label">{t('settings.wrapUpLeadMinutes')}</span>
            <input
              className="dsh-pm-input"
              type="number"
              min={1}
              max={180}
              value={draft.wrapUpLeadMinutes}
              onChange={(e) => setDraft(d => ({ ...d, wrapUpLeadMinutes: Number(e.target.value) || 10 }))}
            />
          </label>
          <label>
            <span className="dsh-pm-label">{t('settings.cooldownMs')}</span>
            <input
              className="dsh-pm-input"
              type="number"
              min={250}
              max={60000}
              step={250}
              value={draft.cooldownMs}
              onChange={(e) => setDraft(d => ({ ...d, cooldownMs: Number(e.target.value) || 3000 }))}
            />
          </label>
          <label>
            <span className="dsh-pm-label">{t('settings.maxConsecutiveErrors')}</span>
            <input
              className="dsh-pm-input"
              type="number"
              min={1}
              max={20}
              value={draft.maxConsecutiveErrors}
              onChange={(e) => setDraft(d => ({ ...d, maxConsecutiveErrors: Number(e.target.value) || 5 }))}
            />
          </label>
          <label>
            <span className="dsh-pm-label">{t('settings.maxStagnantTurns')}</span>
            <input
              className="dsh-pm-input"
              type="number"
              min={2}
              max={20}
              value={draft.maxStagnantTurns}
              onChange={(e) => setDraft(d => ({ ...d, maxStagnantTurns: Number(e.target.value) || 3 }))}
            />
          </label>
        </div>

        <label className="dsh-pm-checkbox-row">
          <input
            type="checkbox"
            checked={draft.requireSelfAudit}
            onChange={(e) => setDraft(d => ({ ...d, requireSelfAudit: e.target.checked }))}
          />
          <span>{t('settings.requireSelfAudit')}</span>
        </label>

        <label className="dsh-pm-checkbox-row">
          <input
            type="checkbox"
            checked={draft.resumeOnStartup}
            onChange={(e) => setDraft(d => ({ ...d, resumeOnStartup: e.target.checked }))}
          />
          <span>{t('settings.resumeOnStartup')}</span>
        </label>

        <label className="dsh-pm-checkbox-row">
          <input
            type="checkbox"
            checked={draft.enableBrowserNotifications}
            onChange={(e) => {
              const checked = e.target.checked;
              setDraft(d => ({ ...d, enableBrowserNotifications: checked }));
              if (checked && typeof Notification !== 'undefined' && Notification.permission === 'default') {
                void Notification.requestPermission();
              }
            }}
          />
          <span>{t('settings.notifications')}</span>
        </label>

        <div className="dsh-pm-btn-row">
          <button
            type="button"
            className="dsh-pm-btn dsh-pm-btn--primary"
            style={{ flex: '0 0 auto' }}
            disabled={saving}
            onClick={() => void handleSave()}
          >
            {savedNotice ? t('settings.saved') : t('settings.save')}
          </button>
          <button
            type="button"
            className="dsh-pm-btn"
            disabled={saving}
            onClick={() => void handleReset()}
          >
            {t('settings.reset')}
          </button>
        </div>
        {error && <p className="dsh-pm-error" role="alert">{error}</p>}
      </div>

      <div className="dsh-pm-settings-card">
        <strong>{t('settings.activeSessions')} ({activeSessions.length})</strong>
        {activeSessions.length === 0 ? (
          <div style={{ opacity: 0.7 }}>{t('settings.noActiveSessions')}</div>
        ) : (
          activeSessions.map((session) => (
            <div key={session.sessionId} className="dsh-pm-session-item">
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontWeight: 600 }}>
                  {session.goal || session.sessionId}
                </div>
                <div style={{ fontSize: 12, opacity: 0.75 }} className="dsh-pm-mono">
                  {t(`status.${session.status}`)} · {t('dock.turn')} {session.turnCount}/{session.maxTurns} · {formatDurationMs(session.budgetMs, { showSeconds: false })}
                </div>
              </div>
              <button
                type="button"
                className="dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger"
                onClick={() => void store.stop(session.sessionId, true)}
              >
                {t('popover.stopBtn')}
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
