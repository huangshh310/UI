"use client";

import { cn } from "@matt-ui/utils";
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

const DigestSectionHeader = ({
  enabled,
  labels,
}: {
  enabled: boolean;
  labels: SettingsNotificationsScreenLabels;
}) => (
  <div className="flex flex-col gap-0.5">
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
);

const DigestToggleRow = ({
  enabled,
  timezone,
  labels,
  onToggle,
}: {
  enabled: boolean;
  timezone?: string;
  labels: SettingsNotificationsScreenLabels;
  onToggle: () => void;
}) => (
  <div className="flex items-center justify-between gap-4 px-4 py-3.5">
    <div className="flex min-w-0 items-center gap-3">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
        <BellRing className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13px] font-medium text-foreground">{labels.digestToggleLabel}</span>
        {timezone && (
          <span className="font-mono text-[11px] text-muted-foreground">
            {labels.digestTimezonePrefix(timezone)}
          </span>
        )}
      </div>
    </div>
    <NotificationsToggleSwitch
      checked={enabled}
      ariaLabel={labels.digestToggleLabel}
      onToggle={onToggle}
    />
  </div>
);

const DigestSaveControls = ({
  saved,
  labels,
  onSaveDigest,
}: {
  saved: boolean;
  labels: SettingsNotificationsScreenLabels;
  onSaveDigest: () => void;
}) => (
  <>
    {saved && (
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] font-medium leading-none text-success">
        <Check className="size-3" aria-hidden="true" />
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
  </>
);

const DigestTimeRow = ({
  digest,
  options,
  saved,
  labels,
  onChangeTime,
  onSaveDigest,
}: {
  digest: SettingsNotificationsDigestConfig;
  options: readonly string[];
  saved: boolean;
  labels: SettingsNotificationsScreenLabels;
  onChangeTime: (sendTime: string) => void;
  onSaveDigest: () => void;
}) => {
  const sendTimeId = useId();
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
      <div className="flex items-center gap-2">
        <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <label htmlFor={sendTimeId} className="text-[13px] font-medium text-foreground">
          {labels.digestTimeLabel}
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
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
        <DigestSaveControls saved={saved} labels={labels} onSaveDigest={onSaveDigest} />
      </div>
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
    <section data-slot="settings-notifications-digest" className="flex min-w-0 flex-col gap-2.5">
      <DigestSectionHeader enabled={digest.enabled} labels={labels} />
      <div className={cn(settingsNotificationsCardClass, "divide-y divide-border/50")}>
        <DigestToggleRow
          enabled={digest.enabled}
          timezone={digest.timezone}
          labels={labels}
          onToggle={() => onUpdateDigest({ ...digest, enabled: !digest.enabled })}
        />
        <DigestTimeRow
          digest={digest}
          options={options}
          saved={saved}
          labels={labels}
          onChangeTime={(sendTime) => onUpdateDigest({ ...digest, sendTime })}
          onSaveDigest={onSaveDigest}
        />
      </div>
    </section>
  );
};
