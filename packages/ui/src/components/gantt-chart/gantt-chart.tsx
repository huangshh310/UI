"use client";

/**
 * GanttChart：分组式项目甘特图。
 * 业务数据由使用者通过 data 与可选 adapter 提供，非成功态保持顶栏框架可见。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { GanttViewportBody } from "./gantt-chart-rows.js";
import {
  DEFAULT_GANTT_LABELS,
  gcBuildTicks,
  gcComputeRange,
  gcDefaultFormatDate,
  gcDefaultFormatValue,
  gcGetTodayPercent,
  gcTrackMinWidth,
} from "./gantt-chart-scale.js";
import { GanttInspectorStrip, GanttToolbar } from "./gantt-chart-toolbar.js";
import type {
  GanttChartBaseProps,
  GanttChartData,
  GanttChartProps,
  GanttGroup,
  GanttScale,
  GanttTask,
} from "./gantt-chart.types.js";
import { ganttShellVariants } from "./gantt-chart.variants.js";

const EMPTY_TASKS: readonly GanttTask[] = [];

function nativeSectionProps<TSource>(props: GanttChartProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    scale: _scale,
    defaultScale: _defaultScale,
    onScaleChange: _onScaleChange,
    today: _today,
    selectedTaskId: _selectedTaskId,
    defaultSelectedTaskId: _defaultSelectedTaskId,
    onSelectedTaskChange: _onSelectedTaskChange,
    onTaskClick: _onTaskClick,
    collapsedGroupIds: _collapsedGroupIds,
    defaultCollapsedGroupIds: _defaultCollapsedGroupIds,
    onCollapsedGroupsChange: _onCollapsedGroupsChange,
    heading: _heading,
    size: _size,
    showInspector: _showInspector,
    formatDate: _formatDate,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
}

function useGanttState(props: GanttChartBaseProps) {
  const [innerScale, setInnerScale] = useState<GanttScale>(props.defaultScale ?? "week");
  const [innerSelected, setInnerSelected] = useState<string | null>(
    props.defaultSelectedTaskId ?? null,
  );
  const [innerCollapsed, setInnerCollapsed] = useState<string[]>(() => [
    ...(props.defaultCollapsedGroupIds ?? []),
  ]);

  const activeScale = props.scale ?? innerScale;
  const activeTaskId = props.selectedTaskId !== undefined ? props.selectedTaskId : innerSelected;
  const collapsedList = props.collapsedGroupIds ?? innerCollapsed;
  const collapsedSet = useMemo(() => new Set(collapsedList), [collapsedList]);

  const setScale = (next: GanttScale) => {
    if (props.scale === undefined) setInnerScale(next);
    props.onScaleChange?.(next);
  };
  const updateSelected = (nextId: string | null) => {
    if (props.selectedTaskId === undefined) setInnerSelected(nextId);
    props.onSelectedTaskChange?.(nextId);
  };
  const selectTask = (task: GanttTask) => {
    updateSelected(activeTaskId === task.id ? null : task.id);
    props.onTaskClick?.(task);
  };
  const toggleGroup = (groupId: string) => {
    const next = collapsedSet.has(groupId)
      ? collapsedList.filter((id) => id !== groupId)
      : [...collapsedList, groupId];
    if (props.collapsedGroupIds === undefined) setInnerCollapsed(next);
    props.onCollapsedGroupsChange?.(next);
  };
  return {
    activeScale,
    activeTaskId,
    collapsedSet,
    setScale,
    selectTask,
    updateSelected,
    toggleGroup,
  };
}

function buildGroupBuckets(
  tasks: readonly GanttTask[],
  groups: readonly GanttGroup[] | undefined,
  otherLabel: string,
) {
  if (!groups || groups.length === 0)
    return [{ group: null as GanttGroup | null, items: [...tasks] }];
  const buckets = groups.map((group) => ({
    group: group as GanttGroup | null,
    items: tasks.filter((t) => t.groupId === group.id),
  }));
  const orphans = tasks.filter((t) => !t.groupId || !groups.some((g) => g.id === t.groupId));
  if (orphans.length > 0)
    buckets.push({ group: { id: "__other", label: otherLabel }, items: orphans });
  return buckets;
}

function findSelectedTask(
  status: string,
  showInspector: boolean | undefined,
  tasks: readonly GanttTask[],
  activeTaskId: string | null,
): GanttTask | null {
  if (status !== "success" || showInspector === false || activeTaskId === null) return null;
  return tasks.find((t) => t.id === activeTaskId) ?? null;
}

function useGanttController<TSource>(props: GanttChartProps<TSource>) {
  const landmarkId = useId();
  const adapted = useAdaptedData(props);
  const tasks = adapted?.tasks ?? EMPTY_TASKS;
  const groups = adapted?.groups;
  const labels = useMemo(() => ({ ...DEFAULT_GANTT_LABELS, ...props.labels }), [props.labels]);
  const formatDate = props.formatDate ?? gcDefaultFormatDate;
  const formatValue = props.formatValue ?? gcDefaultFormatValue;
  const status = resolveDataStatus(props.status, adapted === undefined || tasks.length === 0);
  const state = useGanttState(props);
  const renderData = useMemo(() => {
    const range = gcComputeRange(tasks, props.today);
    return {
      range,
      ticks: gcBuildTicks(range, state.activeScale, formatDate, labels.weekSublabel),
      todayPercent: gcGetTodayPercent(range, props.today),
      minTrackPx: gcTrackMinWidth(state.activeScale, range.totalDays),
      buckets: buildGroupBuckets(tasks, groups, labels.otherGroup),
    };
  }, [
    tasks,
    groups,
    props.today,
    state.activeScale,
    formatDate,
    labels.weekSublabel,
    labels.otherGroup,
  ]);
  const selectedTask = findSelectedTask(status, props.showInspector, tasks, state.activeTaskId);
  return { landmarkId, labels, formatDate, formatValue, status, state, renderData, selectedTask };
}

type GanttController = ReturnType<typeof useGanttController>;

function GanttChartContent({ c, size }: { c: GanttController; size: "default" | "compact" }) {
  return (
    <>
      <section
        data-slot="gantt-viewport"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG 2.1.1：水平滚动容器需可键盘聚焦
        tabIndex={0}
        aria-label={`${c.labels.scrollRegion} ${c.landmarkId}`}
        className="w-full overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <div style={{ minWidth: `${c.renderData.minTrackPx + 208}px` }}>
          <GanttViewportBody
            {...c.renderData}
            collapsedSet={c.state.collapsedSet}
            activeTaskId={c.state.activeTaskId}
            compact={size === "compact"}
            labels={c.labels}
            formatDate={c.formatDate}
            formatValue={c.formatValue}
            onToggleGroup={c.state.toggleGroup}
            onSelectTask={c.state.selectTask}
          />
        </div>
      </section>
      {c.selectedTask ? (
        <GanttInspectorStrip
          task={c.selectedTask}
          labels={c.labels}
          formatDate={c.formatDate}
          formatValue={c.formatValue}
          onClose={() => c.state.updateSelected(null)}
        />
      ) : null}
    </>
  );
}

export function GanttChart<TSource = GanttChartData>(props: GanttChartProps<TSource>) {
  const c = useGanttController(props);
  const size = props.size ?? "default";

  return (
    <section
      data-slot="gantt-chart"
      data-scale={c.state.activeScale}
      data-status={c.status}
      aria-busy={c.status === "loading" || undefined}
      aria-label={props["aria-label"] ?? `${c.labels.region} ${c.landmarkId}`}
      className={cn(ganttShellVariants({ size }), props.className)}
      {...nativeSectionProps(props)}
    >
      <GanttToolbar
        heading={props.heading ?? c.labels.heading}
        activeScale={c.state.activeScale}
        hasToday={c.status === "success" && c.renderData.todayPercent !== null}
        labels={c.labels}
        onScaleSelect={c.state.setScale}
      />
      <DataState
        status={c.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={c.labels}
        className="m-4"
      >
        <GanttChartContent c={c} size={size} />
      </DataState>
    </section>
  );
}
