"use client";

import { BellRing, Check, Clock, Save } from "lucide-react";
import { useId } from "react";
import { ensureTimeOptionIncluded } from "./settings-notifications-screen.a-model.js";
import type {
  SettingsNotificationsDigestConfig,
  SettingsNotificationsScreenLabels,
} from "./settings-notifications-screen.types.js";
import {
  settingsNotificationsCardClass,
  settingsNotificationsPrimaryBtnClass,
  settingsNotificationsSelectClass,
  settingsNotificationsStatusBadgeVariants,
  settingsNotificationsSwitchThumbVariants,
  settingsNotificationsSwitchTrackVariants,
} from "./settings-notifications-screen.variants.js";

export const NotificationsToggleSwitch = ({
  checked,
  ariaLabel,
  onToggle,
}: {
  checked: boolean;
  ariaLabel: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={onToggle}
    className={settingsNotificationsSwitchTrackVariants({ checked })}
  >
    <span className={settingsNotificationsSwitchThumbVariants({ checked })} />
  </button>
);

const DigestCardHeader = ({
  enabled,
  labels,
  onToggle,
}: {
  enabled: boolean;
  labels: SettingsNotificationsScreenLabels;
  onToggle: () => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="flex min-w-0 items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <BellRing className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.digestSectionTitle}</h2>
          <span
            className={settingsNotificationsStatusBadgeVariants({
              tone: enabled ? "active" : "muted",
            })}
          >
            {enabled ? labels.digestEnabledBadge : labels.digestDisabledBadge}
          </span>
        </div>
        <p className="m-0 text-xs text-muted-foreground">{labels.digestSectionDescription}</p>
      </div>
    </div>
    <NotificationsToggleSwitch
      checked={enabled}
      ariaLabel={labels.digestToggleLabel}
      onToggle={onToggle}
    />
  </div>
);

const DigestTimeField = ({
  digest,
  options,
  labels,
  onChangeTime,
}: {
  digest: SettingsNotificationsDigestConfig;
  options: readonly string[];
  labels: SettingsNotificationsScreenLabels;
  onChangeTime: (sendTime: string) => void;
}) => {
  const sendTimeId = useId();
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1">
        <label htmlFor={sendTimeId} className="text-xs font-medium text-foreground">
          {labels.digestTimeLabel}
        </label>
        <div className="flex items-center gap-2">
          <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <select
            id={sendTimeId}
            value={digest.sendTime}
            disabled={!digest.enabled}
            onChange={(event) => onChangeTime(event.target.value)}
            className={settingsNotificationsSelectClass}
          >
            {options.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
        </div>
      </div>
      {digest.timezone && (
        <span className="pb-2 font-mono text-[11px] text-muted-foreground">
          {labels.digestTimezonePrefix(digest.timezone)}
        </span>
      )}
    </div>
  );
};

export interface SettingsNotificationsDigestCardProps {
  digest: SettingsNotificationsDigestConfig;
  timeOptions: readonly string[];
  saved: boolean;
  labels: SettingsNotificationsScreenLabels;
  onUpdateDigest: (next: SettingsNotificationsDigestConfig) => void;
  onSaveDigest: () => void;
}

export const SettingsNotificationsDigestCard = ({
  digest,
  timeOptions,
  saved,
  labels,
  onUpdateDigest,
  onSaveDigest,
}: SettingsNotificationsDigestCardProps) => {
  const options = ensureTimeOptionIncluded(timeOptions, digest.sendTime);

  return (
    <section data-slot="settings-notifications-digest" className={settingsNotificationsCardClass}>
      <DigestCardHeader
        enabled={digest.enabled}
        labels={labels}
        onToggle={() => onUpdateDigest({ ...digest, enabled: !digest.enabled })}
      />
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-border bg-background p-3">
        <DigestTimeField
          digest={digest}
          options={options}
          labels={labels}
          onChangeTime={(sendTime) => onUpdateDigest({ ...digest, sendTime })}
        />
        <div className="flex items-center gap-2.5">
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs text-success">
              <Check className="size-3.5" aria-hidden="true" />
              {labels.digestSavedHint}
            </span>
          )}
          <button
            type="button"
            data-slot="settings-notifications-save-digest"
            onClick={onSaveDigest}
            className={settingsNotificationsPrimaryBtnClass}
          >
            <Save className="size-3.5" aria-hidden="true" />
            {labels.digestSaveAction}
          </button>
        </div>
      </div>
    </section>
  );
};
