"use client";

import { cn } from "@matt-ui/utils";
import { AlertCircle, Check, Loader2, Minus } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { AiAgentPlanVariant, AiPlanStep, AiPlanStepStatus } from "./ai-agent-plan.types.js";
import { PLAN_FOCUS_RING, PLAN_GLYPH_TONE, PLAN_ROW_TONE } from "./ai-agent-plan.variants.js";

const StepGlyph = ({ status, reduced }: { status: AiPlanStepStatus; reduced: boolean | null }) => {
  const iconMap: Record<AiPlanStepStatus, ReactNode> = {
    completed: <Check aria-hidden="true" className="size-3 stroke-[2.25]" />,
    running: (
      <Loader2 aria-hidden="true" className="size-3 animate-spin motion-reduce:animate-none" />
    ),
    pending: <span aria-hidden="true" className="size-1.5 rounded-full bg-border" />,
    failed: <AlertCircle aria-hidden="true" className="size-3" />,
    skipped: <Minus aria-hidden="true" className="size-3" />,
  };
  return (
    <motion.span
      key={status}
      initial={reduced ? false : { scale: 0.88, opacity: 0.7 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.16, ease: "easeOut" }}
      className={cn(
        "relative z-10 mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full transition-colors",
        PLAN_GLYPH_TONE[status],
      )}
    >
      {iconMap[status]}
    </motion.span>
  );
};

const StepMetaTags = ({
  tool,
  duration,
  formatValue,
}: {
  tool?: string;
  duration?: string | number;
  formatValue: (ms: number) => string;
}) => {
  const durationText = typeof duration === "number" ? formatValue(duration) : duration;
  return (
    <div className="flex shrink-0 items-center gap-2 pt-0.5">
      {tool && (
        <span className="rounded-md bg-muted/65 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
          {tool}
        </span>
      )}
      {durationText && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {durationText}
        </span>
      )}
    </div>
  );
};

const stepTitleClass = (status: AiPlanStepStatus) =>
  cn(
    "truncate text-[13px] leading-snug tracking-tight",
    status === "running" ? "font-medium text-foreground" : "font-normal",
    status === "pending" || status === "skipped" ? "text-muted-foreground" : "text-foreground",
    status === "skipped" && "line-through",
  );

interface StepRowBodyProps {
  step: AiPlanStep;
  compact: boolean;
  selectable: boolean;
  selected: boolean;
  formatValue: (ms: number) => string;
  onSelect?: (step: AiPlanStep) => void;
}

const StepRowBody = ({
  step,
  compact,
  selectable,
  selected,
  formatValue,
  onSelect,
}: StepRowBodyProps) => {
  const inner = (
    <>
      <div className="flex min-w-0 flex-col gap-0.5 pt-0.5 text-left">
        <span className={stepTitleClass(step.status)}>{step.title}</span>
        {step.detail && !compact && (
          <span className="text-xs leading-relaxed text-muted-foreground">{step.detail}</span>
        )}
      </div>
      <StepMetaTags tool={step.tool} duration={step.duration} formatValue={formatValue} />
    </>
  );
  if (!selectable) {
    return <div className="flex min-w-0 flex-1 items-start justify-between gap-3">{inner}</div>;
  }
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect?.(step)}
      className={cn(
        "flex min-w-0 flex-1 cursor-pointer items-start justify-between gap-3 rounded-lg border-0 bg-transparent p-0 font-sans",
        PLAN_FOCUS_RING,
      )}
    >
      {inner}
    </button>
  );
};

const TimelineStepItem = ({
  step,
  isLast,
  reduced,
  selectable,
  selected,
  formatValue,
  onSelect,
}: StepRowBodyProps & { isLast: boolean; reduced: boolean | null }) => (
  <li
    data-slot="ai-agent-plan-step"
    data-status={step.status}
    data-selected={selected || undefined}
    className="flex gap-3"
  >
    <div className="flex w-5 shrink-0 flex-col items-center">
      <StepGlyph status={step.status} reduced={reduced} />
      {!isLast && <span aria-hidden="true" className="my-1 w-px flex-1 bg-border/80" />}
    </div>
    <div className={cn("min-w-0 flex-1", !isLast && "pb-3.5")}>
      <StepRowBody
        step={step}
        compact={false}
        selectable={selectable}
        selected={selected}
        formatValue={formatValue}
        onSelect={onSelect}
      />
    </div>
  </li>
);

const ListStepItem = ({
  step,
  compact,
  reduced,
  selectable,
  selected,
  formatValue,
  onSelect,
}: StepRowBodyProps & { reduced: boolean | null }) => (
  <li
    data-slot="ai-agent-plan-step"
    data-status={step.status}
    data-selected={selected || undefined}
    className={cn(
      "flex items-start gap-2.5 transition-colors duration-(--ui-duration-fast)",
      compact ? "px-3.5 py-2" : "px-4 py-2.5",
      PLAN_ROW_TONE[step.status],
      selected && "bg-secondary/80",
    )}
  >
    <StepGlyph status={step.status} reduced={reduced} />
    <StepRowBody
      step={step}
      compact={compact}
      selectable={selectable}
      selected={selected}
      formatValue={formatValue}
      onSelect={onSelect}
    />
  </li>
);

export interface PlanStepListProps {
  steps: readonly AiPlanStep[];
  variant: AiAgentPlanVariant;
  reduced: boolean | null;
  selectedStepId?: string;
  selectable: boolean;
  formatValue: (ms: number) => string;
  onSelect?: (step: AiPlanStep) => void;
}

export const PlanStepList = (p: PlanStepListProps) => {
  if (p.variant === "timeline") {
    return (
      <ol data-slot="ai-agent-plan-list" className="m-0 flex list-none flex-col p-0 pt-1">
        {p.steps.map((step, idx) => (
          <TimelineStepItem
            key={step.id}
            step={step}
            isLast={idx === p.steps.length - 1}
            compact={false}
            reduced={p.reduced}
            selectable={p.selectable}
            selected={p.selectedStepId === step.id}
            formatValue={p.formatValue}
            onSelect={p.onSelect}
          />
        ))}
      </ol>
    );
  }
  return (
    <ol
      data-slot="ai-agent-plan-list"
      className="m-0 flex list-none flex-col divide-y divide-border/70 border-t border-solid border-border/70 p-0"
    >
      {p.steps.map((step) => (
        <ListStepItem
          key={step.id}
          step={step}
          compact={p.variant === "compact"}
          reduced={p.reduced}
          selectable={p.selectable}
          selected={p.selectedStepId === step.id}
          formatValue={p.formatValue}
          onSelect={p.onSelect}
        />
      ))}
    </ol>
  );
};
