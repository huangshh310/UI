"use client";

import { Check, Circle } from "lucide-react";
import { useId } from "react";
import { formatOnboardingNumber } from "./onboarding-screen.a-model.js";
import type {
  OnboardingChecklistItem,
  OnboardingScreenLabels,
  OnboardingStepId,
  OnboardingStepItem,
} from "./onboarding-screen.types.js";
import {
  onboardingStepBadgeVariants,
  onboardingStepNavVariants,
} from "./onboarding-screen.variants.js";

export interface OnboardingRailProps {
  title?: string;
  subtitle?: string;
  steps: readonly OnboardingStepItem[];
  checklist: readonly OnboardingChecklistItem[];
  activeStep: OnboardingStepId;
  completedStepSet: ReadonlySet<OnboardingStepId>;
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: OnboardingStepId) => void;
}

const OnboardingStepNavItem = ({
  step,
  index,
  isActive,
  isCompleted,
  formatValue,
  onSelectStep,
}: {
  step: OnboardingStepItem;
  index: number;
  isActive: boolean;
  isCompleted: boolean;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: OnboardingStepId) => void;
}) => {
  const state = isActive ? "active" : isCompleted ? "completed" : "pending";
  return (
    <button
      type="button"
      data-step-id={step.id}
      aria-current={isActive ? "step" : undefined}
      onClick={() => onSelectStep(step.id)}
      className={onboardingStepNavVariants({ state })}
    >
      <span className={onboardingStepBadgeVariants({ state })} aria-hidden="true">
        {isCompleted ? (
          <Check className="size-3" />
        ) : (
          formatOnboardingNumber(index + 1, formatValue)
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-medium">{step.title}</span>
        {step.description && (
          <span className="mt-0.5 hidden truncate text-[11px] text-muted-foreground @[820px]:block">
            {step.description}
          </span>
        )}
      </span>
    </button>
  );
};

const OnboardingStepNavList = ({
  steps,
  activeStep,
  completedStepSet,
  labels,
  formatValue,
  onSelectStep,
}: {
  steps: readonly OnboardingStepItem[];
  activeStep: OnboardingStepId;
  completedStepSet: ReadonlySet<OnboardingStepId>;
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: OnboardingStepId) => void;
}) => {
  const navId = useId();
  return (
    <nav
      aria-label={`${labels.stepsNavLabel} (${navId})`}
      data-slot="onboarding-step-nav"
      className="grid grid-cols-2 gap-1.5 @[820px]:grid-cols-1"
    >
      {steps.map((step, index) => (
        <OnboardingStepNavItem
          key={step.id}
          step={step}
          index={index}
          isActive={step.id === activeStep}
          isCompleted={completedStepSet.has(step.id)}
          formatValue={formatValue}
          onSelectStep={onSelectStep}
        />
      ))}
    </nav>
  );
};

const OnboardingChecklistRow = ({
  item,
  done,
  onSelectStep,
}: {
  item: OnboardingChecklistItem;
  done: boolean;
  onSelectStep: (stepId: OnboardingStepId) => void;
}) => (
  <li>
    <button
      type="button"
      data-checklist-step={item.stepId}
      data-completed={done ? "true" : "false"}
      onClick={() => onSelectStep(item.stepId)}
      className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-1.5 py-1 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      {done ? (
        <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-success/12 text-success">
          <Check className="size-2.5" aria-hidden="true" />
        </span>
      ) : (
        <Circle className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      )}
      <span
        className={
          done ? "truncate text-muted-foreground line-through" : "truncate text-foreground"
        }
      >
        {item.label}
      </span>
    </button>
  </li>
);

const OnboardingChecklistProgress = ({
  doneCount,
  totalCount,
  labels,
  formatValue,
}: {
  doneCount: number;
  totalCount: number;
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.checklistHeading}</h2>
        <span
          data-slot="onboarding-checklist-progress"
          className="font-mono text-[11px] font-medium text-muted-foreground"
        >
          {labels.checklistProgress(
            formatOnboardingNumber(doneCount, formatValue),
            formatOnboardingNumber(totalCount, formatValue),
          )}
        </span>
      </div>
      <progress
        value={percent}
        max={100}
        aria-label={labels.checklistHeading}
        className="sr-only"
      />
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-(--ui-duration-fast)"
          style={{ width: `${percent}%` }}
        />
      </div>
    </>
  );
};

const OnboardingChecklistCard = ({
  checklist,
  completedStepSet,
  labels,
  formatValue,
  onSelectStep,
}: {
  checklist: readonly OnboardingChecklistItem[];
  completedStepSet: ReadonlySet<OnboardingStepId>;
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: OnboardingStepId) => void;
}) => {
  const checklistId = useId();
  const doneCount = checklist.filter((item) => completedStepSet.has(item.stepId)).length;
  return (
    <section
      data-slot="onboarding-checklist"
      aria-label={`${labels.checklistHeading} (${checklistId})`}
      className="box-border flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3.5"
    >
      <OnboardingChecklistProgress
        doneCount={doneCount}
        totalCount={checklist.length}
        labels={labels}
        formatValue={formatValue}
      />
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {checklist.map((item) => (
          <OnboardingChecklistRow
            key={item.id}
            item={item}
            done={completedStepSet.has(item.stepId)}
            onSelectStep={onSelectStep}
          />
        ))}
      </ul>
    </section>
  );
};

export const OnboardingRail = (p: OnboardingRailProps) => (
  <div
    data-slot="onboarding-rail"
    className="box-border flex shrink-0 flex-col gap-4 border-b border-border bg-muted p-4 @[820px]:w-72 @[820px]:border-r @[820px]:border-b-0 @[820px]:p-5"
  >
    <header className="flex flex-col gap-1">
      <h2 className="m-0 text-base font-semibold text-foreground">
        {p.title ?? p.labels.defaultTitle}
      </h2>
      {p.subtitle && <p className="m-0 text-xs text-muted-foreground">{p.subtitle}</p>}
    </header>
    <OnboardingStepNavList
      steps={p.steps}
      activeStep={p.activeStep}
      completedStepSet={p.completedStepSet}
      labels={p.labels}
      formatValue={p.formatValue}
      onSelectStep={p.onSelectStep}
    />
    <OnboardingChecklistCard
      checklist={p.checklist}
      completedStepSet={p.completedStepSet}
      labels={p.labels}
      formatValue={p.formatValue}
      onSelectStep={p.onSelectStep}
    />
  </div>
);
