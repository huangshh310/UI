"use client";

import { MoonStar } from "lucide-react";
import { useId } from "react";
import { ensureTimeOptionIncluded } from "./settings-notifications-screen.a-model.js";
import { NotificationsToggleSwitch } from "./settings-notifications-screen.c-digest.js";
import type {
  SettingsNotificationsQuietHoursConfig,
  SettingsNotificationsScreenLabels,
} from "./settings-notifications-screen.types.js";
import {
  settingsNotificationsCardClass,
  settingsNotificationsSelectClass,
  settingsNotificationsStatusBadgeVariants,
} from "./settings-notifications-screen.variants.js";

const QuietTimeSelectField = ({
  label,
  value,
  disabled,
  options,
  onChange,
}: {
  label: string;
  value: string;
  disabled: boolean;
  options: readonly string[];
  onChange: (value: string) => void;
}) => {
  const selectId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={selectId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <select
        id={selectId}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={settingsNotificationsSelectClass}
      >
        {options.map((time) => (
          <option key={time} value={time}>
            {time}
          </option>
        ))}
      </select>
    </div>
  );
};

const QuietHoursCardHeader = ({
  quietHours,
  labels,
  onToggle,
}: {
  quietHours: SettingsNotificationsQuietHoursConfig;
  labels: SettingsNotificationsScreenLabels;
  onToggle: () => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="flex min-w-0 items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <MoonStar className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-sm font-semibold text-foreground">
            {labels.quietHoursSectionTitle}
          </h2>
          <span
            className={settingsNotificationsStatusBadgeVariants({
              tone: quietHours.enabled ? "warning" : "muted",
            })}
          >
            {quietHours.enabled
              ? labels.quietActiveBadge(quietHours.startTime, quietHours.endTime)
              : labels.quietInactiveBadge}
          </span>
        </div>
        <p className="m-0 text-xs text-muted-foreground">{labels.quietHoursSectionDescription}</p>
      </div>
    </div>
    <NotificationsToggleSwitch
      checked={quietHours.enabled}
      ariaLabel={labels.quietHoursToggleLabel}
      onToggle={onToggle}
    />
  </div>
);

const QuietUrgentBypassRow = ({
  allowUrgent,
  labels,
  onToggle,
}: {
  allowUrgent: boolean;
  labels: SettingsNotificationsScreenLabels;
  onToggle: () => void;
}) => (
  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2.5">
    <div className="min-w-0">
      <p className="m-0 text-xs font-medium text-foreground">{labels.quietUrgentToggleLabel}</p>
      <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">
        {labels.quietUrgentDescription}
      </p>
    </div>
    <NotificationsToggleSwitch
      checked={allowUrgent}
      ariaLabel={labels.quietUrgentToggleLabel}
      onToggle={onToggle}
    />
  </div>
);

export interface SettingsNotificationsQuietHoursCardProps {
  quietHours: SettingsNotificationsQuietHoursConfig;
  timeOptions: readonly string[];
  labels: SettingsNotificationsScreenLabels;
  onChangeQuietHours: (next: SettingsNotificationsQuietHoursConfig) => void;
}

export const SettingsNotificationsQuietHoursCard = ({
  quietHours,
  timeOptions,
  labels,
  onChangeQuietHours,
}: SettingsNotificationsQuietHoursCardProps) => {
  const startOptions = ensureTimeOptionIncluded(timeOptions, quietHours.startTime);
  const endOptions = ensureTimeOptionIncluded(timeOptions, quietHours.endTime);

  return (
    <section
      data-slot="settings-notifications-quiet-hours"
      className={settingsNotificationsCardClass}
    >
      <QuietHoursCardHeader
        quietHours={quietHours}
        labels={labels}
        onToggle={() => onChangeQuietHours({ ...quietHours, enabled: !quietHours.enabled })}
      />
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-background p-3 @[560px]:grid-cols-2">
        <QuietTimeSelectField
          label={labels.quietStartLabel}
          value={quietHours.startTime}
          disabled={!quietHours.enabled}
          options={startOptions}
          onChange={(startTime) => onChangeQuietHours({ ...quietHours, startTime })}
        />
        <QuietTimeSelectField
          label={labels.quietEndLabel}
          value={quietHours.endTime}
          disabled={!quietHours.enabled}
          options={endOptions}
          onChange={(endTime) => onChangeQuietHours({ ...quietHours, endTime })}
        />
      </div>
      <QuietUrgentBypassRow
        allowUrgent={Boolean(quietHours.allowUrgent)}
        labels={labels}
        onToggle={() => onChangeQuietHours({ ...quietHours, allowUrgent: !quietHours.allowUrgent })}
      />
    </section>
  );
};
