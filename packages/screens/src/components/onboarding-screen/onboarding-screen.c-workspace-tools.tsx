"use client";

import { Building2, Plug } from "lucide-react";
import { useId } from "react";
import { formatOnboardingNumber, getOnboardingToolMonogram } from "./onboarding-screen.a-model.js";
import type {
  OnboardingScreenLabels,
  OnboardingTeamSizeOption,
  OnboardingToolItem,
  OnboardingWorkspaceDraft,
} from "./onboarding-screen.types.js";
import {
  onboardingInputClass,
  onboardingOptionCardVariants,
  onboardingPrimaryBtnClass,
  onboardingSwitchVariants,
} from "./onboarding-screen.variants.js";

export interface OnboardingWorkspaceStepProps {
  draft: OnboardingWorkspaceDraft;
  teamSizes: readonly OnboardingTeamSizeOption[];
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onChangeDraft: (next: OnboardingWorkspaceDraft) => void;
  onSubmit: () => void;
}

const OnboardingWorkspaceFields = ({
  draft,
  errorMessage,
  labels,
  onChangeDraft,
}: {
  draft: OnboardingWorkspaceDraft;
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onChangeDraft: (next: OnboardingWorkspaceDraft) => void;
}) => {
  const nameId = useId();
  const domainId = useId();

  return (
    <div className="grid grid-cols-1 gap-4 @[600px]:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={nameId} className="text-xs font-medium text-foreground">
          {labels.workspaceNameLabel}
        </label>
        <input
          id={nameId}
          type="text"
          value={draft.name}
          onChange={(event) => onChangeDraft({ ...draft, name: event.target.value })}
          placeholder={labels.workspaceNamePlaceholder}
          aria-invalid={errorMessage ? true : undefined}
          className={onboardingInputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={domainId} className="text-xs font-medium text-foreground">
          {labels.workspaceDomainLabel}
        </label>
        <input
          id={domainId}
          type="text"
          value={draft.domain ?? ""}
          onChange={(event) => onChangeDraft({ ...draft, domain: event.target.value })}
          placeholder={labels.workspaceDomainPlaceholder}
          className={onboardingInputClass}
        />
      </div>
    </div>
  );
};

const OnboardingTeamSizeFieldset = ({
  teamSizes,
  selectedId,
  label,
  onSelect,
}: {
  teamSizes: readonly OnboardingTeamSizeOption[];
  selectedId: string;
  label: string;
  onSelect: (id: string) => void;
}) => (
  <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
    <legend className="mb-1 text-xs font-medium text-foreground">{label}</legend>
    <div className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-2">
      {teamSizes.map((option) => {
        const selected = selectedId === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(option.id)}
            className={onboardingOptionCardVariants({ selected })}
          >
            <span className="text-xs font-semibold text-foreground">{option.label}</span>
            {option.hint && (
              <span className="text-[11px] text-muted-foreground">{option.hint}</span>
            )}
          </button>
        );
      })}
    </div>
  </fieldset>
);

const OnboardingWorkspaceHeader = ({ labels }: { labels: OnboardingScreenLabels }) => (
  <div className="flex flex-col gap-1">
    <div className="flex items-center gap-2">
      <span className="inline-flex size-7 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
        <Building2 className="size-3.5" aria-hidden="true" />
      </span>
      <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
        {labels.workspaceHeading}
      </h2>
    </div>
    <p className="m-0 text-xs text-muted-foreground">{labels.workspaceDescription}</p>
  </div>
);

export const OnboardingWorkspaceStep = ({
  draft,
  teamSizes,
  errorMessage,
  labels,
  onChangeDraft,
  onSubmit,
}: OnboardingWorkspaceStepProps) => (
  <form
    data-slot="onboarding-step-workspace"
    onSubmit={(event) => {
      event.preventDefault();
      onSubmit();
    }}
    className="flex flex-col gap-5"
  >
    <OnboardingWorkspaceHeader labels={labels} />
    <OnboardingWorkspaceFields
      draft={draft}
      errorMessage={errorMessage}
      labels={labels}
      onChangeDraft={onChangeDraft}
    />
    <OnboardingTeamSizeFieldset
      teamSizes={teamSizes}
      selectedId={draft.teamSize}
      label={labels.teamSizeLabel}
      onSelect={(teamSize) => onChangeDraft({ ...draft, teamSize })}
    />
    {errorMessage && (
      <p
        role="alert"
        className="m-0 rounded-lg bg-destructive/12 px-3 py-2 text-xs text-destructive"
      >
        {errorMessage}
      </p>
    )}
    <div className="flex items-center justify-start">
      <button type="submit" className={onboardingPrimaryBtnClass}>
        {labels.saveWorkspaceAction}
      </button>
    </div>
  </form>
);

export interface OnboardingToolsStepProps {
  tools: readonly OnboardingToolItem[];
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
  onToggleTool: (tool: OnboardingToolItem) => void;
}

const OnboardingToolRow = ({
  tool,
  labels,
  onToggle,
}: {
  tool: OnboardingToolItem;
  labels: OnboardingScreenLabels;
  onToggle: (tool: OnboardingToolItem) => void;
}) => (
  <li
    data-tool-id={tool.id}
    className="box-border flex items-center justify-between gap-3 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="flex min-w-0 items-start gap-3">
      <span
        aria-hidden="true"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary/70 font-mono text-[11px] font-semibold text-foreground"
      >
        {getOnboardingToolMonogram(tool)}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-foreground">{tool.name}</span>
          {tool.category && (
            <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10.5px] text-muted-foreground">
              {tool.category}
            </span>
          )}
          {tool.recommended && (
            <span className="rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10.5px] font-medium text-success">
              {labels.toolRecommendedBadge}
            </span>
          )}
        </div>
        <p className="m-0 mt-1 text-xs text-muted-foreground">{tool.description}</p>
      </div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={tool.enabled}
      aria-label={`${tool.name} ${tool.enabled ? labels.toolEnabledLabel : labels.toolDisabledLabel}`}
      onClick={() => onToggle(tool)}
      className={onboardingSwitchVariants({ checked: tool.enabled })}
    >
      <span className="size-4 rounded-full bg-card shadow-xs" aria-hidden="true" />
    </button>
  </li>
);

export const OnboardingToolsStep = ({
  tools,
  labels,
  formatValue,
  onToggleTool,
}: OnboardingToolsStepProps) => {
  const enabledCount = tools.filter((tool) => tool.enabled).length;

  return (
    <section data-slot="onboarding-step-tools" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
              <Plug className="size-3.5" aria-hidden="true" />
            </span>
            <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
              {labels.toolsHeading}
            </h2>
          </div>
          <p className="m-0 text-xs text-muted-foreground">{labels.toolsDescription}</p>
        </div>
        <span
          data-slot="onboarding-tools-summary"
          className="rounded-[5px] bg-success/12 px-2 py-0.5 font-mono text-[11px] font-medium text-success tabular-nums"
        >
          {labels.toolsEnabledSummary(
            formatOnboardingNumber(enabledCount, formatValue),
            formatOnboardingNumber(tools.length, formatValue),
          )}
        </span>
      </div>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {tools.map((tool) => (
          <OnboardingToolRow key={tool.id} tool={tool} labels={labels} onToggle={onToggleTool} />
        ))}
      </ul>
    </section>
  );
};
