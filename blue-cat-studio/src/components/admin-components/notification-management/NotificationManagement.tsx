import React, { useState } from 'react';
import { useAdminNotifications, usePushNotification } from '../../../api/hooks/useAdmin';
import { NotificationType } from '../../../contracts/enum/notification-domain/notification-type';
import { CustomSelect } from '../../common/CustomSelect/CustomSelect';
import { enumToIndex, enumToString } from '../../../utils/enum-helper';
import { useDesignAllLocales } from '../../../api/hooks/useDesign';
import type { LocaleNotificationDTO } from '../../../contracts/dto/feature/admin/command/locale-notification-dto';

// Mirror Constraint.NOTIFICATION_*_MAX_LENGTH on the server
const OBJECTIVE_MAX_LENGTH = 200;
const MESSAGE_MAX_LENGTH = 500;

const inputClass =
  'w-full rounded-lg border border-sky-200 bg-sky-50/20 px-4 py-2 text-sm text-sky-900 placeholder-sky-400 outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100';
const labelClass = 'text-[11px] font-bold uppercase tracking-wider text-sky-700';

const formatDate = (value: Date | string) => new Date(value).toLocaleString();

// Per-locale text keyed by locale code, sent as { entries: [{ key: code, value }] } like quests
type LocaleText = Record<string, string>;

const toLocale = (text: LocaleText): LocaleNotificationDTO => ({
  entries: Object.entries(text)
    .map(([key, value]) => ({ key, value: value.trim() }))
    .filter((entry) => entry.value.length > 0),
});

const getText = (locale: LocaleNotificationDTO | undefined, code?: string) =>
  locale?.entries?.find((entry) => entry.key === code)?.value ?? locale?.entries?.[0]?.value ?? '';

export const NotificationManagement: React.FC = () => {
  const [type, setType] = useState<NotificationType>(NotificationType.Announcement);
  const [objective, setObjective] = useState<LocaleText>({});
  const [message, setMessage] = useState<LocaleText>({});

  const { data, isLoading, isError, refetch } = useAdminNotifications();
  const { mutate: pushNotification, isPending } = usePushNotification();
  const { data: locales } = useDesignAllLocales();

  const enabledLocales = (locales ?? []).filter((l) => l.isEnabled);
  const localeCodes = enabledLocales.map((l) => l.code);
  const defaultCode = (enabledLocales.find((l) => l.isDefault) ?? enabledLocales[0])?.code;

  // Every enabled locale must have both fields filled
  const canSubmit =
    localeCodes.length > 0 &&
    localeCodes.every((code) => objective[code]?.trim() && message[code]?.trim()) &&
    !isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    pushNotification(
      {
        // Server enums are numeric, same as the quest form
        type: enumToIndex(NotificationType, type) as unknown as NotificationType,
        objective: toLocale(objective),
        message: toLocale(message),
      },
      {
        onSuccess: () => {
          setObjective({});
          setMessage({});
        },
      },
    );
  };

  // Server returns oldest first; newest reads best on top
  const notifications = [...(data ?? [])].reverse();

  return (
    <div className="min-h-screen bg-sky-50/50 p-8 font-sans antialiased text-sky-950">
      <header className="mb-8 border-b border-sky-100 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-sky-950">Notifications</h1>
        <p className="mt-1.5 text-sm text-sky-600/80">
          Broadcast a notification to every online player and review the recent ones.
        </p>
      </header>

      {/* Compose */}
      <form
        onSubmit={handleSubmit}
        className="mb-6 flex flex-col gap-4 rounded-xl border border-sky-100 bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap gap-4">
          <div className="flex w-60 flex-col gap-1.5">
            <span className={labelClass}>Type</span>
            <CustomSelect
              value={type}
              onChange={(val) => setType(val as NotificationType)}
              options={Object.values(NotificationType)}
              placeholder="Select type"
            />
          </div>

        </div>

        {localeCodes.length === 0 && <span className="text-xs text-sky-400">No enabled locales found.</span>}
        {localeCodes.map((code) => (
          <fieldset key={code} className="flex flex-col gap-3 rounded-lg border border-sky-100 p-4">
            <legend className="px-1 font-mono text-xs font-semibold text-sky-600">{code}</legend>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>
                Objective{' '}
                <span className="font-normal normal-case text-sky-400">
                  ({(objective[code] ?? '').length}/{OBJECTIVE_MAX_LENGTH})
                </span>
              </span>
              <input
                type="text"
                required
                maxLength={OBJECTIVE_MAX_LENGTH}
                value={objective[code] ?? ''}
                onChange={(e) => setObjective((prev) => ({ ...prev, [code]: e.target.value }))}
                placeholder="e.g. Server maintenance tonight"
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>
                Message{' '}
                <span className="font-normal normal-case text-sky-400">
                  ({(message[code] ?? '').length}/{MESSAGE_MAX_LENGTH})
                </span>
              </span>
              <textarea
                required
                rows={3}
                maxLength={MESSAGE_MAX_LENGTH}
                value={message[code] ?? ''}
                onChange={(e) => setMessage((prev) => ({ ...prev, [code]: e.target.value }))}
                placeholder="What should players know?"
                className={`${inputClass} resize-y`}
              />
            </label>
          </fieldset>
        ))}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? 'Sending...' : 'Send to all players'}
          </button>
        </div>
      </form>

      {/* History */}
      <div className="overflow-hidden rounded-xl border border-sky-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-6 py-3">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-800">Recent notifications</span>
          <button
            onClick={() => refetch()}
            className="rounded-lg bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700 transition hover:bg-sky-200 cursor-pointer"
          >
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="py-20 text-center text-sm font-medium text-sky-500">Loading notifications...</div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <span className="text-sm font-medium text-amber-700 bg-amber-50 px-3 py-1.5 rounded-md border border-amber-200">
              Failed to load notifications.
            </span>
            <button
              onClick={() => refetch()}
              className="rounded-lg bg-sky-100 px-4 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-200 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : notifications.length ? (
          <ul className="divide-y divide-sky-50">
            {notifications.map((notification) => (
              <li key={notification.id} className="flex flex-col gap-1.5 px-6 py-4 hover:bg-sky-50/40 transition">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">
                    {enumToString(NotificationType, notification.type)}
                  </span>
                  <span className="text-sm font-semibold text-sky-950">{getText(notification.objective, defaultCode)}</span>
                  <span className="ml-auto text-xs text-sky-500">{formatDate(notification.createdAt)}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm text-sky-700">{getText(notification.message, defaultCode)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-16 text-center text-sm font-medium text-sky-400">No notifications sent yet.</div>
        )}
      </div>
    </div>
  );
};