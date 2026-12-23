"use client";

import { cn } from "@matt-ui/utils";
import { AlertTriangle, ArrowLeft, CheckCircle2, Rocket, ShieldCheck, XCircle } from "lucide-react";
import {
  formatOnboardingReadyNumber,
  type OnboardingReadyCheckStats,
} from "./onboarding-ready-screen.a-model.js";
import type {
  OnboardingReadyCheckItem,
  OnboardingReadyScreenLabels,
  OnboardingReadySectionId,
} from "./onboarding-ready-screen.types.js";
import {
  onboardingReadyCheckItemVariants,
  onboardingReadyEditBtnClass,
  onboardingReadyPrimaryBtnClass,
  onboardingReadySecondaryBtnClass,
  onboardingReadyStatusPillVariants,
} from "./onboarding-ready-screen.variants.js";

const ReadyCheckIcon = ({ status }: { status: OnboardingReadyCheckItem["status"] }) => {
  if (status === "passed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "warning") {
    return <AlertTriangle className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  return <XCircle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
};

const resolveSummaryPill = (
  stats: OnboardingReadyCheckStats,
  labels: OnboardingReadyScreenLabels,
): { tone: "success" | "warning" | "destructive"; text: string } => {
  if (stats.failed > 0) return { tone: "destructive", text: labels.readinessFailedBadge };
  if (stats.warnings > 0) return { tone: "warning", text: labels.readinessWarningBadge };
  return { tone: "success", text: labels.readinessPassedBadge };
};

const ReadyCheckRow = ({
  item,
  labels,
  onEditSection,
}: {
  item: OnboardingReadyCheckItem;
  labels: OnboardingReadyScreenLabels;
  onEditSection?: (sectionId: OnboardingReadySectionId) => void;
}) => (
  <li
    data-slot="onboarding-ready-check-item"
    className={onboardingReadyCheckItemVariants({ status: item.status })}
  >
    <div className="flex min-w-0 items-center gap-2">
      <ReadyCheckIcon status={item.status} />
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{item.label}</span>
        {item.detail && (
          <span className="truncate text-[11px] text-muted-foreground">{item.detail}</span>
        )}
      </div>
    </div>
    {item.status !== "passed" && item.sectionId && (
      <button
        type="button"
        onClick={() => onEditSection?.(item.sectionId!)}
        className={onboardingReadyEditBtnClass}
      >
        {labels.readinessFixAction}
      </button>
    )}
  </li>
);

export interface OnboardingReadyCheckBarProps {
  checks: readonly OnboardingReadyCheckItem[];
  stats: OnboardingReadyCheckStats;
  labels: OnboardingReadyScreenLabels;
  formatValue?: (value: number) => string;
  onEditSection?: (sectionId: OnboardingReadySectionId) => void;
}

export const OnboardingReadyCheckBar = ({
  checks,
  stats,
  labels,
  formatValue,
  onEditSection,
}: OnboardingReadyCheckBarProps) => {
  const pill = resolveSummaryPill(stats, labels);

  return (
    <section data-slot="onboarding-ready-check-bar" className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 shrink-0 text-foreground" aria-hidden="true" />
          <h2 className="m-0 text-xs font-semibold text-foreground">{labels.readinessBarTitle}</h2>
          <span className={onboardingReadyStatusPillVariants({ tone: pill.tone })}>
            {pill.text}
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          {labels.readinessBarProgress(
            formatOnboardingReadyNumber(stats.passed, formatValue),
            formatOnboardingReadyNumber(stats.total, formatValue),
          )}
        </span>
      </div>
      <progress
        value={stats.percent}
        max={100}
        aria-label={labels.readinessBarTitle}
        className="sr-only"
      />
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          style={{ width: `${stats.percent}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none"
        />
      </div>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {checks.map((item) => (
          <ReadyCheckRow key={item.id} item={item} labels={labels} onEditSection={onEditSection} />
        ))}
      </ul>
    </section>
  );
};

export interface OnboardingReadyLaunchFooterProps {
  hasBlockingFailure: boolean;
  launched: boolean;
  labels: OnboardingReadyScreenLabels;
  onBack?: () => void;
  onLaunch: () => void;
}

export const OnboardingReadyLaunchFooter = ({
  hasBlockingFailure,
  launched,
  labels,
  onBack,
  onLaunch,
}: OnboardingReadyLaunchFooterProps) => (
  <footer
    data-slot="onboarding-ready-footer"
    className="mt-auto flex flex-col gap-2.5 border-t border-border/60 pt-4"
  >
    {launched && (
      <output className="inline-flex w-fit items-center gap-1.5 rounded-[5px] bg-success/12 px-2.5 py-1 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        {labels.launchedAssistantHint}
      </output>
    )}
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        data-slot="onboarding-ready-back"
        onClick={onBack}
        className={onboardingReadySecondaryBtnClass}
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {labels.backAction}
      </button>
      <button
        type="button"
        disabled={hasBlockingFailure}
        data-slot="onboarding-ready-launch"
        onClick={onLaunch}
        className={cn(onboardingReadyPrimaryBtnClass, "flex-1")}
      >
        <Rocket className="size-4" aria-hidden="true" />
        {labels.launchAssistantAction}
      </button>
    </div>
  </footer>
);
