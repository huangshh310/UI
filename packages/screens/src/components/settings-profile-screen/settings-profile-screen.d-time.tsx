"use client";

import { Check } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import type {
  SettingsProfileScreenLabels,
  SettingsProfileTimePreferences,
  SettingsProfileTimePreferencesPayload,
  SettingsProfileTimezoneOption,
} from "./settings-profile-screen.types.js";
import {
  settingsProfileCardClass,
  settingsProfilePrimaryBtnClass,
  settingsProfileRowClass,
  settingsProfileSegmentBtnVariants,
  settingsProfileSelectClass,
} from "./settings-profile-screen.variants.js";

const ProfileSegmentField = <T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (next: T) => void;
}) => (
  <div className={settingsProfileRowClass}>
    <span className="text-xs font-medium text-foreground">{label}</span>
    <fieldset className="m-0 inline-flex h-7 w-full max-w-md items-center gap-0.5 rounded-lg border-0 bg-secondary/60 p-0.5">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={settingsProfileSegmentBtnVariants({ active: value === option.value })}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  </div>
);

const ProfileTimeHeader = ({ labels }: { labels: SettingsProfileScreenLabels }) => (
  <div className="flex flex-col gap-0.5">
    <h2 className="m-0 text-sm font-semibold text-foreground">{labels.timeSectionTitle}</h2>
    <p className="m-0 text-xs text-muted-foreground">{labels.timeSectionDescription}</p>
  </div>
);

const ProfileTimezoneSelectRow = ({
  timezone,
  options,
  labels,
  onChange,
}: {
  timezone: string;
  options: readonly SettingsProfileTimezoneOption[];
  labels: SettingsProfileScreenLabels;
  onChange: (next: string) => void;
}) => {
  const selectId = useId();
  return (
    <div className={settingsProfileRowClass}>
      <label htmlFor={selectId} className="text-xs font-medium text-foreground">
        {labels.timezoneFieldLabel}
      </label>
      <select
        id={selectId}
        value={timezone}
        onChange={(event) => onChange(event.target.value)}
        className={settingsProfileSelectClass}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.offset ? `${option.label} (${option.offset})` : option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const ProfileTimeFields = ({
  draft,
  options,
  labels,
  onPatch,
}: {
  draft: SettingsProfileTimePreferences;
  options: readonly SettingsProfileTimezoneOption[];
  labels: SettingsProfileScreenLabels;
  onPatch: (next: Partial<SettingsProfileTimePreferences>) => void;
}) => (
  <>
    <ProfileTimezoneSelectRow
      timezone={draft.timezone}
      options={options}
      labels={labels}
      onChange={(timezone) => onPatch({ timezone })}
    />
    <ProfileSegmentField
      label={labels.timeFormatFieldLabel}
      value={draft.timeFormat}
      options={[
        { value: "24h", label: labels.timeFormat24hLabel },
        { value: "12h", label: labels.timeFormat12hLabel },
      ]}
      onChange={(timeFormat) => onPatch({ timeFormat })}
    />
    <ProfileSegmentField
      label={labels.weekStartFieldLabel}
      value={draft.weekStart}
      options={[
        { value: "monday", label: labels.weekStartMondayLabel },
        { value: "sunday", label: labels.weekStartSundayLabel },
      ]}
      onChange={(weekStart) => onPatch({ weekStart })}
    />
  </>
);

const ProfileTimeFooter = ({
  saved,
  labels,
}: {
  saved: boolean;
  labels: SettingsProfileScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-4 py-3">
    <div className="min-h-4 text-xs">
      {saved && (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.timePreferencesSavedHint}
        </span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-profile-save-time"
      className={settingsProfilePrimaryBtnClass}
    >
      {labels.saveTimePreferencesAction}
    </button>
  </div>
);

export interface SettingsProfileTimeSectionProps {
  timePreferences?: SettingsProfileTimePreferences;
  timezoneOptions?: readonly SettingsProfileTimezoneOption[];
  labels: SettingsProfileScreenLabels;
  onSaveTimePreferences: (payload: SettingsProfileTimePreferencesPayload) => void;
}

export const SettingsProfileTimeSection = ({
  timePreferences,
  timezoneOptions,
  labels,
  onSaveTimePreferences,
}: SettingsProfileTimeSectionProps) => {
  const [draft, setDraft] = useState<SettingsProfileTimePreferences>({
    timezone: timePreferences?.timezone ?? "Asia/Shanghai",
    timeFormat: timePreferences?.timeFormat ?? "24h",
    weekStart: timePreferences?.weekStart ?? "monday",
  });
  const [saved, setSaved] = useState(false);

  if (!timePreferences) return null;
  const options = timezoneOptions?.length
    ? timezoneOptions
    : [{ value: timePreferences.timezone, label: timePreferences.timezone }];

  return (
    <section data-slot="settings-profile-time-section" className="flex min-w-0 flex-col gap-2.5">
      <ProfileTimeHeader labels={labels} />
      <form
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          onSaveTimePreferences(draft);
          setSaved(true);
        }}
        className={settingsProfileCardClass}
      >
        <div className="flex flex-col divide-y divide-border/50">
          <ProfileTimeFields
            draft={draft}
            options={options}
            labels={labels}
            onPatch={(next) => {
              setDraft((prev) => ({ ...prev, ...next }));
              setSaved(false);
            }}
          />
        </div>
        <ProfileTimeFooter saved={saved} labels={labels} />
      </form>
    </section>
  );
};
