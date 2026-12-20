"use client";

/**
 * FanoutGrid：把一次大任务分发给多个 worker 的实时网格。
 * 业务数据由使用者通过 data 与可选 adapter 提供，非成功态保持顶栏框架可见。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { useFanoutAnnouncement, useFanoutInteraction } from "./fan-out-grid.hooks.js";
import { fanoutDollars, fanoutSummarize, mergeFanoutLabels } from "./fan-out-grid.model.js";
import type {
  FanoutGridData,
  FanoutGridProps,
  FanoutTask,
  FanoutTaskStatus,
} from "./fan-out-grid.types.js";
import { fanoutGridRoot } from "./fan-out-grid.variants.js";
import { FanoutGridView } from "./fan-out-grid.view.js";

const EMPTY_TASKS: readonly FanoutTask[] = [];

function nativeDivProps<TSource>(props: FanoutGridProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    job: _job,
    workers: _workers,
    now: _now,
    filter: _filter,
    defaultFilter: _defaultFilter,
    onFilterChange: _onFilterChange,
    selectedTaskId: _selectedTaskId,
    defaultSelectedTaskId: _defaultSelectedTaskId,
    onRetryFailed: _onRetryFailed,
    onSelect: _onSelect,
    formatCost: _formatCost,
    formatValue: _formatValue,
    formatDuration: _formatDuration,
    title: _title,
    icon: _icon,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useFanoutFilter(
  filter: FanoutTaskStatus | null | undefined,
  defaultFilter: FanoutTaskStatus | null | undefined,
  onFilterChange?: (status: FanoutTaskStatus | null) => void,
) {
  const [inner, setInner] = useState<FanoutTaskStatus | null>(defaultFilter ?? null);
  const activeFilter = filter !== undefined ? filter : inner;
  const toggleFilter = (target: FanoutTaskStatus) => {
    const next = activeFilter === target ? null : target;
    if (filter === undefined) setInner(next);
    onFilterChange?.(next);
  };
  return { activeFilter, toggleFilter };
}

function useFanoutController<TSource>(props: FanoutGridProps<TSource>) {
  const adapted = useAdaptedData(props);
  const tasks = adapted ?? EMPTY_TASKS;
  const labels = useMemo(() => mergeFanoutLabels(props.labels), [props.labels]);
  const status = resolveDataStatus(props.status, adapted === undefined || tasks.length === 0);
  const now = props.now ?? 0;
  const formatCost = props.formatCost ?? props.formatValue ?? fanoutDollars;
  const tipId = `${useId()}-tip`;
  const summary = useMemo(
    () => fanoutSummarize(tasks, props.workers, now),
    [tasks, props.workers, now],
  );
  const failedIds = useMemo(
    () => tasks.filter((task) => task.status === "failed").map((task) => task.id),
    [tasks],
  );
  const interaction = useFanoutInteraction(
    tasks,
    props.selectedTaskId,
    props.defaultSelectedTaskId,
    props.onSelect,
  );
  const announcement = useFanoutAnnouncement(tasks, summary.done, summary.failed, labels);
  const { activeFilter, toggleFilter } = useFanoutFilter(
    props.filter,
    props.defaultFilter,
    props.onFilterChange,
  );
  return {
    tasks,
    labels,
    status,
    now,
    formatCost,
    tipId,
    summary,
    failedIds,
    interaction,
    announcement,
    activeFilter,
    toggleFilter,
  };
}

export function FanoutGrid<TSource = FanoutGridData>(props: FanoutGridProps<TSource>) {
  const c = useFanoutController(props);
  return (
    <FanoutGridView
      className={cn(fanoutGridRoot, props.className)}
      rootProps={nativeDivProps(props)}
      announcement={c.announcement}
      stateSlot={{
        status: c.status,
        error: props.error,
        onRetry: props.onRetry,
        loadingState: props.loadingState,
        emptyState: props.emptyState,
        errorState: props.errorState,
      }}
      bar={{
        title: props.title ?? c.labels.title,
        job: props.job,
        icon: props.icon,
        summary: c.summary,
        showSummary: c.status === "success",
        labels: c.labels,
        formatCost: c.formatCost,
        formatDuration: props.formatDuration,
      }}
      panel={{
        tasks: c.tasks,
        failedIds: c.failedIds,
        summary: c.summary,
        ...c.interaction,
        filter: c.activeFilter,
        tipId: c.tipId,
        now: c.now,
        labels: c.labels,
        formatCost: c.formatCost,
        formatDuration: props.formatDuration,
        onToggleFilter: c.toggleFilter,
        onRetryFailed: props.onRetryFailed,
      }}
    />
  );
}
