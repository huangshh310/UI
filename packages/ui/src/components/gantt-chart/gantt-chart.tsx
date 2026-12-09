"use client";

import { useId, useState } from "react";
import { cn } from "@matt-ui/utils";
import { GanttViewportBody } from "./gantt-chart-rows.js";
import {
  gcBuildTicks,
  gcComputeRange,
  gcGetTodayPercent,
  gcTrackMinWidth,
} from "./gantt-chart-scale.js";
import { GanttInspectorStrip, GanttToolbar } from "./gantt-chart-toolbar.js";
import type { GanttChartProps, GanttGroup, GanttScale, GanttTask } from "./gantt-chart.types.js";
import { ganttShellVariants } from "./gantt-chart.variants.js";

function splitGanttProps(props: GanttChartProps) {
  const {
    tasks,
    groups,
    today,
    heading = "项目排期甘特图",
    size = "default",
    showInspector = true,
    className,
    "aria-label": ariaLabel,
    scale: _s,
    defaultScale: _ds,
    onScaleChange: _os,
    selectedTaskId: _st,
    onTaskClick: _ot,
    ...rest
  } = props;
  return { tasks, groups, today, heading, size, showInspector, className, ariaLabel, rest };
}

function useGanttState(props: GanttChartProps) {
  const [internalScale, setInternalScale] = useState<GanttScale>(props.defaultScale ?? "week");
  const [internalSelected, setInternalSelected] = useState<string | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  const activeScale = props.scale ?? internalScale;
  const activeTaskId = props.selectedTaskId !== undefined ? props.selectedTaskId : internalSelected;

  const setScale = (next: GanttScale) => {
    if (props.scale === undefined) setInternalScale(next);
    props.onScaleChange?.(next);
  };
  const selectTask = (task: GanttTask) => {
    if (props.selectedTaskId === undefined)
      setInternalSelected((p) => (p === task.id ? null : task.id));
    props.onTaskClick?.(task);
  };
  const toggleGroup = (groupId: string) => {
    setCollapsedIds((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };
  return {
    activeScale,
    activeTaskId,
    collapsedIds,
    setScale,
    selectTask,
    toggleGroup,
    setInternalSelected,
  };
}

function buildGroupBuckets(tasks: GanttTask[], groups?: GanttGroup[]) {
  if (!groups || groups.length === 0) return [{ group: null as GanttGroup | null, items: tasks }];
  const buckets = groups.map((group) => ({
    group: group as GanttGroup | null,
    items: tasks.filter((t) => t.groupId === group.id),
  }));
  const orphans = tasks.filter((t) => !t.groupId || !groups.some((g) => g.id === t.groupId));
  if (orphans.length > 0)
    buckets.push({ group: { id: "__other", label: "其他任务" }, items: orphans });
  return buckets;
}

function buildGanttRenderData(props: GanttChartProps, activeScale: GanttScale) {
  const range = gcComputeRange(props.tasks, props.today);
  const ticks = gcBuildTicks(range, activeScale);
  const todayPercent = gcGetTodayPercent(range, props.today);
  const minTrackPx = gcTrackMinWidth(activeScale, range.totalDays);
  const buckets = buildGroupBuckets(props.tasks, props.groups);
  return { range, ticks, todayPercent, minTrackPx, buckets };
}

export function GanttChart(props: GanttChartProps) {
  const { tasks, heading, size, showInspector, className, ariaLabel, rest } =
    splitGanttProps(props);
  const landmarkId = useId();
  const state = useGanttState(props);
  const renderData = buildGanttRenderData(props, state.activeScale);
  const selectedTask = showInspector
    ? (tasks.find((t) => t.id === state.activeTaskId) ?? null)
    : null;

  return (
    <section
      data-slot="gantt-chart"
      data-scale={state.activeScale}
      aria-label={ariaLabel ?? `甘特图 ${landmarkId}`}
      className={cn(ganttShellVariants({ size }), className)}
      {...rest}
    >
      <GanttToolbar
        heading={heading}
        activeScale={state.activeScale}
        hasToday={renderData.todayPercent !== null}
        onScaleSelect={state.setScale}
      />
      <section
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG 2.1.1：水平滚动容器需可键盘聚焦
        tabIndex={0}
        aria-label={`时间轴滚动区域 ${landmarkId}`}
        className="w-full overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <div style={{ minWidth: `${renderData.minTrackPx + 208}px` }}>
          <GanttViewportBody
            {...renderData}
            collapsedIds={state.collapsedIds}
            activeTaskId={state.activeTaskId}
            compact={size === "compact"}
            onToggleGroup={state.toggleGroup}
            onSelectTask={state.selectTask}
          />
        </div>
      </section>
      {selectedTask ? (
        <GanttInspectorStrip task={selectedTask} onClose={() => state.setInternalSelected(null)} />
      ) : null}
    </section>
  );
}
