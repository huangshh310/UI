"use client";

/**
 * AgentOrchestrationScreen 顶部运行摘要与暂停/恢复控制条。
 */
import { Activity, Coins, GitBranch, Pause, Play } from "lucide-react";
import {
  formatOrchestrationNumber,
  formatOrchestrationUsd,
  getOrchestrationRunStateLabel,
} from "./agent-orchestration-screen.a-model.js";
import type {
  AgentOrchestrationLabels,
  AgentOrchestrationRunState,
} from "./agent-orchestration-screen.types.js";
import {
  agentOrchestrationRunBadgeVariants,
  orchestrationPrimaryButtonClass,
  orchestrationSecondaryButtonClass,
} from "./agent-orchestration-screen.variants.js";

export interface OrchestrationHeaderProps {
  runId?: string;
  title: string;
  subtitle?: string;
  runState: AgentOrchestrationRunState;
  paused: boolean;
  activeAgents: number;
  totalAgents: number;
  tracesCount: number;
  totalCostUsd: number;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onToggleRun: () => void;
}

const OrchestrationTitleBlock = (
  props: Pick<
    OrchestrationHeaderProps,
    | "runId"
    | "title"
    | "subtitle"
    | "runState"
    | "activeAgents"
    | "totalAgents"
    | "labels"
    | "formatValue"
  >,
) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <GitBranch className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">{props.title}</h2>
    </div>
    {props.runId && (
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
        {props.runId}
      </span>
    )}
    <span
      data-slot="agent-orchestration-run-badge"
      className={agentOrchestrationRunBadgeVariants({ runState: props.runState })}
    >
      {getOrchestrationRunStateLabel(props.runState, props.labels)}
    </span>
    <span className="hidden truncate text-[11px] text-muted-foreground tabular-nums @[780px]:inline">
      {props.subtitle ? `${props.subtitle} · ` : ""}
      {props.labels.agentsSummary(
        formatOrchestrationNumber(props.activeAgents, props.formatValue),
        formatOrchestrationNumber(props.totalAgents, props.formatValue),
      )}
    </span>
  </div>
);

const OrchestrationControlsBlock = (
  props: Pick<
    OrchestrationHeaderProps,
    "paused" | "tracesCount" | "totalCostUsd" | "labels" | "formatValue" | "onToggleRun"
  >,
) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    <span className="inline-flex h-7 items-center gap-1 rounded-lg bg-secondary/70 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
      <Activity className="size-3 text-muted-foreground" aria-hidden="true" />
      {props.labels.tracesSummary(formatOrchestrationNumber(props.tracesCount, props.formatValue))}
    </span>
    <span className="inline-flex h-7 items-center gap-1 rounded-lg bg-secondary/70 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
      <Coins className="size-3 text-muted-foreground" aria-hidden="true" />
      {props.labels.costSummary(formatOrchestrationUsd(props.totalCostUsd))}
    </span>
    <button
      type="button"
      aria-pressed={props.paused}
      data-slot="agent-orchestration-toggle-run"
      onClick={props.onToggleRun}
      className={props.paused ? orchestrationPrimaryButtonClass : orchestrationSecondaryButtonClass}
    >
      {props.paused ? (
        <Play className="size-3" aria-hidden="true" />
      ) : (
        <Pause className="size-3" aria-hidden="true" />
      )}
      {props.paused ? props.labels.resumeRun : props.labels.pauseRun}
    </button>
  </div>
);

export const OrchestrationHeaderBar = (props: OrchestrationHeaderProps) => (
  <header
    data-slot="agent-orchestration-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <OrchestrationTitleBlock
      runId={props.runId}
      title={props.title}
      subtitle={props.subtitle}
      runState={props.runState}
      activeAgents={props.activeAgents}
      totalAgents={props.totalAgents}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <OrchestrationControlsBlock
      paused={props.paused}
      tracesCount={props.tracesCount}
      totalCostUsd={props.totalCostUsd}
      labels={props.labels}
      formatValue={props.formatValue}
      onToggleRun={props.onToggleRun}
    />
  </header>
);
