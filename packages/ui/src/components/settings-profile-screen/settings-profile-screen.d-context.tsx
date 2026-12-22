"use client";

import { Check, Sparkles } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { formatSettingsProfileNumber } from "./settings-profile-screen.a-model.js";
import type {
  SettingsProfilePersonalContext,
  SettingsProfilePersonalContextPayload,
  SettingsProfileScreenLabels,
} from "./settings-profile-screen.types.js";
import {
  settingsProfileCardClass,
  settingsProfilePrimaryBtnClass,
  settingsProfileTextareaClass,
} from "./settings-profile-screen.variants.js";

const ProfileContextHeader = ({ labels }: { labels: SettingsProfileScreenLabels }) => (
  <div className="flex items-start gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
      <Sparkles className="size-4" aria-hidden="true" />
    </span>
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.contextSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.contextSectionDescription}</p>
    </div>
  </div>
);

const ProfileContextTextareaField = ({
  summary,
  maxLength,
  guidelines,
  labels,
  formatValue,
  onChange,
}: {
  summary: string;
  maxLength: number;
  guidelines?: string;
  labels: SettingsProfileScreenLabels;
  formatValue?: (value: number) => string;
  onChange: (value: string) => void;
}) => {
  const textareaId = useId();
  const countText = labels.contextCharCount(
    formatSettingsProfileNumber(summary.length, formatValue),
    formatSettingsProfileNumber(maxLength, formatValue),
  );

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={textareaId} className="text-xs font-medium text-foreground">
          {labels.contextFieldLabel}
        </label>
        <span className="font-mono text-[11px] text-muted-foreground">{countText}</span>
      </div>
      <textarea
        id={textareaId}
        rows={4}
        maxLength={maxLength}
        value={summary}
        placeholder={labels.contextFieldPlaceholder}
        onChange={(event) => onChange(event.target.value)}
        className={settingsProfileTextareaClass}
      />
      {guidelines && <p className="m-0 text-[11px] text-muted-foreground">{guidelines}</p>}
    </div>
  );
};

const ProfileContextFooter = ({
  saved,
  idleHint,
  labels,
}: {
  saved: boolean;
  idleHint?: string;
  labels: SettingsProfileScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
    <div className="min-h-4 text-xs text-muted-foreground">
      {saved ? (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.personalContextSavedHint}
        </span>
      ) : (
        idleHint && <span>{idleHint}</span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-profile-save-context"
      className={settingsProfilePrimaryBtnClass}
    >
      {labels.savePersonalContextAction}
    </button>
  </div>
);

export interface SettingsProfileContextSectionProps {
  personalContext?: SettingsProfilePersonalContext;
  labels: SettingsProfileScreenLabels;
  formatValue?: (value: number) => string;
  onSavePersonalContext: (payload: SettingsProfilePersonalContextPayload) => void;
}

export const SettingsProfileContextSection = ({
  personalContext,
  labels,
  formatValue,
  onSavePersonalContext,
}: SettingsProfileContextSectionProps) => {
  const [summary, setSummary] = useState(personalContext?.summary ?? "");
  const [saved, setSaved] = useState(false);

  if (!personalContext) return null;
  const idleHint = personalContext.updatedAt
    ? labels.contextUpdatedPrefix(personalContext.updatedAt)
    : undefined;

  return (
    <section data-slot="settings-profile-context-section" className={settingsProfileCardClass}>
      <ProfileContextHeader labels={labels} />
      <form
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          onSavePersonalContext({ summary: summary.trim() });
          setSaved(true);
        }}
        className="flex flex-col gap-3"
      >
        <ProfileContextTextareaField
          summary={summary}
          maxLength={personalContext.maxLength ?? 1500}
          guidelines={personalContext.guidelines}
          labels={labels}
          formatValue={formatValue}
          onChange={(value) => {
            setSummary(value);
            setSaved(false);
          }}
        />
        <ProfileContextFooter saved={saved} idleHint={idleHint} labels={labels} />
      </form>
    </section>
  );
};
