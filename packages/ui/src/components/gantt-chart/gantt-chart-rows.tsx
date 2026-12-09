"use client";

import { ChevronDown, ChevronRight, Diamond } from "lucide-react";
import { cn } from "@matt-ui/utils";
import {
  gcFormatShortDate,
  gcGetBarGeometry,
  type GanttRange,
  type GanttTimelineTick,
} from "./gantt-chart-scale.js";
import type { GanttGroup, GanttTask } from "./gantt-chart.types.js";
import {
  ganttBarProgressMap,
  ganttBarSurfaceMap,
  ganttDotToneMap,
} from "./gantt-chart.variants.js";

export function GanttScaleHeader({ ticks }: { ticks: GanttTimelineTick[] }) {
  return (
    <div className="flex border-b border-border/75 bg-muted/35">
      <div className="w-44 shrink-0 border-r border-border/70 px-3 py-2 text-xs font-medium text-muted-foreground sm:w-52">
        任务与阶段
      </div>
      <div className="relative h-9 flex-1">
        {ticks.map((tick) => (
          <div
            key={tick.key}
            style={{ left: `${tick.leftPercent}%`, width: `${tick.widthPercent}%` }}
            className="absolute inset-y-0 flex items-center gap-1.5 overflow-hidden border-l border-border/60 px-2 font-mono text-[11px] whitespace-nowrap text-muted-foreground tabular-nums"
          >
            {tick.label ? <span className="font-medium text-foreground">{tick.label}</span> : null}
            {tick.sublabel ? (
              <span className="hidden text-[10px] sm:inline">{tick.sublabel}</span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GanttGroupHeaderRow(props: {
  group: GanttGroup;
  taskCount: number;
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex border-b border-border/70 bg-muted/30">
      <button
        type="button"
        onClick={props.onToggle}
        aria-expanded={!props.collapsed}
        className="flex w-44 shrink-0 items-center gap-1.5 border-r border-border/70 px-3 py-2 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:w-52"
      >
        {props.collapsed ? (
          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <span className="truncate text-xs font-semibold text-foreground">{props.group.label}</span>
        <span className="ml-auto rounded-full border border-border/70 bg-background px-1.5 font-mono text-[10px] text-muted-foreground tabular-nums">
          {props.taskCount}
        </span>
      </button>
      <div className="flex flex-1 items-center px-3 text-[11px] text-muted-foreground">
        {props.group.subtitle ?? ""}
      </div>
    </div>
  );
}

function GanttMilestonePin({
  task,
  leftPercent,
  selected,
  onSelect,
}: {
  task: GanttTask;
  leftPercent: number;
  selected: boolean;
  onSelect: (task: GanttTask) => void;
}) {
  const anchorAlign = leftPercent > 78 ? "-translate-x-full" : "-translate-x-1/2";
  return (
    <button
      type="button"
      onClick={() => onSelect(task)}
      aria-pressed={selected}
      style={{ left: `${leftPercent}%` }}
      className={cn(
        "absolute top-1/2 z-20 inline-flex -translate-y-1/2 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium text-foreground shadow-2xs transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        anchorAlign,
        ganttBarSurfaceMap[task.tone ?? "signal"],
        selected && "ring-2 ring-ring",
      )}
    >
      <Diamond className="size-3 shrink-0 text-foreground" aria-hidden="true" />
      <span className="whitespace-nowrap">{task.title}</span>
      <span className="sr-only">（里程碑，{gcFormatShortDate(task.start)}）</span>
    </button>
  );
}

function GanttTaskBar(props: {
  task: GanttTask;
  range: GanttRange;
  selected: boolean;
  compact: boolean;
  onSelect: (task: GanttTask) => void;
}) {
  const tone = props.task.tone ?? "signal";
  const progress = Math.max(0, Math.min(100, props.task.progress ?? 0));
  const geo = gcGetBarGeometry(props.task, props.range);
  if (props.task.milestone) {
    return (
      <GanttMilestonePin
        task={props.task}
        leftPercent={geo.leftPercent}
        selected={props.selected}
        onSelect={props.onSelect}
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => props.onSelect(props.task)}
      aria-pressed={props.selected}
      style={{ left: `${geo.leftPercent}%`, width: `${geo.widthPercent}%` }}
      className={cn(
        "group absolute top-1/2 z-20 flex -translate-y-1/2 items-center overflow-hidden rounded-lg border text-left shadow-2xs transition-all hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        props.compact ? "h-6 px-2 text-[11px]" : "h-7 px-2.5 text-xs",
        ganttBarSurfaceMap[tone],
        props.selected && "ring-2 ring-ring",
      )}
    >
      <span
        aria-hidden="true"
        style={{ width: `${progress}%` }}
        className={cn("pointer-events-none absolute inset-y-0 left-0", ganttBarProgressMap[tone])}
      />
      <span className="relative z-10 truncate font-medium text-foreground">{props.task.title}</span>
      {!props.compact && progress > 0 ? (
        <span className="relative z-10 ml-auto pl-2 font-mono text-[10px] font-semibold text-foreground tabular-nums">
          {progress}%
        </span>
      ) : null}
      <span className="sr-only">
        （{gcFormatShortDate(props.task.start)} 至 {gcFormatShortDate(props.task.end)}）
      </span>
    </button>
  );
}

interface GanttTaskRowProps {
  task: GanttTask;
  range: GanttRange;
  ticks: GanttTimelineTick[];
  todayPercent: number | null;
  selected: boolean;
  compact: boolean;
  onSelect: (task: GanttTask) => void;
}

export function GanttTaskRow(p: GanttTaskRowProps) {
  return (
    <div
      data-slot="gantt-task-row"
      className={cn(
        "flex border-b border-border/55 transition-colors hover:bg-muted/20",
        p.selected && "bg-muted/35",
      )}
    >
      <div className="flex w-44 shrink-0 items-center justify-between gap-2 border-r border-border/70 px-3 py-2 sm:w-52">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn("size-2 shrink-0 rounded-full", ganttDotToneMap[p.task.tone ?? "signal"])}
            aria-hidden="true"
          />
          <span className="truncate font-medium text-foreground">{p.task.title}</span>
        </div>
        {p.task.assignee && !p.compact ? (
          <span className="shrink-0 text-[11px] text-muted-foreground">{p.task.assignee}</span>
        ) : null}
      </div>
      <div className={cn("relative flex-1", p.compact ? "h-9" : "h-11")}>
        {p.ticks.map((tick) => (
          <span
            key={tick.key}
            aria-hidden="true"
            style={{ left: `${tick.leftPercent}%` }}
            className="pointer-events-none absolute inset-y-0 border-l border-border/45"
          />
        ))}
        {p.todayPercent !== null ? (
          <span
            aria-hidden="true"
            style={{ left: `${p.todayPercent}%` }}
            className="pointer-events-none absolute inset-y-0 z-10 w-px bg-signal"
          />
        ) : null}
        <GanttTaskBar
          task={p.task}
          range={p.range}
          selected={p.selected}
          compact={p.compact}
          onSelect={p.onSelect}
        />
      </div>
    </div>
  );
}

export function GanttViewportBody(props: {
  buckets: Array<{ group: GanttGroup | null; items: GanttTask[] }>;
  ticks: GanttTimelineTick[];
  range: GanttRange;
  todayPercent: number | null;
  collapsedIds: Record<string, boolean>;
  activeTaskId: string | null;
  compact: boolean;
  onToggleGroup: (groupId: string) => void;
  onSelectTask: (task: GanttTask) => void;
}) {
  return (
    <>
      <GanttScaleHeader ticks={props.ticks} />
      {props.buckets.map((bucket) => {
        const gid = bucket.group?.id ?? "__all";
        const collapsed = Boolean(bucket.group && props.collapsedIds[gid]);
        return (
          <div key={gid}>
            {bucket.group ? (
              <GanttGroupHeaderRow
                group={bucket.group}
                taskCount={bucket.items.length}
                collapsed={collapsed}
                onToggle={() => props.onToggleGroup(gid)}
              />
            ) : null}
            {!collapsed
              ? bucket.items.map((task) => (
                  <GanttTaskRow
                    key={task.id}
                    task={task}
                    range={props.range}
                    ticks={props.ticks}
                    todayPercent={props.todayPercent}
                    selected={props.activeTaskId === task.id}
                    compact={props.compact}
                    onSelect={props.onSelectTask}
                  />
                ))
              : null}
          </div>
        );
      })}
    </>
  );
}
