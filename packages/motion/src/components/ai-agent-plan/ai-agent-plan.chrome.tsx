"use client";

import { cn } from "@matt-ui/utils";
import { Play, RefreshCw, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { AiAgentPlanLabels, AiAgentPlanVariant } from "./ai-agent-plan.types.js";
import {
  PLAN_ADVANCE_BTN,
  PLAN_FOCUS_RING,
  PLAN_FOOTER_PADDING,
  PLAN_HEADER_PADDING,
  PLAN_RESET_BTN,
} from "./ai-agent-plan.variants.js";

const PlanProgressBar = ({
  label,
  pct,
  finished,
  reduced,
}: {
  label: string;
  pct: number;
  finished: boolean;
  reduced: boolean | null;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    role="progressbar"
    aria-label={label}
    aria-valuenow={pct}
    aria-valuemin={0}
    aria-valuemax={100}
    className="h-0.5 w-full overflow-hidden rounded-full bg-muted"
  >
    <motion.div
      initial={false}
      animate={{ width: `${pct}%` }}
      transition={{ duration: reduced ? 0 : 0.3, ease: "easeOut" }}
      className={cn(
        "h-full rounded-full transition-colors",
        finished ? "bg-success" : "bg-foreground",
      )}
    />
  </div>
);

const PlanHeaderActions = ({
  showProgress,
  summary,
  finished,
  refreshLabel,
  refreshing,
  onRefresh,
}: {
  showProgress: boolean;
  summary: string;
  finished: boolean;
  refreshLabel: string;
  refreshing: boolean;
  onRefresh?: () => void;
}) => (
  <div className="flex shrink-0 items-center gap-2">
    {showProgress && (
      <span
        className={cn(
          "font-mono text-[11px] font-medium tabular-nums",
          finished ? "text-success" : "text-muted-foreground",
        )}
      >
        {summary}
      </span>
    )}
    {onRefresh && (
      <button
        type="button"
        aria-label={refreshLabel}
        disabled={refreshing}
        onClick={onRefresh}
        className={cn(
          "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-solid border-border/80 bg-background p-0 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50",
          PLAN_FOCUS_RING,
        )}
      >
        <RefreshCw aria-hidden="true" className={cn("size-3", refreshing && "animate-spin")} />
      </button>
    )}
  </div>
);

export interface PlanHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  variant: AiAgentPlanVariant;
  showProgress: boolean;
  refreshing: boolean;
  done: number;
  total: number;
  pct: number;
  finished: boolean;
  reduced: boolean | null;
  labels: AiAgentPlanLabels;
  onRefresh?: () => void;
}

export const PlanHeader = (p: PlanHeaderProps) => (
  <div
    data-slot="ai-agent-plan-header"
    className={cn("flex flex-col gap-2.5", PLAN_HEADER_PADDING[p.variant])}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-[13px] font-medium tracking-tight text-foreground">
          {p.title}
        </span>
        {p.subtitle && (
          <span className="truncate font-mono text-[11px] text-muted-foreground">{p.subtitle}</span>
        )}
      </div>
      <PlanHeaderActions
        showProgress={p.showProgress}
        summary={p.labels.progressSummary(p.done, p.total, p.pct)}
        finished={p.finished}
        refreshLabel={p.labels.refresh}
        refreshing={p.refreshing}
        onRefresh={p.onRefresh}
      />
    </div>
    {p.showProgress && (
      <PlanProgressBar
        label={typeof p.title === "string" ? p.title : p.labels.progressAriaLabel}
        pct={p.pct}
        finished={p.finished}
        reduced={p.reduced}
      />
    )}
  </div>
);

export interface PlanFooterProps {
  variant: AiAgentPlanVariant;
  finished: boolean;
  labels: AiAgentPlanLabels;
  onReset?: () => void;
  onAdvance?: () => void;
}

export const PlanFooter = ({ variant, finished, labels, onReset, onAdvance }: PlanFooterProps) => {
  const showReset = finished && Boolean(onReset);
  const showAdvance = !finished && Boolean(onAdvance);
  if (!showReset && !showAdvance) return null;
  return (
    <div
      data-slot="ai-agent-plan-footer"
      className={cn(
        "flex items-center justify-between gap-3 border-t border-solid border-border/75",
        PLAN_FOOTER_PADDING[variant],
      )}
    >
      <span className="text-xs text-muted-foreground">
        {finished ? labels.footerFinished : labels.footerRunning}
      </span>
      {showReset && (
        <button type="button" onClick={onReset} className={PLAN_RESET_BTN}>
          <RotateCcw aria-hidden="true" className="size-3.5" />
          <span>{labels.reset}</span>
        </button>
      )}
      {showAdvance && (
        <button type="button" onClick={onAdvance} className={PLAN_ADVANCE_BTN}>
          <Play aria-hidden="true" className="size-3.5" />
          <span>{labels.advance}</span>
        </button>
      )}
    </div>
  );
};
