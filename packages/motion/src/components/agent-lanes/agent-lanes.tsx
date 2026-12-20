"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { Sparkles } from "lucide-react";
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_AGENT_LANES_LABELS,
  formatLaneDuration,
  laneModel,
  type LaneModel,
} from "./agent-lanes.model.js";
import type { LaneActions } from "./agent-lanes.task.js";
import { LaneTimeline } from "./agent-lanes.timeline.js";
import type {
  AgentLanesData,
  AgentLanesLabels,
  AgentLanesProps,
  LaneAgent,
  LaneTask,
} from "./agent-lanes.types.js";
import { laneShell } from "./agent-lanes.variants.js";

const NO_AGENTS: readonly LaneAgent[] = [];
const NO_TASKS: readonly LaneTask[] = [];

function nativeArticleProps<TSource>(props: AgentLanesProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    span: _span,
    now: _now,
    openTaskId: _openTaskId,
    defaultOpenTaskId: _defaultOpenTaskId,
    onOpenTaskIdChange: _onOpenTaskIdChange,
    onApprove: _onApprove,
    onReject: _onReject,
    onOpen: _onOpen,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useLaneTime(now: number | undefined, active: boolean) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (now !== undefined || !active) return;
    const update = () => setTime(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [now, active]);
  return now ?? time;
}

function LaneHeader({
  titleId,
  title,
  model,
  span,
  formatValue,
  labels,
  showCounts,
}: {
  titleId: string;
  title: ReactNode;
  model: LaneModel;
  span: number;
  formatValue: (ms: number) => string;
  labels: AgentLanesLabels;
  showCounts: boolean;
}) {
  return (
    <div
      data-slot="agent-lanes-header"
      className="flex min-h-12 flex-wrap items-center gap-x-2.5 gap-y-1 border-0 border-b border-solid border-border px-3 py-2 @min-[520px]/lanes:px-4"
    >
      <span id={titleId} className="inline-flex items-center gap-2 text-[13px] font-medium">
        <Sparkles size={14} aria-hidden className="text-(--lane-blue)" />
        {title}
      </span>
      {showCounts && model.running > 0 && (
        <span className="hidden items-center gap-1.5 text-muted-foreground @min-[390px]/lanes:inline-flex">
          <span className="size-1.5 rounded-full bg-(--lane-blue)" />
          {labels.runningCount(model.running)}
        </span>
      )}
      {showCounts && (
        <output aria-live="polite" className="inline-flex items-center gap-1.5 text-warning">
          {model.waiting > 0 ? (
            <>
              <span className="size-1.5 rounded-full bg-warning" />
              {labels.waitingCount(model.waiting)}
            </>
          ) : (
            <span className="sr-only">{labels.noWaiting}</span>
          )}
        </output>
      )}
      <span className="ml-auto rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
        {labels.windowSpan(formatValue(span))}
      </span>
    </div>
  );
}

function useLanesOpenTask(
  openTaskId: string | null | undefined,
  defaultOpenTaskId: string | null | undefined,
  onOpenTaskIdChange: ((taskId: string | null) => void) | undefined,
) {
  const [innerOpenTaskId, setInnerOpenTaskId] = useState<string | null>(defaultOpenTaskId ?? null);
  const activeId = openTaskId !== undefined ? openTaskId : innerOpenTaskId;
  const setActiveId = (id: string | null) => {
    if (openTaskId === undefined) setInnerOpenTaskId(id);
    onOpenTaskIdChange?.(id);
  };
  return { openTaskId: activeId, setOpenTaskId: setActiveId };
}

function useLanesState<TSource>(props: AgentLanesProps<TSource>) {
  const adapted = useAdaptedData(props);
  const agents = adapted?.agents ?? NO_AGENTS;
  const tasks = adapted?.tasks ?? NO_TASKS;
  const status: DataStatus = resolveDataStatus(props.status, agents.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_LANES_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatValue = props.formatValue ?? ((ms: number) => formatLaneDuration(ms, labels));
  const clock = useLaneTime(props.now, status === "success");
  const windowMs = Math.max(1, props.span ?? 1800000);
  const model = useMemo(
    () => laneModel(agents, tasks, clock, windowMs),
    [agents, tasks, clock, windowMs],
  );
  const { openTaskId, setOpenTaskId } = useLanesOpenTask(
    props.openTaskId,
    props.defaultOpenTaskId,
    props.onOpenTaskIdChange,
  );
  const actions: LaneActions = {
    openTaskId,
    setOpenTaskId,
    onApprove: props.onApprove,
    onReject: props.onReject,
    onOpen: props.onOpen,
    formatValue,
    labels,
  };
  return { status, labels, formatValue, windowMs, model, actions };
}

export function AgentLanes<TSource = AgentLanesData>(props: AgentLanesProps<TSource>) {
  const { status, labels, formatValue, windowMs, model, actions } = useLanesState(props);
  const titleId = useId();
  return (
    <article
      {...nativeArticleProps(props)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-lanes"
      data-status={status}
      className={cn(laneShell, props.className)}
    >
      <LaneHeader
        titleId={titleId}
        title={props.title ?? labels.title}
        model={model}
        span={windowMs}
        formatValue={formatValue}
        labels={labels}
        showCounts={status === "success"}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="p-4"
      >
        <LaneTimeline model={model} span={windowMs} actions={actions} />
      </DataState>
    </article>
  );
}
