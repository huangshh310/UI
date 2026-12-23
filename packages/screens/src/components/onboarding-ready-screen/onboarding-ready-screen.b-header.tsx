"use client";

import { Check, CheckCircle2 } from "lucide-react";
import { useId } from "react";
import { formatOnboardingReadyNumber } from "./onboarding-ready-screen.a-model.js";
import type {
  OnboardingReadyScreenLabels,
  OnboardingReadyStep,
} from "./onboarding-ready-screen.types.js";
import {
  onboardingReadyStatusPillVariants,
  onboardingReadyStepBadgeVariants,
} from "./onboarding-ready-screen.variants.js";

const ReadyStepNav = ({
  steps,
  labels,
}: {
  steps: readonly OnboardingReadyStep[];
  labels: OnboardingReadyScreenLabels;
}) => {
  const navId = useId();
  if (steps.length === 0) return null;

  return (
    <nav
      aria-label={`${labels.stepsNavLabel} (${navId})`}
      data-slot="onboarding-ready-steps"
      className="flex flex-wrap items-center gap-1.5"
    >
      {steps.map((step, index) => {
        const status = step.status ?? "completed";
        return (
          <div
            key={step.id}
            aria-current={status === "current" ? "step" : undefined}
            className="inline-flex items-center gap-1.5 rounded-[5px] bg-secondary/60 px-2 py-0.5 text-[11px]"
          >
            <span className={onboardingReadyStepBadgeVariants({ status })} aria-hidden="true">
              {status === "completed" ? <Check className="size-2.5" /> : index + 1}
            </span>
            <span
              className={
                status === "upcoming" ? "text-muted-foreground" : "font-medium text-foreground"
              }
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </nav>
  );
};

export interface OnboardingReadyHeaderProps {
  title?: string;
  subtitle?: string;
  stepNumber: number;
  totalSteps: number;
  steps: readonly OnboardingReadyStep[];
  allPassed: boolean;
  labels: OnboardingReadyScreenLabels;
  formatValue?: (value: number) => string;
}

export const OnboardingReadyHeader = ({
  title,
  subtitle,
  stepNumber,
  totalSteps,
  steps,
  allPassed,
  labels,
  formatValue,
}: OnboardingReadyHeaderProps) => {
  const safeTotal = Math.max(1, totalSteps);
  const progressPercent = Math.min(100, Math.max(8, Math.round((stepNumber / safeTotal) * 100)));

  return (
    <header data-slot="onboarding-ready-header" className="flex flex-col gap-3">
      <div aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div
          style={{ width: `${progressPercent}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex shrink-0 items-center rounded-[5px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
          {labels.stepProgress(
            formatOnboardingReadyNumber(stepNumber, formatValue),
            formatOnboardingReadyNumber(totalSteps, formatValue),
          )}
        </span>
        <ReadyStepNav steps={steps} labels={labels} />
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">
            {title ?? labels.defaultTitle}
          </h2>
          <span
            className={onboardingReadyStatusPillVariants({
              tone: allPassed ? "success" : "warning",
            })}
          >
            <CheckCircle2 className="size-3" aria-hidden="true" />
            {allPassed ? labels.readyStatusBadge : labels.readinessWarningBadge}
          </span>
        </div>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {subtitle ?? labels.defaultSubtitle}
        </p>
      </div>
    </header>
  );
};
