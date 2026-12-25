"use client";

import { DataState, type DataStatus } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ChevronDown, Loader2, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { ReasoningShimmerSpan } from "./ai-reasoning.b-primitives.js";
import type {
  AiReasoningBaseProps,
  AiReasoningLabels,
  AiReasoningPhase,
  AiReasoningStep,
  AiReasoningVariant,
} from "./ai-reasoning.types.js";
import { REASONING_COLLAPSE_TRANSITION, REASONING_FOCUS_RING } from "./ai-reasoning.variants.js";

const StepRail = ({ isActiveStep, isLast }: { isActiveStep: boolean; isLast: boolean }) => (
  <div className="flex w-4 shrink-0 flex-col items-center">
    <span
      aria-hidden="true"
      className={cn(
        "mt-1.5 size-1.5 shrink-0 rounded-full",
        isActiveStep
          ? "bg-signal"
          : "border border-solid border-muted-foreground/45 bg-card dark:border-white/30",
      )}
    />
    {!isLast && (
      <span aria-hidden="true" className="my-1 w-px flex-1 bg-border/80 dark:bg-white/10" />
    )}
  </div>
);

interface TimelineStepItemProps {
  step: AiReasoningStep;
  idx: number;
  isActiveStep: boolean;
  isLast: boolean;
  reduced: boolean;
}

const TimelineStepItem = ({ step, idx, isActiveStep, isLast, reduced }: TimelineStepItemProps) => (
  <motion.li
    initial={reduced ? false : { opacity: 0, y: 2 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduced ? 0 : 0.16, delay: reduced ? 0 : idx * 0.035 }}
    className="flex gap-2.5"
  >
    <StepRail isActiveStep={isActiveStep} isLast={isLast} />
    <div className={cn("flex min-w-0 flex-1 flex-col gap-0.5", !isLast && "pb-3")}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-[13px] font-medium text-foreground">{step.title}</span>
          {step.tag && (
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{step.tag}</span>
          )}
        </div>
        {step.duration && (
          <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
            {step.duration}
          </span>
        )}
      </div>
      {step.detail && (
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{step.detail}</p>
      )}
    </div>
  </motion.li>
);

const StepList = ({
  steps,
  phase,
  reduced,
}: {
  steps: readonly AiReasoningStep[];
  phase: AiReasoningPhase;
  reduced: boolean;
}) => (
  <ol data-slot="ai-reasoning-steps" className="m-0 flex list-none flex-col p-0">
    {steps.map((step, idx) => (
      <TimelineStepItem
        key={step.id}
        step={step}
        idx={idx}
        isActiveStep={phase === "thinking" && idx === steps.length - 1}
        isLast={idx === steps.length - 1}
        reduced={reduced}
      />
    ))}
  </ol>
);

const StepTimeline = ({
  regionId,
  variant,
  reduced,
  children,
}: {
  regionId: string;
  variant: AiReasoningVariant;
  reduced: boolean;
  children: ReactNode;
}) => (
  <motion.div
    key="reasoning-timeline"
    id={regionId}
    data-slot="ai-reasoning-timeline"
    initial={reduced ? false : { opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: "auto" }}
    exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
    transition={reduced ? { duration: 0 } : REASONING_COLLAPSE_TRANSITION}
    className="overflow-hidden"
  >
    <div className={cn(variant === "inline" ? "pt-1.5 pb-1 pl-2" : "px-4 pt-1 pb-3.5")}>
      {children}
    </div>
  </motion.div>
);

const ReasoningStatusIcon = ({ phase }: { phase: AiReasoningPhase }) => (
  <span className="inline-flex size-4 shrink-0 items-center justify-center">
    {phase === "thinking" ? (
      <Loader2
        aria-hidden="true"
        className="size-3.5 animate-spin text-signal motion-reduce:animate-none"
      />
    ) : (
      <Sparkles aria-hidden="true" className="size-3.5 text-muted-foreground" />
    )}
  </span>
);

export interface ReasoningHeaderProps {
  phase: AiReasoningPhase;
  variant: AiReasoningVariant;
  heading: ReactNode;
  meta: string;
  tokens?: string;
  expanded: boolean;
  regionId: string;
  preview?: string;
  reduced: boolean;
  onToggle: () => void;
}

export const ReasoningHeader = (p: ReasoningHeaderProps) => (
  <button
    type="button"
    aria-expanded={p.expanded}
    aria-controls={p.expanded ? p.regionId : undefined}
    data-slot="ai-reasoning-trigger"
    onClick={p.onToggle}
    className={cn(
      "flex w-full cursor-pointer flex-col gap-0.5 border border-solid border-transparent bg-transparent text-left transition-colors duration-(--ui-duration-fast)",
      REASONING_FOCUS_RING,
      p.variant === "inline"
        ? "rounded-lg px-2 py-1.5 hover:bg-muted/60 dark:hover:bg-white/[0.05]"
        : "px-4 py-3 hover:bg-muted/40 dark:hover:bg-white/[0.03]",
    )}
  >
    <div className="flex w-full items-center justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <ReasoningStatusIcon phase={p.phase} />
        <ReasoningShimmerSpan
          text={p.heading}
          active={p.phase === "thinking"}
          reduced={p.reduced}
          className="text-[13px] font-medium tracking-tight text-foreground"
        />
        {p.meta && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{p.meta}</span>
        )}
        {p.tokens && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {p.tokens}
          </span>
        )}
      </div>
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          p.expanded && "rotate-180",
        )}
      />
    </div>
    {!p.expanded && p.preview && (
      <span className="truncate pl-6 text-xs text-muted-foreground">{p.preview}</span>
    )}
  </button>
);

export function ReasoningBody({
  props,
  status,
  settled,
  phase,
  variant,
  regionId,
  expanded,
  reduced,
  labels,
}: {
  props: AiReasoningBaseProps;
  status: DataStatus;
  settled: readonly AiReasoningStep[] | undefined;
  phase: AiReasoningPhase;
  variant: AiReasoningVariant;
  regionId: string;
  expanded: boolean;
  reduced: boolean;
  labels: AiReasoningLabels;
}) {
  return (
    <AnimatePresence initial={false}>
      {expanded && (
        <StepTimeline regionId={regionId} variant={variant} reduced={reduced}>
          <DataState
            status={status}
            error={props.error}
            onRetry={props.onRetry}
            loadingState={props.loadingState}
            emptyState={props.emptyState}
            errorState={props.errorState}
            labels={labels}
            skeletonRows={3}
          >
            {settled && <StepList steps={settled} phase={phase} reduced={reduced} />}
          </DataState>
        </StepTimeline>
      )}
    </AnimatePresence>
  );
}
