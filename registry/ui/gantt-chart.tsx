// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * GanttChart：分组式项目甘特图。
 * 业务数据由使用者通过 data 与可选 adapter 提供，非成功态保持顶栏框架可见。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ChevronDown, ChevronRight, Diamond, Flag, GanttChartSquare, User, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const ganttShellVariants = cva(
  [
    "relative flex flex-col overflow-hidden rounded-2xl border border-border/80",
    "bg-card text-card-foreground shadow-[0_14px_34px_-22px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.65)]",
    "dark:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]",
  ].join(" "),
  {
    variants: {
      size: {
        default: "text-sm",
        compact: "text-xs",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export const ganttBarSurfaceMap: Record<GanttTone, string> = {
  signal: "border-signal/40 bg-signal/12 dark:bg-signal/22",
  info: "border-info/40 bg-info/12 dark:bg-info/22",
  success: "border-success/40 bg-success/12 dark:bg-success/20",
  warning: "border-warning/45 bg-warning/14 dark:bg-warning/20",
  destructive: "border-destructive/40 bg-destructive/12 dark:bg-destructive/22",
};

export const ganttBarProgressMap: Record<GanttTone, string> = {
  signal: "bg-signal/26 dark:bg-signal/38",
  info: "bg-info/26 dark:bg-info/38",
  success: "bg-success/26 dark:bg-success/36",
  warning: "bg-warning/28 dark:bg-warning/36",
  destructive: "bg-destructive/26 dark:bg-destructive/38",
};

export const ganttDotToneMap: Record<GanttTone, string> = {
  signal: "bg-signal",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};
export type GanttScale = "day" | "week" | "month";

export type GanttTone = "signal" | "info" | "success" | "warning" | "destructive";

/** 日期格式化场景：short 详情与无障碍读数、tick 日/周刻度标签、month 按月刻度标签 */
export type GanttDateFormat = "short" | "tick" | "month";

export interface GanttGroup {
  /** 分组唯一标识 */
  id: string;
  /** 分组标题 */
  label: string;
  /** 分组副标题说明 */
  subtitle?: string;
}

export interface GanttTask {
  /** 任务唯一标识 */
  id: string;
  /** 任务名称 */
  title: string;
  /** 开始日期 */
  start: Date;
  /** 结束日期 */
  end: Date;
  /** 所属分组标识（省略时归入默认轨道） */
  groupId?: string;
  /** 完成进度（0 - 100） */
  progress?: number;
  /** 语义色调 */
  tone?: GanttTone;
  /** 是否以菱形里程碑节点呈现 */
  milestone?: boolean;
  /** 负责人或主理人 */
  assignee?: string;
  /** 备注详情 */
  note?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface GanttChartData {
  /** 任务条目列表 */
  tasks: readonly GanttTask[];
  /** 可选任务分组 */
  groups?: readonly GanttGroup[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface GanttChartLabels extends DataStateLabels {
  heading: string;
  region: string;
  scrollRegion: string;
  todayLine: string;
  scaleLegend: string;
  scaleDay: string;
  scaleWeek: string;
  scaleMonth: string;
  taskColumn: string;
  otherGroup: string;
  milestone: string;
  milestoneAria: (dateText: string) => string;
  taskRangeAria: (startText: string, endText: string) => string;
  progress: (formatted: string) => string;
  closeInspector: string;
  weekSublabel: (weekNumber: number) => string;
}

export interface GanttChartBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  /** 受控时间刻度 */
  scale?: GanttScale;
  /** 非受控初始时间刻度（默认 "week"） */
  defaultScale?: GanttScale;
  /** 刻度切换回调 */
  onScaleChange?: (scale: GanttScale) => void;
  /** 参照“今日”的基准线日期 */
  today?: Date;
  /** 受控选中任务 ID；null 表示未选中 */
  selectedTaskId?: string | null;
  /** 非受控初始选中任务 ID */
  defaultSelectedTaskId?: string | null;
  /** 选中任务变化回调（点击任务条切换或关闭底部详情条时触发） */
  onSelectedTaskChange?: (taskId: string | null) => void;
  /** 点击任务条或里程碑时的回调 */
  onTaskClick?: (task: GanttTask) => void;
  /** 受控已折叠的分组 ID 列表 */
  collapsedGroupIds?: readonly string[];
  /** 非受控初始折叠的分组 ID 列表 */
  defaultCollapsedGroupIds?: readonly string[];
  /** 折叠分组列表变化回调 */
  onCollapsedGroupsChange?: (groupIds: string[]) => void;
  /** 顶部标题；省略时取 labels.heading */
  heading?: ReactNode;
  /** 面板密度 */
  size?: "default" | "compact";
  /** 是否在底部展示选中任务详情条（默认 true） */
  showInspector?: boolean;
  /** 覆盖日期格式化；默认实现不写死运行环境地区 */
  formatDate?: (date: Date, format: GanttDateFormat) => string;
  /** 覆盖任务进度数值格式化 */
  formatValue?: (progress: number) => string;
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<GanttChartLabels>;
}

export type GanttChartProps<TSource = GanttChartData> = GanttChartBaseProps &
  DataSourceProps<GanttChartData, TSource>;
function GanttScaleHeader({
  ticks,
  taskColumnLabel,
}: {
  ticks: GanttTimelineTick[];
  taskColumnLabel: string;
}) {
  return (
    <div data-slot="gantt-scale-header" className="flex border-b border-border/75 bg-muted/35">
      <div className="w-44 shrink-0 border-r border-border/70 px-3 py-2 text-xs font-medium text-muted-foreground sm:w-52">
        {taskColumnLabel}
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

function GanttGroupHeaderRow(props: {
  group: GanttGroup;
  taskCount: number;
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <div data-slot="gantt-group-header" className="flex border-b border-border/70 bg-muted/30">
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
  ariaText,
  onSelect,
}: {
  task: GanttTask;
  leftPercent: number;
  selected: boolean;
  ariaText: string;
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
        "absolute top-1/2 z-20 inline-flex -translate-y-1/2 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium text-foreground shadow-2xs transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        anchorAlign,
        ganttBarSurfaceMap[task.tone ?? "signal"],
        selected && "ring-2 ring-ring",
      )}
    >
      <Diamond className="size-3 shrink-0 text-foreground" aria-hidden="true" />
      <span className="whitespace-nowrap">{task.title}</span>
      <span className="sr-only">{ariaText}</span>
    </button>
  );
}

interface GanttTaskBarProps {
  task: GanttTask;
  range: GanttRange;
  selected: boolean;
  compact: boolean;
  labels: GanttChartLabels;
  formatDate: (date: Date, format: GanttDateFormat) => string;
  formatValue: (progress: number) => string;
  onSelect: (task: GanttTask) => void;
}

function GanttTaskBar(props: GanttTaskBarProps) {
  const tone = props.task.tone ?? "signal";
  const progress = Math.max(0, Math.min(100, props.task.progress ?? 0));
  const geo = gcGetBarGeometry(props.task, props.range);
  const startText = props.formatDate(props.task.start, "short");
  if (props.task.milestone) {
    return (
      <GanttMilestonePin
        task={props.task}
        leftPercent={geo.leftPercent}
        selected={props.selected}
        ariaText={props.labels.milestoneAria(startText)}
        onSelect={props.onSelect}
      />
    );
  }
  const endText = props.formatDate(props.task.end, "short");
  return (
    <button
      type="button"
      onClick={() => props.onSelect(props.task)}
      aria-pressed={props.selected}
      style={{ left: `${geo.leftPercent}%`, width: `${geo.widthPercent}%` }}
      className={cn(
        "group absolute top-1/2 z-20 flex -translate-y-1/2 items-center overflow-hidden rounded-lg border text-left shadow-2xs transition-all hover:shadow-xs focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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
          {props.formatValue(progress)}
        </span>
      ) : null}
      <span className="sr-only">{props.labels.taskRangeAria(startText, endText)}</span>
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
  labels: GanttChartLabels;
  formatDate: (date: Date, format: GanttDateFormat) => string;
  formatValue: (progress: number) => string;
  onSelect: (task: GanttTask) => void;
}

function GanttTaskRow(p: GanttTaskRowProps) {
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
        <GanttTaskBar {...p} />
      </div>
    </div>
  );
}

interface GanttViewportBodyProps {
  buckets: Array<{ group: GanttGroup | null; items: GanttTask[] }>;
  ticks: GanttTimelineTick[];
  range: GanttRange;
  todayPercent: number | null;
  collapsedSet: ReadonlySet<string>;
  activeTaskId: string | null;
  compact: boolean;
  labels: GanttChartLabels;
  formatDate: (date: Date, format: GanttDateFormat) => string;
  formatValue: (progress: number) => string;
  onToggleGroup: (groupId: string) => void;
  onSelectTask: (task: GanttTask) => void;
}

function GanttViewportBody(props: GanttViewportBodyProps) {
  return (
    <>
      <GanttScaleHeader ticks={props.ticks} taskColumnLabel={props.labels.taskColumn} />
      {props.buckets.map((bucket) => {
        const gid = bucket.group?.id ?? "__all";
        const collapsed = Boolean(bucket.group && props.collapsedSet.has(gid));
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
                    labels={props.labels}
                    formatDate={props.formatDate}
                    formatValue={props.formatValue}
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
interface GanttTimelineTick {
  key: string;
  label: string;
  sublabel?: string;
  leftPercent: number;
  widthPercent: number;
}

interface GanttRange {
  startMs: number;
  endMs: number;
  totalDays: number;
}

const DEFAULT_GANTT_LABELS: GanttChartLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  heading: "项目排期甘特图",
  region: "甘特图",
  scrollRegion: "时间轴滚动区域",
  todayLine: "今日基准线",
  scaleLegend: "切换甘特图时间刻度",
  scaleDay: "按日",
  scaleWeek: "按周",
  scaleMonth: "按月",
  taskColumn: "任务与阶段",
  otherGroup: "其他任务",
  milestone: "关键里程碑",
  milestoneAria: (dateText) => `（里程碑，${dateText}）`,
  taskRangeAria: (startText, endText) => `（${startText} 至 ${endText}）`,
  progress: (formatted) => `进度 ${formatted}`,
  closeInspector: "关闭任务详情",
  weekSublabel: (weekNumber) => `W${weekNumber}`,
};

const MS_PER_DAY = 86_400_000;

function gcStartOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function gcAddDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

/** 无地区写死的默认日期格式 */
function gcDefaultFormatDate(date: Date, format: GanttDateFormat): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  if (format === "month") return `${date.getFullYear()}-${m}`;
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function gcDefaultFormatValue(progress: number): string {
  return `${progress}%`;
}

function gcComputeRange(tasks: readonly GanttTask[], today?: Date): GanttRange {
  const anchor = gcStartOfDay(today ?? tasks[0]?.start ?? new Date(2026, 0, 1));
  if (tasks.length === 0) {
    const start = gcAddDays(anchor, -2);
    const end = gcAddDays(anchor, 26);
    return { startMs: start.getTime(), endMs: end.getTime(), totalDays: 28 };
  }
  let minMs = gcStartOfDay(tasks[0]!.start).getTime();
  let maxMs = gcStartOfDay(tasks[0]!.end).getTime();
  for (const task of tasks) {
    const s = gcStartOfDay(task.start).getTime();
    const e = gcStartOfDay(task.end).getTime();
    if (s < minMs) minMs = s;
    if (e > maxMs) maxMs = e;
  }
  const paddedStart = minMs - 2 * MS_PER_DAY;
  const paddedEnd = Math.max(maxMs + 5 * MS_PER_DAY, paddedStart + 16 * MS_PER_DAY);
  const totalDays = Math.max(16, Math.round((paddedEnd - paddedStart) / MS_PER_DAY));
  return { startMs: paddedStart, endMs: paddedStart + totalDays * MS_PER_DAY, totalDays };
}

function buildMonthTicks(
  range: GanttRange,
  formatDate: (date: Date, format: GanttDateFormat) => string,
): GanttTimelineTick[] {
  const spanMs = Math.max(MS_PER_DAY, range.endMs - range.startMs);
  const startDate = new Date(range.startMs);
  const ticks: GanttTimelineTick[] = [];
  let cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);

  while (cursor.getTime() < range.endMs) {
    const next = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
    const segStart = Math.max(cursor.getTime(), range.startMs);
    const segEnd = Math.min(next.getTime(), range.endMs);
    const widthPercent = ((segEnd - segStart) / spanMs) * 100;
    if (widthPercent > 0) {
      const label = widthPercent < 10 ? "" : formatDate(cursor, "month");
      ticks.push({
        key: `month-${cursor.getFullYear()}-${cursor.getMonth() + 1}`,
        label,
        leftPercent: ((segStart - range.startMs) / spanMs) * 100,
        widthPercent,
      });
    }
    cursor = next;
  }
  return ticks;
}

function gcBuildTicks(
  range: GanttRange,
  scale: GanttScale,
  formatDate: (date: Date, format: GanttDateFormat) => string,
  weekSublabel: (weekNumber: number) => string,
): GanttTimelineTick[] {
  if (scale === "month") return buildMonthTicks(range, formatDate);
  const stepDays = scale === "day" ? 2 : 7;
  const ticks: GanttTimelineTick[] = [];
  let cursor = 0;
  while (cursor < range.totalDays) {
    const span = Math.min(stepDays, range.totalDays - cursor);
    const widthPercent = (span / range.totalDays) * 100;
    const date = new Date(range.startMs + cursor * MS_PER_DAY);
    ticks.push({
      key: `${scale}-${cursor}`,
      label: formatDate(date, "tick"),
      sublabel:
        scale === "week" && widthPercent >= 16
          ? weekSublabel(Math.floor(cursor / 7) + 1)
          : undefined,
      leftPercent: (cursor / range.totalDays) * 100,
      widthPercent,
    });
    cursor += stepDays;
  }
  return ticks;
}

function gcGetBarGeometry(
  task: GanttTask,
  range: GanttRange,
): { leftPercent: number; widthPercent: number } {
  const spanMs = Math.max(MS_PER_DAY, range.endMs - range.startMs);
  const startOffset = gcStartOfDay(task.start).getTime() - range.startMs;
  const endOffset = gcStartOfDay(task.end).getTime() - range.startMs + MS_PER_DAY;
  const leftPercent = Math.max(0, Math.min(96, (startOffset / spanMs) * 100));
  const rawWidth = ((endOffset - startOffset) / spanMs) * 100;
  const widthPercent = Math.max(5, Math.min(100 - leftPercent, rawWidth));
  return { leftPercent, widthPercent };
}

function gcGetTodayPercent(range: GanttRange, today?: Date): number | null {
  if (!today) return null;
  const ms = gcStartOfDay(today).getTime();
  if (ms < range.startMs || ms > range.endMs) return null;
  return ((ms - range.startMs) / (range.endMs - range.startMs)) * 100;
}

function gcTrackMinWidth(scale: GanttScale, totalDays: number): number {
  const pxPerDay = scale === "day" ? 24 : scale === "week" ? 15 : 10;
  return Math.max(440, totalDays * pxPerDay);
}
interface GanttToolbarProps {
  heading: ReactNode;
  activeScale: GanttScale;
  hasToday: boolean;
  labels: GanttChartLabels;
  onScaleSelect: (scale: GanttScale) => void;
}

function GanttToolbar(props: GanttToolbarProps) {
  const scaleOptions: ReadonlyArray<{ id: GanttScale; label: string }> = [
    { id: "day", label: props.labels.scaleDay },
    { id: "week", label: props.labels.scaleWeek },
    { id: "month", label: props.labels.scaleMonth },
  ];
  return (
    <header
      data-slot="gantt-toolbar"
      className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/75 bg-muted/20 px-4 py-3"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex size-8 items-center justify-center rounded-xl border border-border/70 bg-background text-foreground shadow-2xs">
          <GanttChartSquare className="size-4" aria-hidden="true" />
        </span>
        <p className="m-0 text-sm font-semibold tracking-tight text-foreground">{props.heading}</p>
        {props.hasToday ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
            {props.labels.todayLine}
          </span>
        ) : null}
      </div>
      <fieldset className="m-0 inline-flex items-center rounded-full border border-border/75 bg-background p-0.5 shadow-2xs">
        <legend className="sr-only">{props.labels.scaleLegend}</legend>
        {scaleOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={opt.id === props.activeScale}
            onClick={() => props.onScaleSelect(opt.id)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              opt.id === props.activeScale
                ? "bg-foreground text-background shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        ))}
      </fieldset>
    </header>
  );
}

interface GanttInspectorStripProps {
  task: GanttTask;
  labels: GanttChartLabels;
  formatDate: (date: Date, format: GanttDateFormat) => string;
  formatValue: (progress: number) => string;
  onClose: () => void;
}

function GanttInspectorMeta({
  task,
  formatDate,
}: {
  task: GanttTask;
  formatDate: (date: Date, format: GanttDateFormat) => string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
      <span className="font-mono tabular-nums">
        {formatDate(task.start, "short")} → {formatDate(task.end, "short")}
      </span>
      {task.assignee ? (
        <span className="inline-flex items-center gap-1">
          <User className="size-3.5" aria-hidden="true" />
          {task.assignee}
        </span>
      ) : null}
    </div>
  );
}

function GanttInspectorStrip(p: GanttInspectorStripProps) {
  const { task, labels, formatDate, formatValue, onClose } = p;
  const pct = Math.max(0, Math.min(100, task.progress ?? 0));
  return (
    <div
      data-slot="gantt-inspector"
      className="flex flex-wrap items-start justify-between gap-3 border-t border-border/75 bg-muted/30 px-4 py-3"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span
          className={cn(
            "mt-1.5 size-2.5 shrink-0 rounded-full",
            ganttDotToneMap[task.tone ?? "signal"],
          )}
          aria-hidden="true"
        />
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-foreground">{task.title}</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background px-2 py-0.5 font-mono text-[11px] text-foreground tabular-nums">
              {task.milestone ? <Flag className="size-3" aria-hidden="true" /> : null}
              {task.milestone ? labels.milestone : labels.progress(formatValue(pct))}
            </span>
          </div>
          <GanttInspectorMeta task={task} formatDate={formatDate} />
          {task.note ? (
            <p className="m-0 text-xs leading-relaxed text-muted-foreground">{task.note}</p>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={labels.closeInspector}
        className="inline-flex size-7 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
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
