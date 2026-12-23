"use client";

/**
 * AgentRunScreen 执行计划清单与可展开工具调用列表部件。
 */
import { cn } from "@matt-ui/utils";
import {
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock,
  ListChecks,
  Loader2,
  Wrench,
} from "lucide-react";
import {
  formatRunNumber,
  formatToolPayload,
  resolveRunToolStatusLabel,
} from "./agent-run-screen.a-model.js";
import type {
  AgentRunLabels,
  AgentRunPlanStep,
  AgentRunStepStatus,
  AgentRunToolCall,
} from "./agent-run-screen.types.js";
import {
  agentRunToolBadgeVariants,
  runCodeBlockClass,
  runHairlineCardClass,
} from "./agent-run-screen.variants.js";

const RunStepMarker = ({ status, index }: { status: AgentRunStepStatus; index: number }) => {
  if (status === "completed") {
    return (
      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-signal text-white">
        <Check className="size-2.5 stroke-[2.5]" aria-hidden="true" />
      </span>
    );
  }
  if (status === "running") {
    return <Loader2 className="size-4 shrink-0 animate-spin text-signal" aria-hidden="true" />;
  }
  if (status === "waiting_approval") {
    return (
      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-warning/16 text-warning">
        <Clock className="size-2.5" aria-hidden="true" />
      </span>
    );
  }
  if (status === "failed") {
    return <CircleAlert className="size-4 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[10px] text-muted-foreground">
      {index + 1}
    </span>
  );
};

export interface RunPlanSectionProps {
  steps: readonly AgentRunPlanStep[];
  selectedStepId: string;
  elapsedLabel?: string;
  labels: AgentRunLabels;
  onSelectStep: (stepId: string) => void;
}

const RunPlanStepRow = ({
  step,
  index,
  active,
  onSelect,
}: {
  step: AgentRunPlanStep;
  index: number;
  active: boolean;
  onSelect: (stepId: string) => void;
}) => (
  <li>
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onSelect(step.id)}
      className={cn(
        "box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 border-0 px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        active ? "bg-secondary/55" : "bg-transparent hover:bg-secondary/35",
      )}
    >
      <span className="mt-0.5">
        <RunStepMarker status={step.status} index={index} />
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "truncate text-[12.5px] font-medium",
              step.status === "pending" ? "text-muted-foreground" : "text-foreground",
            )}
          >
            {step.title}
          </span>
          {step.durationLabel && (
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
              {step.durationLabel}
            </span>
          )}
        </span>
        {step.summary && (
          <span className="block text-[11.5px] leading-snug text-muted-foreground">
            {step.summary}
          </span>
        )}
      </span>
    </button>
  </li>
);

export const RunPlanSection = (p: RunPlanSectionProps) => {
  if (p.steps.length === 0) return null;
  return (
    <section data-slot="agent-run-plan" className={runHairlineCardClass}>
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <ListChecks className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h3 className="m-0 text-[12px] font-semibold text-foreground">{p.labels.planHeading}</h3>
        </div>
        <span className="text-[11px] text-muted-foreground tabular-nums">{p.steps.length} 步</span>
      </div>
      <ol className="m-0 list-none divide-y divide-border/50 p-0">
        {p.steps.map((step, index) => (
          <RunPlanStepRow
            key={step.id}
            step={step}
            index={index}
            active={step.id === p.selectedStepId}
            onSelect={p.onSelectStep}
          />
        ))}
      </ol>
      {p.elapsedLabel && (
        <div className="flex items-center justify-between border-t border-border/60 bg-secondary/30 px-4 py-2 text-[11px] text-muted-foreground">
          <span>{p.labels.planHeading}</span>
          <span className="font-mono tabular-nums">{p.elapsedLabel}</span>
        </div>
      )}
    </section>
  );
};

const RunToolCallDetail = ({
  call,
  labels,
}: {
  call: AgentRunToolCall;
  labels: AgentRunLabels;
}) => {
  const inputText = formatToolPayload(call.input);
  const outputText = formatToolPayload(call.output);

  return (
    <div className="space-y-2 border-t border-border/60 bg-secondary/25 px-4 py-2.5">
      {inputText && (
        <div className="space-y-1">
          <p className="m-0 text-[11px] font-medium text-muted-foreground">{labels.inputLabel}</p>
          <pre className={runCodeBlockClass}>{inputText}</pre>
        </div>
      )}
      {outputText && (
        <div className="space-y-1">
          <p className="m-0 text-[11px] font-medium text-muted-foreground">{labels.outputLabel}</p>
          <pre className={runCodeBlockClass}>{outputText}</pre>
        </div>
      )}
      {call.errorMessage && (
        <div className="space-y-1">
          <p className="m-0 text-[11px] font-medium text-destructive">{labels.errorLabel}</p>
          <p className="m-0 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
            {call.errorMessage}
          </p>
        </div>
      )}
    </div>
  );
};

const RunToolCallItem = ({
  call,
  expanded,
  labels,
  onToggle,
}: {
  call: AgentRunToolCall;
  expanded: boolean;
  labels: AgentRunLabels;
  onToggle: (id: string, next: boolean) => void;
}) => (
  <li>
    <button
      type="button"
      aria-expanded={expanded}
      aria-label={`${call.name} ${expanded ? labels.collapseToolLabel : labels.expandToolLabel}`}
      onClick={() => onToggle(call.id, !expanded)}
      className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 border-0 bg-transparent px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/35 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex min-w-0 items-center gap-2">
        {expanded ? (
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <span className="truncate rounded bg-secondary/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
          {call.name}
        </span>
        {call.summary && (
          <span className="hidden truncate text-[12px] text-muted-foreground @[520px]:inline">
            {call.summary}
          </span>
        )}
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {call.durationLabel && (
          <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
            {call.durationLabel}
          </span>
        )}
        <span className={agentRunToolBadgeVariants({ status: call.status })}>
          {resolveRunToolStatusLabel(call.status, labels)}
        </span>
      </span>
    </button>
    {expanded && <RunToolCallDetail call={call} labels={labels} />}
  </li>
);

export interface RunToolCallsSectionProps {
  toolCalls: readonly AgentRunToolCall[];
  expandedIds: readonly string[];
  labels: AgentRunLabels;
  formatValue?: (value: number) => string;
  onToggleToolCall: (toolCallId: string, expanded: boolean) => void;
}

export const RunToolCallsSection = ({
  toolCalls,
  expandedIds,
  labels,
  formatValue,
  onToggleToolCall,
}: RunToolCallsSectionProps) => {
  if (toolCalls.length === 0) return null;
  return (
    <section data-slot="agent-run-tools" className={runHairlineCardClass}>
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <Wrench className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h3 className="m-0 text-[12px] font-semibold text-foreground">
            {labels.toolCallsHeading}
          </h3>
        </div>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {formatRunNumber(toolCalls.length, formatValue)} 次调用
        </span>
      </div>
      <ul className="m-0 list-none divide-y divide-border/50 p-0">
        {toolCalls.map((call) => (
          <RunToolCallItem
            key={call.id}
            call={call}
            expanded={expandedIds.includes(call.id)}
            labels={labels}
            onToggle={onToggleToolCall}
          />
        ))}
      </ul>
    </section>
  );
};
