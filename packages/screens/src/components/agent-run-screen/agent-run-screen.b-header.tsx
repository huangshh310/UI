"use client";

/**
 * AgentRunScreen 顶部运行状态条与任务概览 KPI 区部件。
 */
import { cn } from "@matt-ui/utils";
import { Pause, Play, RotateCcw, Square } from "lucide-react";
import {
  countCompletedRunSteps,
  formatRunNumber,
  resolveAgentRunStatusLabel,
} from "./agent-run-screen.a-model.js";
import type {
  AgentRunData,
  AgentRunLabels,
  AgentRunMetrics,
  AgentRunScreenProps,
  AgentRunStatus,
} from "./agent-run-screen.types.js";
import {
  agentRunStatusVariants,
  runDangerButtonClass,
  runPrimaryButtonClass,
  runSecondaryButtonClass,
} from "./agent-run-screen.variants.js";

export interface RunStatusBarProps {
  title: string;
  runId?: string;
  goal?: string;
  runStatus: AgentRunStatus;
  metrics?: AgentRunMetrics;
  completedSteps: number;
  totalSteps: number;
  labels: AgentRunLabels;
  formatValue?: (value: number) => string;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
  onRerun: () => void;
}

const RunControlActions = ({
  runStatus,
  labels,
  onPause,
  onResume,
  onCancel,
  onRerun,
}: Pick<
  RunStatusBarProps,
  "runStatus" | "labels" | "onPause" | "onResume" | "onCancel" | "onRerun"
>) => {
  const isActive = runStatus === "running" || runStatus === "awaiting_approval";
  const isPaused = runStatus === "paused";
  const isTerminal =
    runStatus === "completed" || runStatus === "failed" || runStatus === "cancelled";

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {isActive && (
        <button type="button" onClick={onPause} className={runSecondaryButtonClass}>
          <Pause className="size-3" aria-hidden="true" />
          <span>{labels.pauseAction}</span>
        </button>
      )}
      {isPaused && (
        <button type="button" onClick={onResume} className={runPrimaryButtonClass}>
          <Play className="size-3" aria-hidden="true" />
          <span>{labels.resumeAction}</span>
        </button>
      )}
      {(isActive || isPaused) && (
        <button type="button" onClick={onCancel} className={runDangerButtonClass}>
          <Square className="size-3" aria-hidden="true" />
          <span>{labels.cancelAction}</span>
        </button>
      )}
      {isTerminal && (
        <button type="button" onClick={onRerun} className={runSecondaryButtonClass}>
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{labels.rerunAction}</span>
        </button>
      )}
    </div>
  );
};

export const RunStatusBar = (p: RunStatusBarProps) => (
  <header
    data-slot="agent-run-header"
    className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-card px-5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <span className="shrink-0 text-[12px] text-muted-foreground">运行记录</span>
      <span className="shrink-0 text-[12px] text-muted-foreground/60" aria-hidden="true">
        /
      </span>
      <span className="truncate text-[12.5px] font-medium text-foreground">{p.title}</span>
      <span className={agentRunStatusVariants({ status: p.runStatus })}>
        {resolveAgentRunStatusLabel(p.runStatus, p.labels)}
      </span>
    </div>
    <RunControlActions
      runStatus={p.runStatus}
      labels={p.labels}
      onPause={p.onPause}
      onResume={p.onResume}
      onCancel={p.onCancel}
      onRerun={p.onRerun}
    />
  </header>
);

const progressBarTone = (status: AgentRunStatus): string => {
  if (status === "awaiting_approval") return "bg-warning";
  if (status === "completed") return "bg-success";
  if (status === "failed") return "bg-destructive";
  return "bg-signal";
};

export interface RunHeroSummaryProps {
  title: string;
  runId?: string;
  goal?: string;
  runStatus: AgentRunStatus;
  metrics?: AgentRunMetrics;
  completedSteps: number;
  totalSteps: number;
  toolCallCount: number;
  formatValue?: (value: number) => string;
}

const RunHeroKpiStrip = ({
  completedSteps,
  totalSteps,
  toolCallCount,
  metrics,
  formatValue,
}: Pick<
  RunHeroSummaryProps,
  "completedSteps" | "totalSteps" | "toolCallCount" | "metrics" | "formatValue"
>) => {
  const tokenText =
    metrics?.tokenCount !== undefined ? formatRunNumber(metrics.tokenCount, formatValue) : "--";
  const items = [
    {
      label: "步骤进度",
      value: `${formatRunNumber(completedSteps, formatValue)} / ${formatRunNumber(totalSteps, formatValue)}`,
    },
    {
      label: "工具调用",
      value: formatRunNumber(metrics?.toolCallCount ?? toolCallCount, formatValue),
    },
    { label: "运行时长", value: metrics?.elapsedLabel ?? "--" },
    { label: "Token 消耗", value: tokenText },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 pt-1 @[480px]:grid-cols-4">
      {items.map((item) => (
        <div key={item.label}>
          <p className="m-0 text-[11px] text-muted-foreground">{item.label}</p>
          <p className="m-0 mt-0.5 text-[13px] font-semibold text-foreground tabular-nums">
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
};

export const RunHeroSummary = (p: RunHeroSummaryProps) => {
  const pct = p.totalSteps > 0 ? Math.round((p.completedSteps / p.totalSteps) * 100) : 0;
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        {(p.runId || p.goal) && (
          <p className="m-0 flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted-foreground">
            {p.runId && <span className="font-mono text-[11px]">{p.runId}</span>}
            {p.runId && p.goal && <span aria-hidden="true">·</span>}
            {p.goal && <span className="truncate">{p.goal}</span>}
          </p>
        )}
        <h2 className="m-0 text-[18px] font-semibold tracking-tight text-foreground">{p.title}</h2>
      </div>
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-(--ui-duration-normal)",
            progressBarTone(p.runStatus),
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <RunHeroKpiStrip
        completedSteps={p.completedSteps}
        totalSteps={p.totalSteps}
        toolCallCount={p.toolCallCount}
        metrics={p.metrics}
        formatValue={p.formatValue}
      />
    </div>
  );
};

export const RunScreenHeader = <TSource,>({
  props,
  model,
  labels,
  runStatus,
  setRunStatus,
}: {
  props: AgentRunScreenProps<TSource>;
  model: AgentRunData;
  labels: AgentRunLabels;
  runStatus: AgentRunStatus;
  setRunStatus: (next: AgentRunStatus) => void;
}) => {
  const planSteps = model.planSteps ?? [];
  return (
    <RunStatusBar
      title={model.title ?? labels.planHeading}
      runId={model.runId}
      goal={model.goal}
      runStatus={runStatus}
      metrics={model.metrics}
      completedSteps={countCompletedRunSteps(planSteps)}
      totalSteps={planSteps.length}
      labels={labels}
      formatValue={props.formatValue}
      onPause={() => {
        setRunStatus("paused");
        props.onPause?.();
      }}
      onResume={() => {
        setRunStatus("running");
        props.onResume?.();
      }}
      onCancel={() => {
        setRunStatus("cancelled");
        props.onCancel?.();
      }}
      onRerun={() => {
        setRunStatus("running");
        props.onRerun?.();
      }}
    />
  );
};
