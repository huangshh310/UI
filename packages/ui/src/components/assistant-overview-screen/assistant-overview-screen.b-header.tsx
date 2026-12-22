"use client";

import { ArrowUp, Calendar, Sparkles } from "lucide-react";
import type { FormEvent } from "react";
import type {
  AssistantOverviewQuickMode,
  AssistantOverviewScreenLabels,
} from "./assistant-overview-screen.types.js";
import {
  assistantOverviewModeButtonVariants,
  assistantOverviewQuickBarClass,
} from "./assistant-overview-screen.variants.js";

export interface AssistantOverviewHeaderProps {
  title?: string;
  subtitle?: string;
  periodLabel?: string;
  prompt: string;
  placeholder: string;
  modes: readonly AssistantOverviewQuickMode[];
  activeModeId: string;
  labels: AssistantOverviewScreenLabels;
  onPromptChange: (value: string) => void;
  onSelectMode: (modeId: string) => void;
  onSubmit: () => void;
}

const OverviewTitleRow = ({
  title,
  subtitle,
  periodLabel,
}: {
  title?: string;
  subtitle?: string;
  periodLabel?: string;
}) => {
  if (!title && !subtitle && !periodLabel) return null;
  return (
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0">
        {title && <h2 className="m-0 text-lg font-semibold text-foreground">{title}</h2>}
        {subtitle && <p className="m-0 mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {periodLabel && (
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground">
          <Calendar className="size-3.5" aria-hidden="true" />
          <span>{periodLabel}</span>
        </span>
      )}
    </div>
  );
};

const OverviewQuickModeGroup = ({
  modes,
  activeModeId,
  label,
  onSelectMode,
}: {
  modes: readonly AssistantOverviewQuickMode[];
  activeModeId: string;
  label: string;
  onSelectMode: (id: string) => void;
}) => {
  if (modes.length === 0) return null;
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">{label}</legend>
      {modes.map((mode) => (
        <button
          key={mode.id}
          type="button"
          aria-pressed={activeModeId === mode.id}
          onClick={() => onSelectMode(mode.id)}
          className={assistantOverviewModeButtonVariants({ active: activeModeId === mode.id })}
        >
          {mode.label}
        </button>
      ))}
    </fieldset>
  );
};

export const AssistantOverviewHeader = (p: AssistantOverviewHeaderProps) => {
  const canSend = p.prompt.trim().length > 0;
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) p.onSubmit();
  };

  return (
    <header className="flex flex-col gap-3">
      <OverviewTitleRow title={p.title} subtitle={p.subtitle} periodLabel={p.periodLabel} />
      <form
        onSubmit={handleFormSubmit}
        data-slot="assistant-overview-quick-prompt"
        className={assistantOverviewQuickBarClass}
      >
        <Sparkles className="size-4 shrink-0 text-info" aria-hidden="true" />
        <input
          type="text"
          value={p.prompt}
          onChange={(event) => p.onPromptChange(event.target.value)}
          placeholder={p.placeholder}
          aria-label={p.labels.quickPromptLabel}
          className="box-border min-w-44 flex-1 border-0 bg-transparent py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <OverviewQuickModeGroup
          modes={p.modes}
          activeModeId={p.activeModeId}
          label={p.labels.quickModesLabel}
          onSelectMode={p.onSelectMode}
        />
        <button
          type="submit"
          disabled={!canSend}
          data-slot="assistant-overview-quick-send"
          className="box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
        >
          <span>{p.labels.quickSendAction}</span>
          <ArrowUp className="size-3.5" aria-hidden="true" />
        </button>
      </form>
    </header>
  );
};
