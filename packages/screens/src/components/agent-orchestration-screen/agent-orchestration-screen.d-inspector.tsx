"use client";

/**
 * AgentOrchestrationScreen 右侧选中智能体检查器面板：子任务清单、上下文占用与成本统计。
 */
import { AlertTriangle, CheckCircle2, Clock, Coins, Cpu, ListChecks, Loader2 } from "lucide-react";
import {
  computeContextPercent,
  formatOrchestrationNumber,
  formatOrchestrationUsd,
  getOrchestrationStatusLabel,
  resolveContextLevel,
} from "./agent-orchestration-screen.a-model.js";
import type {
  AgentOrchestrationAgent,
  AgentOrchestrationLabels,
  AgentOrchestrationStatus,
  AgentOrchestrationTrace,
} from "./agent-orchestration-screen.types.js";
import {
  agentOrchestrationContextBarVariants,
  agentOrchestrationStatusBadgeVariants,
  orchestrationScrollAreaClass,
} from "./agent-orchestration-screen.variants.js";

export interface OrchestrationInspectorPaneProps {
  regionLabel: string;
  agent?: AgentOrchestrationAgent;
  selectedTrace?: AgentOrchestrationTrace;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}

const InspectorSubtaskIcon = ({ status }: { status: AgentOrchestrationStatus }) => {
  if (status === "completed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "running") {
    return (
      <Loader2
        className="size-3.5 shrink-0 animate-spin text-info motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  if (status === "failed") {
    return <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const InspectorContextSection = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentOrchestrationAgent;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}) => {
  const percent = computeContextPercent(agent.contextUsedTokens, agent.contextLimitTokens);
  const level = resolveContextLevel(percent);
  return (
    <div className="rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
          <Cpu className="size-3.5 text-muted-foreground" aria-hidden="true" />
          {labels.contextHeading}
        </span>
        <span className="font-mono text-[11.5px] font-semibold text-foreground tabular-nums">
          {percent}%
        </span>
      </div>
      <progress aria-label={labels.contextHeading} value={percent} max={100} className="sr-only" />
      <div
        aria-hidden="true"
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          style={{ width: `${percent}%` }}
          className={agentOrchestrationContextBarVariants({ level })}
        />
      </div>
      <p className="mt-1.5 mb-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {labels.contextUsageSummary(
          formatOrchestrationNumber(agent.contextUsedTokens, formatValue),
          formatOrchestrationNumber(agent.contextLimitTokens, formatValue),
          formatOrchestrationNumber(percent, formatValue),
        )}
      </p>
    </div>
  );
};

const InspectorCostSection = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentOrchestrationAgent;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
      <Coins className="size-3.5 text-muted-foreground" aria-hidden="true" />
      {labels.costHeading}
    </div>
    <dl className="mt-2 mb-0 grid grid-cols-2 gap-1.5">
      <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.costTotalLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
          {formatOrchestrationUsd(agent.costUsd)}
        </dd>
      </div>
      <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.latencyLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
          {agent.latencyMs !== undefined
            ? labels.durationLabel(formatOrchestrationNumber(agent.latencyMs, formatValue))
            : "—"}
        </dd>
      </div>
      <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.inputTokensLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
          {formatOrchestrationNumber(agent.inputTokens, formatValue)}
        </dd>
      </div>
      <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.outputTokensLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
          {formatOrchestrationNumber(agent.outputTokens, formatValue)}
        </dd>
      </div>
    </dl>
  </div>
);

const InspectorSubtasksSection = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentOrchestrationAgent;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex items-center justify-between gap-2 border-b border-border/50 px-3 py-2">
      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
        <ListChecks className="size-3.5 text-muted-foreground" aria-hidden="true" />
        {labels.subtasksHeading}
      </span>
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {formatOrchestrationNumber(agent.subtasks.length, formatValue)}
      </span>
    </div>
    <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
      {agent.subtasks.map((task) => (
        <li key={task.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
          <span className="flex min-w-0 items-center gap-1.5">
            <InspectorSubtaskIcon status={task.status} />
            <span className="truncate text-foreground">{task.title}</span>
          </span>
          {task.durationMs !== undefined && (
            <span className="shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
              {labels.durationLabel(formatOrchestrationNumber(task.durationMs, formatValue))}
            </span>
          )}
        </li>
      ))}
    </ul>
  </div>
);

const InspectorSelectedTraceCard = ({
  trace,
  labels,
  formatValue,
}: {
  trace: AgentOrchestrationTrace;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}) => (
  <div
    data-slot="agent-orchestration-selected-trace"
    className="rounded-xl bg-signal/[0.04] p-3 ring-1 ring-signal/35"
  >
    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-info">
      <span>{labels.selectedTraceHeading}</span>
      <span className="font-mono tabular-nums">
        {labels.durationLabel(formatOrchestrationNumber(trace.durationMs, formatValue))}
      </span>
    </div>
    <p className="mt-1 mb-0 font-mono text-xs font-medium text-foreground">{trace.action}</p>
    {trace.summary && (
      <p className="mt-1 mb-0 text-[11px] text-muted-foreground">{trace.summary}</p>
    )}
  </div>
);

const InspectorAgentContent = ({
  agent,
  selectedTrace,
  labels,
  formatValue,
}: {
  agent: AgentOrchestrationAgent;
  selectedTrace?: AgentOrchestrationTrace;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-col gap-3 p-3.5">
    <div className="border-b border-border/50 pb-3">
      <p className="m-0 text-[13px] font-semibold text-foreground">{agent.name}</p>
      <p className="mt-0.5 mb-0 text-[11.5px] text-muted-foreground">
        {agent.role} · <span className="font-mono">{agent.model}</span>
      </p>
      {agent.currentTask && (
        <p className="mt-2 mb-0 rounded-lg bg-secondary/55 px-2.5 py-1.5 text-[11.5px] text-foreground">
          {agent.currentTask}
        </p>
      )}
    </div>
    <InspectorSubtasksSection agent={agent} labels={labels} formatValue={formatValue} />
    <InspectorContextSection agent={agent} labels={labels} formatValue={formatValue} />
    <InspectorCostSection agent={agent} labels={labels} formatValue={formatValue} />
    {selectedTrace && selectedTrace.agentId === agent.id && (
      <InspectorSelectedTraceCard trace={selectedTrace} labels={labels} formatValue={formatValue} />
    )}
  </div>
);

export const OrchestrationInspectorPane = ({
  regionLabel,
  agent,
  selectedTrace,
  labels,
  formatValue,
}: OrchestrationInspectorPaneProps) => (
  <aside
    aria-label={regionLabel}
    data-slot="agent-orchestration-inspector"
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[900px]:border-t-0 @[900px]:border-l"
  >
    <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3.5 py-2">
      <h2 className="m-0 text-[11.5px] font-semibold text-foreground">{labels.inspectorTitle}</h2>
      {agent && (
        <span className={agentOrchestrationStatusBadgeVariants({ status: agent.status })}>
          {getOrchestrationStatusLabel(agent.status, labels)}
        </span>
      )}
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={orchestrationScrollAreaClass}
    >
      {!agent ? (
        <p className="m-0 p-4 text-xs text-muted-foreground">{labels.inspectorEmptyHint}</p>
      ) : (
        <InspectorAgentContent
          agent={agent}
          selectedTrace={selectedTrace}
          labels={labels}
          formatValue={formatValue}
        />
      )}
    </div>
  </aside>
);
