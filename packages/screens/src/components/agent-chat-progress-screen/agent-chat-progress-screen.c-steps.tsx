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
} from "./agent-chat-progress-screen.a-model.js";
import type {
  AgentChatProgressLabels,
  AgentChatProgressRunStatus,
  AgentChatProgressStep,
  AgentChatProgressStepStatus,
} from "./agent-chat-progress-screen.types.js";

const StepStatusIcon = ({ status }: { status: AgentChatProgressStepStatus }) => {
  if (status === "completed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-foreground" aria-hidden="true" />;
  }
  if (status === "running") {
    return <Loader2 className="size-3.5 shrink-0 animate-spin text-signal" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <CircleAlert className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <Circle className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden="true" />;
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
    p.runStatus === "failed" ? "bg-destructive" : percent === 100 ? "bg-success" : "bg-signal";

  return (
    <div data-slot="agent-chat-progress-summary" className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[11.5px]">
        <span className="text-muted-foreground">
          {p.labels.stepsSummary(
            formatProgressNumber(completed, p.formatValue),
            formatProgressNumber(total, p.formatValue),
          )}
        </span>
        <span className="font-mono text-[11px] font-medium text-foreground tabular-nums">
          {formatProgressNumber(percent, p.formatValue)}%
        </span>
      </div>
      <progress
        value={percent}
        max={100}
        aria-label={p.labels.progressHeading}
        className="sr-only"
      />
      <div aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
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
  selected: boolean;
  formatValue?: (value: number) => string;
  onSelect: (stepId: string) => void;
}

const ProgressStepItem = (p: ProgressStepItemProps) => {
  const duration = formatProgressDuration(p.step, p.formatValue);
  const isMuted = p.step.status === "pending";
  return (
    <li>
      <button
        type="button"
        aria-pressed={p.selected}
        onClick={() => p.onSelect(p.step.id)}
        className={cn(
          "box-border flex w-full cursor-pointer appearance-none items-start gap-2 rounded-lg border-0 px-2 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
          p.selected ? "bg-secondary/75" : "bg-transparent hover:bg-secondary/45",
        )}
      >
        <span className="mt-0.5">
          <StepStatusIcon status={p.step.status} />
        </span>
        <span className="min-w-0 flex-1 space-y-0.5">
          <span className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "truncate text-[12px] leading-snug",
                isMuted ? "text-muted-foreground" : "font-medium text-foreground",
              )}
            >
              {p.step.title}
            </span>
            {duration && (
              <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
                {duration}
              </span>
            )}
          </span>
          {p.step.detail && (p.selected || p.step.status === "running") && (
            <span className="block text-[11px] leading-snug text-muted-foreground">
              {p.step.detail}
            </span>
          )}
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
    <section data-slot="agent-chat-progress-steps" className="space-y-1">
      <ol className="m-0 list-none space-y-0.5 p-0">
        {p.steps.map((step) => (
          <ProgressStepItem
            key={step.id}
            step={step}
            selected={step.id === p.selectedStepId}
            formatValue={p.formatValue}
            onSelect={p.onSelectStep}
          />
        ))}
      </ol>
    </section>
  );
};
