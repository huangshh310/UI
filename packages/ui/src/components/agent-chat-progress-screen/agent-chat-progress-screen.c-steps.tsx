"use client";

/**
 * AgentChatProgressScreen 右侧进度概览与分步执行清单部件。
 */
import { cn } from "@matt-ui/utils";
import { CheckCircle2, Circle, CircleAlert, Loader2 } from "lucide-react";
import {
  computeProgressMetrics,
  formatProgressDuration,
  formatProgressNumber,
  resolveStepStatusLabel,
} from "./agent-chat-progress-screen.a-model.js";
import type {
  AgentChatProgressLabels,
  AgentChatProgressRunStatus,
  AgentChatProgressStep,
  AgentChatProgressStepStatus,
} from "./agent-chat-progress-screen.types.js";
import { agentChatProgressStepStatusVariants } from "./agent-chat-progress-screen.variants.js";

const StepStatusIcon = ({ status }: { status: AgentChatProgressStepStatus }) => {
  if (status === "completed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "running") {
    return <Loader2 className="size-3.5 shrink-0 animate-spin text-info" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <CircleAlert className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <Circle className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

export interface ProgressSummaryBarProps {
  steps: readonly AgentChatProgressStep[];
  runStatus: AgentChatProgressRunStatus;
  labels: AgentChatProgressLabels;
  formatValue?: (value: number) => string;
}

export const ProgressSummaryBar = (p: ProgressSummaryBarProps) => {
  const { total, completed, percent } = computeProgressMetrics(p.steps);
  const barTone =
    p.runStatus === "failed" ? "bg-destructive" : percent === 100 ? "bg-success" : "bg-primary";

  return (
    <div
      data-slot="agent-chat-progress-summary"
      className="space-y-2 rounded-xl border border-border bg-card p-3"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">
          {p.labels.stepsSummary(
            formatProgressNumber(completed, p.formatValue),
            formatProgressNumber(total, p.formatValue),
          )}
        </span>
        <span className="font-mono text-xs font-semibold text-foreground">
          {formatProgressNumber(percent, p.formatValue)}%
        </span>
      </div>
      <progress
        value={percent}
        max={100}
        aria-label={p.labels.progressHeading}
        className="sr-only"
      />
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-(--ui-duration-normal)",
            barTone,
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

interface ProgressStepItemProps {
  step: AgentChatProgressStep;
  index: number;
  selected: boolean;
  labels: AgentChatProgressLabels;
  formatValue?: (value: number) => string;
  onSelect: (stepId: string) => void;
}

const ProgressStepItem = (p: ProgressStepItemProps) => {
  const duration = formatProgressDuration(p.step, p.formatValue);
  return (
    <li>
      <button
        type="button"
        aria-pressed={p.selected}
        onClick={() => p.onSelect(p.step.id)}
        className={cn(
          "box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 rounded-xl border p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
          p.selected
            ? "border-border bg-secondary/75 ring-1 ring-ring/45"
            : "border-border bg-card hover:bg-accent/50",
        )}
      >
        <span className="mt-0.5">
          <StepStatusIcon status={p.step.status} />
        </span>
        <span className="min-w-0 flex-1 space-y-1">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-medium text-foreground">
              {p.index + 1}. {p.step.title}
            </span>
            {duration && (
              <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                {duration}
              </span>
            )}
          </span>
          {p.step.detail && (
            <span className="block text-[11px] leading-snug text-muted-foreground">
              {p.step.detail}
            </span>
          )}
          <span className={agentChatProgressStepStatusVariants({ status: p.step.status })}>
            {resolveStepStatusLabel(p.step.status, p.labels)}
          </span>
        </span>
      </button>
    </li>
  );
};

export interface ProgressStepChecklistProps {
  steps: readonly AgentChatProgressStep[];
  selectedStepId: string;
  labels: AgentChatProgressLabels;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: string) => void;
}

export const ProgressStepChecklist = (p: ProgressStepChecklistProps) => {
  if (p.steps.length === 0) return null;
  return (
    <section data-slot="agent-chat-progress-steps" className="space-y-2">
      <h3 className="m-0 text-[11px] font-semibold text-muted-foreground">
        {p.labels.stepsHeading}
      </h3>
      <ol className="m-0 list-none space-y-1.5 p-0">
        {p.steps.map((step, index) => (
          <ProgressStepItem
            key={step.id}
            step={step}
            index={index}
            selected={step.id === p.selectedStepId}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelect={p.onSelectStep}
          />
        ))}
      </ol>
    </section>
  );
};
