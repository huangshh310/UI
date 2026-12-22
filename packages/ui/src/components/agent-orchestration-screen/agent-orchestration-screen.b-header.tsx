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
  <div className="flex min-w-0 items-center gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
      <GitBranch className="size-4" aria-hidden="true" />
    </span>
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">{props.title}</h2>
        {props.runId && (
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {props.runId}
          </span>
        )}
        <span
          data-slot="agent-orchestration-run-badge"
          className={agentOrchestrationRunBadgeVariants({ runState: props.runState })}
        >
          {getOrchestrationRunStateLabel(props.runState, props.labels)}
        </span>
      </div>
      <p className="m-0 truncate text-xs text-muted-foreground">
        {props.subtitle ? `${props.subtitle} · ` : ""}
        {props.labels.agentsSummary(
          formatOrchestrationNumber(props.activeAgents, props.formatValue),
          formatOrchestrationNumber(props.totalAgents, props.formatValue),
        )}
      </p>
    </div>
  </div>
);

const OrchestrationControlsBlock = (
  props: Pick<
    OrchestrationHeaderProps,
    "paused" | "tracesCount" | "totalCostUsd" | "labels" | "formatValue" | "onToggleRun"
  >,
) => (
  <div className="flex flex-wrap items-center gap-2">
    <span className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2 py-1 font-mono text-[11px] font-medium text-foreground">
      <Activity className="size-3 text-muted-foreground" aria-hidden="true" />
      {props.labels.tracesSummary(formatOrchestrationNumber(props.tracesCount, props.formatValue))}
    </span>
    <span className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2 py-1 font-mono text-[11px] font-medium text-foreground">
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
        <Play className="size-3.5" aria-hidden="true" />
      ) : (
        <Pause className="size-3.5" aria-hidden="true" />
      )}
      {props.paused ? props.labels.resumeRun : props.labels.pauseRun}
    </button>
  </div>
);

export const OrchestrationHeaderBar = (props: OrchestrationHeaderProps) => (
  <header
    data-slot="agent-orchestration-header"
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-3"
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
