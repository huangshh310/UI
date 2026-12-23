"use client";

import { ArrowUp, Folder, Plug, Sparkles } from "lucide-react";
import type { FormEvent } from "react";
import type {
  AssistantOverviewQuickMode,
  AssistantOverviewScreenLabels,
} from "./assistant-overview-screen.types.js";
import {
  assistantOverviewComposerTrayClass,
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

const OverviewBrandHeading = ({ title, subtitle }: { title?: string; subtitle?: string }) => {
  if (!title && !subtitle) return null;
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      {title && (
        <div className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-foreground text-background"
          >
            <Sparkles className="size-3" />
          </span>
          <h2 className="m-0 text-[22px] leading-7 font-semibold tracking-[-0.02em] text-foreground">
            {title}
          </h2>
        </div>
      )}
      {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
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

const OverviewComposerTrayFooter = ({ periodLabel }: { periodLabel?: string }) => (
  <div className="flex min-h-[36px] items-center justify-between gap-2 px-3.5 py-1.5 text-[11.5px] text-muted-foreground">
    <span className="inline-flex items-center gap-1.5">
      <Folder className="size-3.5 text-signal" aria-hidden="true" />
      <span>在文件夹中协作</span>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <Plug className="size-3 text-muted-foreground" aria-hidden="true" />
      <span>{periodLabel ?? "已连接工作区应用"}</span>
    </span>
  </div>
);

export const AssistantOverviewHeader = (p: AssistantOverviewHeaderProps) => {
  const canSend = p.prompt.trim().length > 0;
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) p.onSubmit();
  };

  return (
    <header className="flex w-full flex-col items-center gap-6">
      <OverviewBrandHeading title={p.title} subtitle={p.subtitle} />
      <div className={assistantOverviewComposerTrayClass}>
        <form
          onSubmit={handleFormSubmit}
          data-slot="assistant-overview-quick-prompt"
          className={assistantOverviewQuickBarClass}
        >
          <input
            type="text"
            value={p.prompt}
            onChange={(event) => p.onPromptChange(event.target.value)}
            placeholder={p.placeholder}
            aria-label={p.labels.quickPromptLabel}
            className="box-border h-11 w-full border-0 bg-transparent px-4 pt-2 pb-1 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-1 pb-2.5">
            <OverviewQuickModeGroup
              modes={p.modes}
              activeModeId={p.activeModeId}
              label={p.labels.quickModesLabel}
              onSelectMode={p.onSelectMode}
            />
            <button
              type="submit"
              disabled={!canSend}
              aria-label={p.labels.quickSendAction}
              data-slot="assistant-overview-quick-send"
              className="box-border ml-auto inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-primary p-0 text-primary-foreground shadow-2xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground disabled:shadow-none"
            >
              <ArrowUp className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>
        <OverviewComposerTrayFooter periodLabel={p.periodLabel} />
      </div>
    </header>
  );
};
