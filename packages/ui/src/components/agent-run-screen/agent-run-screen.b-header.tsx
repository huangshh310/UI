"use client";

/**
 * AgentRunScreen 顶部运行状态与控制条部件。
 */
import { Pause, Play, RotateCcw, Square } from "lucide-react";
import { formatRunNumber, resolveAgentRunStatusLabel } from "./agent-run-screen.a-model.js";
import type { AgentRunLabels, AgentRunMetrics, AgentRunStatus } from "./agent-run-screen.types.js";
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
          <Pause className="size-3.5" aria-hidden="true" />
          <span>{labels.pauseAction}</span>
        </button>
      )}
      {isPaused && (
        <button type="button" onClick={onResume} className={runPrimaryButtonClass}>
          <Play className="size-3.5" aria-hidden="true" />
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
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>{labels.rerunAction}</span>
        </button>
      )}
    </div>
  );
};

const RunMetricsStrip = ({
  completedSteps,
  totalSteps,
  metrics,
  labels,
  formatValue,
}: Pick<
  RunStatusBarProps,
  "completedSteps" | "totalSteps" | "metrics" | "labels" | "formatValue"
>) => (
  <div className="hidden items-center gap-2.5 font-mono text-[11px] text-muted-foreground @[640px]:flex">
    {totalSteps > 0 && (
      <span>
        {labels.stepsProgressLabel(
          formatRunNumber(completedSteps, formatValue),
          formatRunNumber(totalSteps, formatValue),
        )}
      </span>
    )}
    {metrics?.elapsedLabel && <span>{metrics.elapsedLabel}</span>}
    {metrics?.tokenCount !== undefined && (
      <span>{labels.tokensLabel(formatRunNumber(metrics.tokenCount, formatValue))}</span>
    )}
  </div>
);

export const RunStatusBar = (p: RunStatusBarProps) => (
  <header
    data-slot="agent-run-header"
    className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background/50 px-4 py-2.5"
  >
    <div className="min-w-0 flex-1 space-y-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{p.title}</h2>
        {p.runId && (
          <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {p.runId}
          </span>
        )}
        <span className={agentRunStatusVariants({ status: p.runStatus })}>
          {resolveAgentRunStatusLabel(p.runStatus, p.labels)}
        </span>
      </div>
      {p.goal && <p className="m-0 truncate text-xs text-muted-foreground">{p.goal}</p>}
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-3">
      <RunMetricsStrip
        completedSteps={p.completedSteps}
        totalSteps={p.totalSteps}
        metrics={p.metrics}
        labels={p.labels}
        formatValue={p.formatValue}
      />
      <RunControlActions
        runStatus={p.runStatus}
        labels={p.labels}
        onPause={p.onPause}
        onResume={p.onResume}
        onCancel={p.onCancel}
        onRerun={p.onRerun}
      />
    </div>
  </header>
);
