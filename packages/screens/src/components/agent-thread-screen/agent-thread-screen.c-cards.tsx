"use client";

/**
 * AgentThreadScreen 对话流内嵌卡片：紧凑任务进度卡与待确认决策卡。
 */
import { cn } from "@matt-ui/utils";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  ListChecks,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import {
  computeThreadProgressPercent,
  formatThreadNumber,
  getThreadProgressStatusLabel,
} from "./agent-thread-screen.a-model.js";
import type {
  AgentThreadDecisionEntry,
  AgentThreadDecisionOption,
  AgentThreadLabels,
  AgentThreadProgressEntry,
  AgentThreadProgressStep,
  AgentThreadStepStatus,
} from "./agent-thread-screen.types.js";
import {
  agentThreadDecisionOptionVariants,
  agentThreadStatusBadgeVariants,
  threadHairlineBlockClass,
} from "./agent-thread-screen.variants.js";

const ThreadStepIcon = ({ status }: { status: AgentThreadStepStatus }) => {
  if (status === "completed") {
    return <CheckCircle2 className="size-3 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "running") {
    return (
      <Loader2
        className="size-3 shrink-0 animate-spin text-info motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  if (status === "failed") {
    return <AlertTriangle className="size-3 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <Clock className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const ThreadProgressStepsList = ({ steps }: { steps: readonly AgentThreadProgressStep[] }) => (
  <ul className="mt-2.5 mb-0 flex list-none flex-wrap gap-1.5 p-0">
    {steps.map((step) => (
      <li
        key={step.id}
        className="inline-flex items-center gap-1 rounded-[5px] bg-card px-2 py-0.5 text-[11px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
      >
        <ThreadStepIcon status={step.status} />
        <span>{step.label}</span>
      </li>
    ))}
  </ul>
);

export const ThreadProgressCard = ({
  entry,
  labels,
  formatValue,
}: {
  entry: AgentThreadProgressEntry;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
}) => {
  const percent = computeThreadProgressPercent(entry.completedSteps, entry.totalSteps);
  return (
    <article
      data-slot="agent-thread-progress-card"
      className={cn(threadHairlineBlockClass, "p-3.5")}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <ListChecks className="size-3.5 shrink-0 text-info" aria-hidden="true" />
          <h2 className="m-0 truncate text-[12.5px] font-semibold text-foreground">
            {entry.title}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {labels.progressStepsSummary(
              formatThreadNumber(entry.completedSteps, formatValue),
              formatThreadNumber(entry.totalSteps, formatValue),
            )}
          </span>
          <span className={agentThreadStatusBadgeVariants({ status: entry.status })}>
            {getThreadProgressStatusLabel(entry.status, labels)}
          </span>
        </div>
      </div>
      <progress aria-label={entry.title} value={percent} max={100} className="sr-only" />
      <div
        aria-hidden="true"
        className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          style={{ width: `${percent}%` }}
          className="h-full rounded-full bg-signal transition-all duration-(--ui-duration-fast) motion-reduce:transition-none"
        />
      </div>
      <ThreadProgressStepsList steps={entry.steps} />
      {entry.eta && <p className="mt-2 mb-0 text-[11px] text-muted-foreground">{entry.eta}</p>}
    </article>
  );
};

const ThreadDecisionOptionButton = ({
  option,
  selected,
  selectedBadge,
  onSelect,
}: {
  option: AgentThreadDecisionOption;
  selected: boolean;
  selectedBadge: string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agent-thread-decision-option"
    data-option-id={option.id}
    onClick={onSelect}
    className={agentThreadDecisionOptionVariants({ selected, tone: option.tone ?? "neutral" })}
  >
    <span className="min-w-0">
      <span className="block font-medium text-foreground">{option.label}</span>
      {option.description && (
        <span className="mt-0.5 block text-[11px] text-muted-foreground">{option.description}</span>
      )}
    </span>
    {selected && (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
        <Check className="size-3" aria-hidden="true" />
        {selectedBadge}
      </span>
    )}
  </button>
);

export interface ThreadDecisionCardProps {
  entry: AgentThreadDecisionEntry;
  resolvedOptionId?: string;
  labels: AgentThreadLabels;
  onResolveDecision: (decisionId: string, optionId: string) => void;
}

export const ThreadDecisionCard = ({
  entry,
  resolvedOptionId,
  labels,
  onResolveDecision,
}: ThreadDecisionCardProps) => {
  const chosenId = resolvedOptionId ?? entry.selectedOptionId;
  const resolved = Boolean(chosenId) || entry.status === "resolved";
  const frameClass = resolved
    ? "shadow-[0_0_0_0.5px_var(--ui-border)]"
    : "shadow-[0_0_0_1px_var(--ui-warning),0_1px_3px_rgba(0,0,0,0.03)]";
  return (
    <fieldset
      data-slot="agent-thread-decision-card"
      data-status={resolved ? "resolved" : "pending"}
      className={cn("m-0 rounded-xl border-0 bg-card p-3.5", frameClass)}
    >
      <legend className="sr-only">{entry.title}</legend>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <ShieldAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
          <span className="truncate text-[12.5px] font-semibold text-foreground">
            {entry.title}
          </span>
        </div>
        <span
          className={agentThreadStatusBadgeVariants({ status: resolved ? "resolved" : "pending" })}
        >
          {resolved ? labels.decisionResolved : labels.decisionPending}
        </span>
      </div>
      <p className="mt-1.5 mb-2.5 text-xs leading-relaxed text-muted-foreground">
        {entry.description}
      </p>
      <div className="flex flex-col gap-1.5">
        {entry.options.map((option) => (
          <ThreadDecisionOptionButton
            key={option.id}
            option={option}
            selected={chosenId === option.id}
            selectedBadge={labels.decisionSelectedBadge}
            onSelect={() => onResolveDecision(entry.id, option.id)}
          />
        ))}
      </div>
    </fieldset>
  );
};
