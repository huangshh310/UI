"use client";

import { Bot, CheckCircle2 } from "lucide-react";
import { useId } from "react";
import type {
  OnboardingAgentDraft,
  OnboardingAgentRoleOption,
  OnboardingScreenLabels,
} from "./onboarding-screen.types.js";
import {
  onboardingInputClass,
  onboardingOptionCardVariants,
  onboardingPrimaryBtnClass,
  onboardingTextareaClass,
} from "./onboarding-screen.variants.js";

export interface OnboardingAgentStepProps {
  draft: OnboardingAgentDraft;
  roles: readonly OnboardingAgentRoleOption[];
  agentCreated: boolean;
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onChangeDraft: (next: OnboardingAgentDraft) => void;
  onCreateAgent: () => void;
}

const OnboardingAgentHeader = ({
  agentCreated,
  labels,
}: {
  agentCreated: boolean;
  labels: OnboardingScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
          <Bot className="size-3.5" aria-hidden="true" />
        </span>
        <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
          {labels.agentHeading}
        </h2>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{labels.agentDescription}</p>
    </div>
    {agentCreated && (
      <span
        data-slot="onboarding-agent-created"
        className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success"
      >
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        <span>{labels.agentCreatedBadge}</span>
      </span>
    )}
  </div>
);

const OnboardingAgentRoleFieldset = ({
  roles,
  selectedRole,
  label,
  onSelect,
}: {
  roles: readonly OnboardingAgentRoleOption[];
  selectedRole: string;
  label: string;
  onSelect: (roleLabel: string) => void;
}) => (
  <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
    <legend className="mb-1 text-xs font-medium text-foreground">{label}</legend>
    <div className="grid grid-cols-1 gap-2.5 @[560px]:grid-cols-3">
      {roles.map((option) => {
        const selected = selectedRole === option.label;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(option.label)}
            className={onboardingOptionCardVariants({ selected })}
          >
            <span className="text-xs font-semibold text-foreground">{option.label}</span>
            {option.description && (
              <span className="text-[11px] text-muted-foreground">{option.description}</span>
            )}
          </button>
        );
      })}
    </div>
  </fieldset>
);

const OnboardingAgentTextFields = ({
  draft,
  errorMessage,
  labels,
  onChangeDraft,
}: {
  draft: OnboardingAgentDraft;
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onChangeDraft: (next: OnboardingAgentDraft) => void;
}) => {
  const nameId = useId();
  const instructionsId = useId();
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={nameId} className="text-xs font-medium text-foreground">
          {labels.agentNameLabel}
        </label>
        <input
          id={nameId}
          type="text"
          value={draft.name}
          onChange={(event) => onChangeDraft({ ...draft, name: event.target.value })}
          placeholder={labels.agentNamePlaceholder}
          aria-invalid={errorMessage ? true : undefined}
          className={onboardingInputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={instructionsId} className="text-xs font-medium text-foreground">
          {labels.agentInstructionsLabel}
        </label>
        <textarea
          id={instructionsId}
          rows={3}
          value={draft.instructions ?? ""}
          onChange={(event) => onChangeDraft({ ...draft, instructions: event.target.value })}
          placeholder={labels.agentInstructionsPlaceholder}
          className={onboardingTextareaClass}
        />
      </div>
    </>
  );
};

export const OnboardingAgentStep = ({
  draft,
  roles,
  agentCreated,
  errorMessage,
  labels,
  onChangeDraft,
  onCreateAgent,
}: OnboardingAgentStepProps) => (
  <form
    data-slot="onboarding-step-agent"
    onSubmit={(event) => {
      event.preventDefault();
      onCreateAgent();
    }}
    className="flex flex-col gap-4"
  >
    <OnboardingAgentHeader agentCreated={agentCreated} labels={labels} />
    <OnboardingAgentRoleFieldset
      roles={roles}
      selectedRole={draft.role}
      label={labels.agentRoleLabel}
      onSelect={(role) => onChangeDraft({ ...draft, role })}
    />
    <OnboardingAgentTextFields
      draft={draft}
      errorMessage={errorMessage}
      labels={labels}
      onChangeDraft={onChangeDraft}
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
        {labels.createAgentAction}
      </button>
    </div>
  </form>
);
