"use client";

import { cn } from "@matt-ui/utils";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useId } from "react";
import { formatOnboardingToneNumber } from "./onboarding-tone-screen.a-model.js";
import type {
  OnboardingToneScreenLabels,
  OnboardingToneStep,
} from "./onboarding-tone-screen.types.js";
import {
  onboardingTonePrimaryBtnClass,
  onboardingToneSecondaryBtnClass,
  onboardingToneStepBadgeVariants,
} from "./onboarding-tone-screen.variants.js";

export interface OnboardingToneHeaderProps {
  title?: string;
  subtitle?: string;
  stepNumber: number;
  totalSteps: number;
  steps: readonly OnboardingToneStep[];
  labels: OnboardingToneScreenLabels;
  formatValue?: (value: number) => string;
}

const OnboardingToneStepBar = ({
  steps,
  labels,
}: {
  steps: readonly OnboardingToneStep[];
  labels: OnboardingToneScreenLabels;
}) => {
  const navId = useId();
  if (steps.length === 0) return null;

  return (
    <nav
      aria-label={`${labels.stepsNavLabel} (${navId})`}
      data-slot="onboarding-tone-steps"
      className="flex flex-wrap items-center gap-1.5"
    >
      {steps.map((step, index) => {
        const status = step.status ?? "upcoming";
        return (
          <div
            key={step.id}
            aria-current={status === "current" ? "step" : undefined}
            className="inline-flex items-center gap-1.5 rounded-[5px] bg-secondary/60 px-2 py-0.5 text-[11px]"
          >
            <span className={onboardingToneStepBadgeVariants({ status })} aria-hidden="true">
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

export const OnboardingToneHeader = ({
  title,
  subtitle,
  stepNumber,
  totalSteps,
  steps,
  labels,
  formatValue,
}: OnboardingToneHeaderProps) => {
  const safeTotal = Math.max(1, totalSteps);
  const progressPercent = Math.min(100, Math.max(8, Math.round((stepNumber / safeTotal) * 100)));

  return (
    <header data-slot="onboarding-tone-header" className="flex flex-col gap-3">
      <div aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div
          style={{ width: `${progressPercent}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex shrink-0 items-center rounded-[5px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
          {labels.stepProgress(
            formatOnboardingToneNumber(stepNumber, formatValue),
            formatOnboardingToneNumber(totalSteps, formatValue),
          )}
        </span>
        <OnboardingToneStepBar steps={steps} labels={labels} />
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">
          {title ?? labels.defaultTitle}
        </h2>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {subtitle ?? labels.defaultSubtitle}
        </p>
      </div>
    </header>
  );
};

export interface OnboardingToneFooterProps {
  errorMessage: string;
  labels: OnboardingToneScreenLabels;
  onBack?: () => void;
  onContinue: () => void;
}

export const OnboardingToneFooter = ({
  errorMessage,
  labels,
  onBack,
  onContinue,
}: OnboardingToneFooterProps) => (
  <footer
    data-slot="onboarding-tone-footer"
    className="mt-auto flex flex-col gap-2.5 border-t border-border/60 pt-4"
  >
    {errorMessage && (
      <span
        role="alert"
        className="rounded-lg bg-destructive/12 px-3 py-1.5 text-xs font-medium text-destructive"
      >
        {errorMessage}
      </span>
    )}
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        data-slot="onboarding-tone-back"
        onClick={onBack}
        className={cn(onboardingToneSecondaryBtnClass, "h-10")}
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {labels.backAction}
      </button>
      <button
        type="button"
        data-slot="onboarding-tone-continue"
        onClick={onContinue}
        className={cn(onboardingTonePrimaryBtnClass, "flex-1")}
      >
        {labels.continueAction}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </footer>
);
