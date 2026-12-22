"use client";

/**
 * AgentRunScreen 执行计划清单与可展开工具调用列表部件。
 */
import { cn } from "@matt-ui/utils";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  CircleAlert,
  Clock,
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
import { agentRunToolBadgeVariants, runCodeBlockClass } from "./agent-run-screen.variants.js";

const RunStepIcon = ({ status }: { status: AgentRunStepStatus }) => {
  if (status === "completed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "running") {
    return <Loader2 className="size-3.5 shrink-0 animate-spin text-info" aria-hidden="true" />;
  }
  if (status === "waiting_approval") {
    return <Clock className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <CircleAlert className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <Circle className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

export interface RunPlanSectionProps {
  steps: readonly AgentRunPlanStep[];
  selectedStepId: string;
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
        "box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        active
          ? "border-border bg-secondary/75 ring-1 ring-ring/45"
          : "border-border bg-card hover:bg-accent/50",
      )}
    >
      <span className="mt-0.5">
        <RunStepIcon status={step.status} />
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium text-foreground">
            {index + 1}. {step.title}
          </span>
          {step.durationLabel && (
            <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
              {step.durationLabel}
            </span>
          )}
        </span>
        {step.summary && (
          <span className="block text-[11px] leading-relaxed text-muted-foreground">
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
    <section data-slot="agent-run-plan" className="space-y-2">
      <h3 className="m-0 text-xs font-semibold text-foreground">{p.labels.planHeading}</h3>
      <ol className="m-0 list-none space-y-1.5 p-0">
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
    <div className="space-y-2.5 border-t border-border bg-background/40 px-3 py-2.5">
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
          <p className="m-0 rounded-lg bg-destructive/12 px-2.5 py-2 text-xs text-destructive">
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
  <li className="overflow-hidden rounded-xl border border-border bg-card">
    <button
      type="button"
      aria-expanded={expanded}
      aria-label={`${call.name} ${expanded ? labels.collapseToolLabel : labels.expandToolLabel}`}
      onClick={() => onToggle(call.id, !expanded)}
      className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 border-0 bg-transparent px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex min-w-0 items-center gap-2">
        {expanded ? (
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <Wrench className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="truncate font-mono text-xs font-medium text-foreground">{call.name}</span>
        {call.summary && (
          <span className="hidden truncate text-xs text-muted-foreground @[560px]:inline">
            {call.summary}
          </span>
        )}
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {call.durationLabel && (
          <span className="font-mono text-[10px] text-muted-foreground">{call.durationLabel}</span>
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
    <section data-slot="agent-run-tools" className="space-y-2">
      <h3 className="m-0 text-xs font-semibold text-foreground">
        {labels.toolCallsHeading} ({formatRunNumber(toolCalls.length, formatValue)})
      </h3>
      <ul className="m-0 list-none space-y-2 p-0">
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
