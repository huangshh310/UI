"use client";

import { Check, Sparkles } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { formatSettingsGeneralNumber } from "./settings-general-screen.a-model.js";
import type {
  SettingsGeneralAssistantContext,
  SettingsGeneralContextPayload,
  SettingsGeneralScreenLabels,
} from "./settings-general-screen.types.js";
import {
  settingsGeneralCardClass,
  settingsGeneralPrimaryBtnClass,
  settingsGeneralTextareaClass,
} from "./settings-general-screen.variants.js";

const GeneralContextHeader = ({ labels }: { labels: SettingsGeneralScreenLabels }) => (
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

const GeneralContextField = ({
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
  labels: SettingsGeneralScreenLabels;
  formatValue?: (value: number) => string;
  onChange: (value: string) => void;
}) => {
  const textareaId = useId();
  const countText = labels.contextCharCount(
    formatSettingsGeneralNumber(summary.length, formatValue),
    formatSettingsGeneralNumber(maxLength, formatValue),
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
        rows={5}
        maxLength={maxLength}
        value={summary}
        placeholder={labels.contextFieldPlaceholder}
        onChange={(event) => onChange(event.target.value)}
        className={settingsGeneralTextareaClass}
      />
      {guidelines && <p className="m-0 text-[11px] text-muted-foreground">{guidelines}</p>}
    </div>
  );
};

const GeneralContextFooter = ({
  saved,
  updatedAt,
  labels,
}: {
  saved: boolean;
  updatedAt?: string;
  labels: SettingsGeneralScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
    <div className="min-h-4 text-xs text-muted-foreground">
      {saved ? (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.contextSavedHint}
        </span>
      ) : (
        updatedAt && <span>{labels.contextUpdatedPrefix(updatedAt)}</span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-general-save-context"
      className={settingsGeneralPrimaryBtnClass}
    >
      {labels.saveContextAction}
    </button>
  </div>
);

export interface SettingsGeneralContextSectionProps {
  assistantContext?: SettingsGeneralAssistantContext;
  labels: SettingsGeneralScreenLabels;
  formatValue?: (value: number) => string;
  onSaveContext: (payload: SettingsGeneralContextPayload) => void;
}

export const SettingsGeneralContextSection = ({
  assistantContext,
  labels,
  formatValue,
  onSaveContext,
}: SettingsGeneralContextSectionProps) => {
  const [summary, setSummary] = useState(assistantContext?.summary ?? "");
  const [saved, setSaved] = useState(false);

  if (!assistantContext) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSaveContext({ summary: summary.trim() });
    setSaved(true);
  };

  return (
    <section data-slot="settings-general-context-section" className={settingsGeneralCardClass}>
      <GeneralContextHeader labels={labels} />
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <GeneralContextField
          summary={summary}
          maxLength={assistantContext.maxLength ?? 2000}
          guidelines={assistantContext.guidelines}
          labels={labels}
          formatValue={formatValue}
          onChange={(value) => {
            setSummary(value);
            setSaved(false);
          }}
        />
        <GeneralContextFooter
          saved={saved}
          updatedAt={assistantContext.updatedAt}
          labels={labels}
        />
      </form>
    </section>
  );
};
