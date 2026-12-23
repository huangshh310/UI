"use client";

/**
 * WorkflowBuilderScreen 顶部运行控制条与试运行执行轨迹条。
 */
import { CheckCircle2, Clock, Loader2, Play, RotateCcw, Workflow } from "lucide-react";
import {
  formatBuilderNumber,
  getBuilderRunStatusLabel,
} from "./workflow-builder-screen.a-model.js";
import type {
  WorkflowBuilderLabels,
  WorkflowBuilderRunStatus,
  WorkflowBuilderStepTrace,
} from "./workflow-builder-screen.types.js";
import {
  builderPrimaryButtonClass,
  builderSecondaryButtonClass,
  workflowBuilderRunBadgeVariants,
  workflowBuilderTraceChipVariants,
} from "./workflow-builder-screen.variants.js";

export interface BuilderTopBarProps {
  title: string;
  subtitle?: string;
  nodeCount: number;
  edgeCount: number;
  runStatus: WorkflowBuilderRunStatus;
  totalDurationMs: number;
  hasTraces: boolean;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onRunWorkflow: () => void;
  onResetRun: () => void;
}

const BuilderTopBarTitle = (
  props: Pick<
    BuilderTopBarProps,
    "title" | "subtitle" | "nodeCount" | "edgeCount" | "runStatus" | "labels" | "formatValue"
  >,
) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Workflow className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="hidden text-[11px] text-muted-foreground @[640px]:inline">工作流 /</span>
      <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">{props.title}</h2>
    </div>
    <span className={workflowBuilderRunBadgeVariants({ status: props.runStatus })}>
      {getBuilderRunStatusLabel(props.runStatus, props.labels)}
    </span>
    <span className="hidden truncate text-[11px] text-muted-foreground tabular-nums @[760px]:inline">
      {props.subtitle ? `${props.subtitle} · ` : ""}
      {props.labels.nodesCount(formatBuilderNumber(props.nodeCount, props.formatValue))} ·{" "}
      {props.labels.edgesCount(formatBuilderNumber(props.edgeCount, props.formatValue))}
    </span>
  </div>
);

const BuilderTopBarActions = (
  props: Pick<
    BuilderTopBarProps,
    | "nodeCount"
    | "runStatus"
    | "totalDurationMs"
    | "hasTraces"
    | "labels"
    | "formatValue"
    | "onRunWorkflow"
    | "onResetRun"
  >,
) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    {props.hasTraces && (
      <span className="inline-flex h-7 items-center gap-1 rounded-lg bg-secondary/70 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
        <Clock className="size-3 text-muted-foreground" aria-hidden="true" />
        {props.labels.totalDurationLabel(
          formatBuilderNumber(props.totalDurationMs, props.formatValue),
        )}
      </span>
    )}
    {props.hasTraces && (
      <button
        type="button"
        disabled={props.runStatus === "running"}
        onClick={props.onResetRun}
        className={builderSecondaryButtonClass}
      >
        <RotateCcw className="size-3" aria-hidden="true" />
        {props.labels.resetRun}
      </button>
    )}
    <button
      type="button"
      disabled={props.runStatus === "running" || props.nodeCount === 0}
      onClick={props.onRunWorkflow}
      className={builderPrimaryButtonClass}
    >
      <Play className="size-3" aria-hidden="true" />
      {props.runStatus === "running" ? props.labels.runningWorkflow : props.labels.runWorkflow}
    </button>
  </div>
);

export const BuilderTopBar = (props: BuilderTopBarProps) => (
  <header
    data-slot="workflow-builder-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <BuilderTopBarTitle
      title={props.title}
      subtitle={props.subtitle}
      nodeCount={props.nodeCount}
      edgeCount={props.edgeCount}
      runStatus={props.runStatus}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <BuilderTopBarActions
      nodeCount={props.nodeCount}
      runStatus={props.runStatus}
      totalDurationMs={props.totalDurationMs}
      hasTraces={props.hasTraces}
      labels={props.labels}
      formatValue={props.formatValue}
      onRunWorkflow={props.onRunWorkflow}
      onResetRun={props.onResetRun}
    />
  </header>
);

const BuilderTraceStepItem = ({
  trace,
  index,
  labels,
  formatValue,
  onSelectNode,
}: {
  trace: WorkflowBuilderStepTrace;
  index: number;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
}) => (
  <li className="shrink-0">
    <button
      type="button"
      data-slot="workflow-trace-step"
      data-status={trace.status}
      onClick={() => onSelectNode(trace.nodeId)}
      className={workflowBuilderTraceChipVariants({ status: trace.status })}
    >
      {trace.status === "completed" && (
        <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />
      )}
      {trace.status === "running" && (
        <Loader2
          className="size-3 shrink-0 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
      <span>
        {index + 1}. {trace.nodeName}
      </span>
      {trace.status === "completed" && (
        <span className="font-mono tabular-nums">
          {labels.stepDurationLabel(formatBuilderNumber(trace.durationMs, formatValue))}
        </span>
      )}
    </button>
  </li>
);

export const BuilderTraceBar = ({
  traces,
  labels,
  formatValue,
  onSelectNode,
}: {
  traces: readonly WorkflowBuilderStepTrace[];
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
}) => {
  if (traces.length === 0) return null;

  return (
    <section
      data-slot="workflow-builder-trace-bar"
      className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-border/60 bg-card px-4 py-1.5"
    >
      <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
        {labels.traceHeading}
      </span>
      <ol className="m-0 flex list-none items-center gap-1.5 p-0">
        {traces.map((trace, index) => (
          <BuilderTraceStepItem
            key={trace.nodeId}
            trace={trace}
            index={index}
            labels={labels}
            formatValue={formatValue}
            onSelectNode={onSelectNode}
          />
        ))}
      </ol>
    </section>
  );
};
