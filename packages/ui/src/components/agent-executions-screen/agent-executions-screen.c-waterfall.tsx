"use client";

/**
 * AgentExecutionsScreen 共享时间轴瀑布流主体：刻度表头、多智能体横条、子阶段区间与待审批标识。
 */
import { AlertTriangle, BellRing, CheckCircle2, Clock, Loader2, ShieldAlert } from "lucide-react";
import {
  computeRunBarPercent,
  computeStageSegmentPercent,
  computeTimelineTicks,
  formatExecutionDuration,
  resolveEffectiveExecutionStatus,
} from "./agent-executions-screen.a-model.js";
import type {
  AgentExecutionRun,
  AgentExecutionsScreenLabels,
  AgentExecutionStatus,
} from "./agent-executions-screen.types.js";
import {
  agentExecutionsBarShellVariants,
  agentExecutionsRowVariants,
  agentExecutionsStageSegmentVariants,
  executionsScrollAreaClass,
} from "./agent-executions-screen.variants.js";

export interface ExecutionsWaterfallPaneProps {
  regionLabel: string;
  runs: readonly AgentExecutionRun[];
  totalTimelineMs: number;
  selectedRunId: string;
  approvedIds: readonly string[];
  retriedIds: readonly string[];
  followedIds: readonly string[];
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
  onSelectRun: (run: AgentExecutionRun) => void;
}

const ExecutionStatusIcon = ({ status }: { status: AgentExecutionStatus }) => {
  if (status === "running") {
    return (
      <Loader2
        className="size-3.5 shrink-0 animate-spin text-info motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  if (status === "succeeded") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "awaiting_approval") {
    return <ShieldAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const WaterfallAxisHeader = ({
  ticks,
  labels,
  formatValue,
}: {
  ticks: readonly { pct: number; ms: number }[];
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="sticky top-0 z-10 grid grid-cols-[minmax(168px,230px)_minmax(220px,1fr)_76px] items-center gap-3 border-b border-border bg-background px-4 py-2 text-[11px] font-semibold text-muted-foreground">
    <span>{labels.timelineHeaderRun}</span>
    <div className="relative flex items-center justify-between">
      <span className="sr-only">{labels.timelineHeaderTrack}</span>
      {ticks.map((tick) => (
        <span key={tick.pct} className="font-mono text-[10px] font-medium tabular-nums">
          {formatExecutionDuration(tick.ms, formatValue)}
        </span>
      ))}
    </div>
    <span className="text-right">{labels.timelineHeaderDuration}</span>
  </div>
);

const WaterfallRowIdentity = ({
  run,
  effectiveStatus,
  needsApproval,
  isFollowed,
  labels,
}: {
  run: AgentExecutionRun;
  effectiveStatus: AgentExecutionStatus;
  needsApproval: boolean;
  isFollowed: boolean;
  labels: AgentExecutionsScreenLabels;
}) => (
  <span className="flex min-w-0 flex-col gap-0.5">
    <span className="flex min-w-0 items-center gap-1.5">
      <ExecutionStatusIcon status={effectiveStatus} />
      <span className="truncate text-xs font-semibold text-foreground">{run.title}</span>
    </span>
    <span className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
      <span className="truncate">{run.agentName}</span>
      {needsApproval && (
        <span className="rounded-full bg-warning/14 px-1.5 py-0.5 text-[10px] font-medium text-warning">
          {labels.approvalRequiredTag}
        </span>
      )}
      {isFollowed && (
        <span className="inline-flex items-center gap-0.5 rounded-full bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
          <BellRing className="size-2.5" aria-hidden="true" />
          {labels.followingTag}
        </span>
      )}
    </span>
  </span>
);

const WaterfallRunTrack = ({
  run,
  totalTimelineMs,
  ticks,
  effectiveStatus,
  selected,
  formatValue,
}: {
  run: AgentExecutionRun;
  totalTimelineMs: number;
  ticks: readonly { pct: number; ms: number }[];
  effectiveStatus: AgentExecutionStatus;
  selected: boolean;
  formatValue?: (value: number) => string;
}) => {
  const bar = computeRunBarPercent(run, totalTimelineMs);
  return (
    <span className="relative block h-9 w-full rounded-lg bg-background">
      {ticks.map((tick) => (
        <span
          key={tick.pct}
          aria-hidden="true"
          style={{ left: `${tick.pct}%` }}
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-border"
        />
      ))}
      <span
        data-slot="agent-executions-bar"
        style={{ left: `${bar.leftPct}%`, width: `${bar.widthPct}%` }}
        className={agentExecutionsBarShellVariants({ status: effectiveStatus, selected })}
      >
        {run.stages.map((stage) => {
          const seg = computeStageSegmentPercent(stage, run.durationMs);
          return (
            <span
              key={stage.id}
              title={`${stage.label} (${formatExecutionDuration(stage.durationMs, formatValue)})`}
              style={{ left: `${seg.leftPct}%`, width: `${seg.widthPct}%` }}
              className={agentExecutionsStageSegmentVariants({
                kind: stage.kind,
                failed: stage.status === "failed",
              })}
            />
          );
        })}
      </span>
    </span>
  );
};

const WaterfallRunRow = (props: {
  run: AgentExecutionRun;
  totalTimelineMs: number;
  ticks: readonly { pct: number; ms: number }[];
  selected: boolean;
  effectiveStatus: AgentExecutionStatus;
  isFollowed: boolean;
  needsApproval: boolean;
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={props.selected}
    data-slot="agent-executions-row"
    data-run-id={props.run.id}
    onClick={props.onSelect}
    className={agentExecutionsRowVariants({ selected: props.selected })}
  >
    <WaterfallRowIdentity
      run={props.run}
      effectiveStatus={props.effectiveStatus}
      needsApproval={props.needsApproval}
      isFollowed={props.isFollowed}
      labels={props.labels}
    />
    <WaterfallRunTrack
      run={props.run}
      totalTimelineMs={props.totalTimelineMs}
      ticks={props.ticks}
      effectiveStatus={props.effectiveStatus}
      selected={props.selected}
      formatValue={props.formatValue}
    />
    <span className="flex flex-col items-end font-mono tabular-nums">
      <span className="text-xs font-semibold text-foreground">
        {formatExecutionDuration(props.run.durationMs, props.formatValue)}
      </span>
      <span className="text-[10px] text-muted-foreground">{props.run.startedAtLabel}</span>
    </span>
  </button>
);

export const ExecutionsWaterfallPane = (props: ExecutionsWaterfallPaneProps) => {
  const ticks = computeTimelineTicks(props.totalTimelineMs);
  return (
    <section
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={props.regionLabel}
      data-slot="agent-executions-waterfall"
      className={executionsScrollAreaClass}
    >
      <WaterfallAxisHeader ticks={ticks} labels={props.labels} formatValue={props.formatValue} />
      {props.runs.length === 0 ? (
        <div className="flex min-h-[220px] items-center justify-center p-6 text-xs text-muted-foreground">
          {props.labels.noMatchingRunsHint}
        </div>
      ) : (
        <div className="flex min-w-[520px] flex-col">
          {props.runs.map((run) => {
            const effectiveStatus = resolveEffectiveExecutionStatus(
              run,
              props.approvedIds,
              props.retriedIds,
            );
            const needsApproval =
              Boolean(run.pendingApproval) &&
              effectiveStatus === "awaiting_approval" &&
              !props.approvedIds.includes(run.id);
            return (
              <WaterfallRunRow
                key={run.id}
                run={run}
                totalTimelineMs={props.totalTimelineMs}
                ticks={ticks}
                selected={run.id === props.selectedRunId}
                effectiveStatus={effectiveStatus}
                isFollowed={props.followedIds.includes(run.id)}
                needsApproval={needsApproval}
                labels={props.labels}
                formatValue={props.formatValue}
                onSelect={() => props.onSelectRun(run)}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};
