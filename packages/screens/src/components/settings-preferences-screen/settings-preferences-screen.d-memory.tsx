"use client";

import { cn } from "@matt-ui/utils";
import { Check, ExternalLink, RotateCcw, Save, Trash2 } from "lucide-react";
import { useId } from "react";
import {
  formatSettingsPreferencesNumber,
  isSafeSettingsPreferencesHref,
} from "./settings-preferences-screen.a-model.js";
import type {
  SettingsPreferencesMemoryItem,
  SettingsPreferencesScreenLabels,
} from "./settings-preferences-screen.types.js";
import {
  settingsPreferencesCardClass,
  settingsPreferencesDangerGhostBtnClass,
  settingsPreferencesPrimaryBtnClass,
  settingsPreferencesSecondaryBtnClass,
} from "./settings-preferences-screen.variants.js";

export interface SettingsPreferencesInstructionsSectionProps {
  value: string;
  dirty: boolean;
  saved: boolean;
  maxLength: number;
  updatedAt?: string;
  labels: SettingsPreferencesScreenLabels;
  formatValue?: (value: number) => string;
  onChange: (value: string) => void;
  onSave: () => void;
  onReset: () => void;
}

const PrefInstructionsFooter = ({
  dirty,
  saved,
  updatedAt,
  labels,
  onReset,
  onSave,
}: {
  dirty: boolean;
  saved: boolean;
  updatedAt?: string;
  labels: SettingsPreferencesScreenLabels;
  onReset: () => void;
  onSave: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      {saved && !dirty ? (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.instructionsSavedHint}
        </span>
      ) : (
        updatedAt && <span>{updatedAt}</span>
      )}
    </div>
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={!dirty}
        onClick={onReset}
        className={settingsPreferencesSecondaryBtnClass}
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        {labels.resetInstructionsAction}
      </button>
      <button
        type="button"
        data-slot="settings-preferences-save-instructions"
        onClick={onSave}
        className={settingsPreferencesPrimaryBtnClass}
      >
        <Save className="size-3.5" aria-hidden="true" />
        {labels.saveInstructionsAction}
      </button>
    </div>
  </div>
);

const PrefInstructionsHeader = ({
  textareaId,
  countText,
  labels,
}: {
  textareaId: string;
  countText: string;
  labels: SettingsPreferencesScreenLabels;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="flex flex-col gap-0.5">
      <label htmlFor={textareaId} className="text-sm font-semibold text-foreground">
        {labels.instructionsSectionTitle}
      </label>
      <p className="m-0 text-xs text-muted-foreground">{labels.instructionsSectionDescription}</p>
    </div>
    <span className="font-mono text-[11px] text-muted-foreground">{countText}</span>
  </div>
);

export const SettingsPreferencesInstructionsSection = ({
  value,
  dirty,
  saved,
  maxLength,
  updatedAt,
  labels,
  formatValue,
  onChange,
  onSave,
  onReset,
}: SettingsPreferencesInstructionsSectionProps) => {
  const textareaId = useId();
  const countText = labels.instructionsCount(
    formatSettingsPreferencesNumber(value.length, formatValue),
    formatSettingsPreferencesNumber(maxLength, formatValue),
  );

  return (
    <section
      data-slot="settings-preferences-instructions-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <PrefInstructionsHeader textareaId={textareaId} countText={countText} labels={labels} />
      <div className={cn(settingsPreferencesCardClass, "gap-3 p-4")}>
        <textarea
          id={textareaId}
          rows={4}
          maxLength={maxLength}
          value={value}
          aria-label={labels.instructionsAriaLabel}
          placeholder={labels.instructionsPlaceholder}
          onChange={(event) => onChange(event.target.value)}
          className="box-border min-h-24 w-full resize-y rounded-lg border-0 bg-card p-3 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
        <PrefInstructionsFooter
          dirty={dirty}
          saved={saved}
          updatedAt={updatedAt}
          labels={labels}
          onReset={onReset}
          onSave={onSave}
        />
      </div>
    </section>
  );
};

const SettingsPreferencesMemoryRow = ({
  item,
  labels,
  onDelete,
}: {
  item: SettingsPreferencesMemoryItem;
  labels: SettingsPreferencesScreenLabels;
  onDelete: () => void;
}) => {
  const safeHref = isSafeSettingsPreferencesHref(item.sourceHref) ? item.sourceHref : undefined;

  return (
    <li
      data-slot="settings-preferences-memory-item"
      data-memory-id={item.id}
      className="flex items-start justify-between gap-4 px-4 py-3.5"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="m-0 text-xs leading-relaxed text-foreground">{item.content}</p>
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          {item.category && (
            <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-medium leading-none text-foreground">
              {item.category}
            </span>
          )}
          {item.updatedAt && <span>{item.updatedAt}</span>}
          {item.source && !safeHref && <span>{item.source}</span>}
          {safeHref && (
            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-info underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span>{item.source ?? labels.memorySourceLinkLabel}</span>
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
      <button
        type="button"
        aria-label={labels.deleteMemoryLabel(item.content)}
        onClick={onDelete}
        className="box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
      </button>
    </li>
  );
};

const PrefMemoriesHeader = ({
  count,
  labels,
  formatValue,
  onClearMemories,
}: {
  count: number;
  labels: SettingsPreferencesScreenLabels;
  formatValue?: (value: number) => string;
  onClearMemories: () => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="flex flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.memoriesSectionTitle}</h2>
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-muted-foreground">
          {labels.memoriesCount(formatSettingsPreferencesNumber(count, formatValue))}
        </span>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{labels.memoriesSectionDescription}</p>
    </div>
    {count > 0 && (
      <button
        type="button"
        data-slot="settings-preferences-clear-memories"
        onClick={onClearMemories}
        className={settingsPreferencesDangerGhostBtnClass}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        {labels.clearMemoriesAction}
      </button>
    )}
  </div>
);

export interface SettingsPreferencesMemoriesSectionProps {
  memories: readonly SettingsPreferencesMemoryItem[];
  labels: SettingsPreferencesScreenLabels;
  formatValue?: (value: number) => string;
  onDeleteMemory: (memoryId: string) => void;
  onClearMemories: () => void;
}

export const SettingsPreferencesMemoriesSection = ({
  memories,
  labels,
  formatValue,
  onDeleteMemory,
  onClearMemories,
}: SettingsPreferencesMemoriesSectionProps) => (
  <section
    data-slot="settings-preferences-memories-section"
    className="flex min-w-0 flex-col gap-2.5"
  >
    <PrefMemoriesHeader
      count={memories.length}
      labels={labels}
      formatValue={formatValue}
      onClearMemories={onClearMemories}
    />
    <div className={settingsPreferencesCardClass}>
      {memories.length === 0 ? (
        <div className="p-3">
          <div className="rounded-[10px] bg-secondary/45 px-4 py-4 text-center">
            <p className="m-0 text-xs font-medium text-foreground">{labels.memoriesEmptyTitle}</p>
            <p className="m-0 mt-1 text-xs text-muted-foreground">
              {labels.memoriesEmptyDescription}
            </p>
          </div>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {memories.map((item) => (
            <SettingsPreferencesMemoryRow
              key={item.id}
              item={item}
              labels={labels}
              onDelete={() => onDeleteMemory(item.id)}
            />
          ))}
        </ul>
      )}
    </div>
  </section>
);
