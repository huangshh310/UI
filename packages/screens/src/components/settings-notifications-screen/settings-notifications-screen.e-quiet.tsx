"use client";

import { cn } from "@matt-ui/utils";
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

const QuietTimeSelectRow = ({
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
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <label htmlFor={selectId} className="text-[13px] font-medium text-foreground">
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

const QuietHoursSectionHeader = ({
  quietHours,
  labels,
}: {
  quietHours: SettingsNotificationsQuietHoursConfig;
  labels: SettingsNotificationsScreenLabels;
}) => (
  <div className="flex flex-col gap-0.5">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.quietHoursSectionTitle}</h2>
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
);

const QuietHoursToggleRow = ({
  enabled,
  labels,
  onToggle,
}: {
  enabled: boolean;
  labels: SettingsNotificationsScreenLabels;
  onToggle: () => void;
}) => (
  <div className="flex items-center justify-between gap-4 px-4 py-3.5">
    <div className="flex min-w-0 items-center gap-3">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
        <MoonStar className="size-4" aria-hidden="true" />
      </span>
      <span className="text-[13px] font-medium text-foreground">
        {labels.quietHoursToggleLabel}
      </span>
    </div>
    <NotificationsToggleSwitch
      checked={enabled}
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
  <div className="p-3">
    <div className="flex items-center justify-between gap-4 rounded-[10px] bg-secondary/45 px-3.5 py-2.5">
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
      className="flex min-w-0 flex-col gap-2.5"
    >
      <QuietHoursSectionHeader quietHours={quietHours} labels={labels} />
      <div className={cn(settingsNotificationsCardClass, "divide-y divide-border/50")}>
        <QuietHoursToggleRow
          enabled={quietHours.enabled}
          labels={labels}
          onToggle={() => onChangeQuietHours({ ...quietHours, enabled: !quietHours.enabled })}
        />
        <QuietTimeSelectRow
          label={labels.quietStartLabel}
          value={quietHours.startTime}
          disabled={!quietHours.enabled}
          options={startOptions}
          onChange={(startTime) => onChangeQuietHours({ ...quietHours, startTime })}
        />
        <QuietTimeSelectRow
          label={labels.quietEndLabel}
          value={quietHours.endTime}
          disabled={!quietHours.enabled}
          options={endOptions}
          onChange={(endTime) => onChangeQuietHours({ ...quietHours, endTime })}
        />
        <QuietUrgentBypassRow
          allowUrgent={Boolean(quietHours.allowUrgent)}
          labels={labels}
          onToggle={() =>
            onChangeQuietHours({ ...quietHours, allowUrgent: !quietHours.allowUrgent })
          }
        />
      </div>
    </section>
  );
};
