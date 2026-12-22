"use client";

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
      className="flex flex-wrap items-center gap-2"
    >
      {steps.map((step, index) => {
        const status = step.status ?? "upcoming";
        return (
          <div
            key={step.id}
            aria-current={status === "current" ? "step" : undefined}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs"
          >
            <span className={onboardingToneStepBadgeVariants({ status })} aria-hidden="true">
              {status === "completed" ? <Check className="size-3" /> : index + 1}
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
}: OnboardingToneHeaderProps) => (
  <header
    data-slot="onboarding-tone-header"
    className="flex flex-col gap-3 border-b border-border bg-card px-4 py-4 @[640px]:px-6"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <OnboardingToneStepBar steps={steps} labels={labels} />
      <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
        {labels.stepProgress(
          formatOnboardingToneNumber(stepNumber, formatValue),
          formatOnboardingToneNumber(totalSteps, formatValue),
        )}
      </span>
    </div>
    <div className="flex flex-col gap-1">
      <h2 className="m-0 text-lg font-semibold text-foreground">{title ?? labels.defaultTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{subtitle ?? labels.defaultSubtitle}</p>
    </div>
  </header>
);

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
    className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-3.5 @[640px]:px-6"
  >
    <button
      type="button"
      data-slot="onboarding-tone-back"
      onClick={onBack}
      className={onboardingToneSecondaryBtnClass}
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      {labels.backAction}
    </button>
    <div className="flex flex-wrap items-center gap-3">
      {errorMessage && (
        <span role="alert" className="text-xs font-medium text-destructive">
          {errorMessage}
        </span>
      )}
      <button
        type="button"
        data-slot="onboarding-tone-continue"
        onClick={onContinue}
        className={onboardingTonePrimaryBtnClass}
      >
        {labels.continueAction}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </footer>
);
