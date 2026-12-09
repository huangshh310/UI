// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ChevronDown, ChevronRight, Diamond, Flag, GanttChartSquare, User, X } from "lucide-react";
import { type ComponentProps, useId, useState } from "react";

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

export interface GanttChartProps extends Omit<ComponentProps<"section">, "title"> {
  /** 任务条目列表 */
  tasks: GanttTask[];
  /** 可选任务分组 */
  groups?: GanttGroup[];
  /** 受控时间刻度 */
  scale?: GanttScale;
  /** 非受控初始时间刻度（默认 "week"） */
  defaultScale?: GanttScale;
  /** 刻度切换回调 */
  onScaleChange?: (scale: GanttScale) => void;
  /** 参照“今日”的基准线日期 */
  today?: Date;
  /** 受控选中任务 ID */
  selectedTaskId?: string | null;
  /** 点击任务条或里程碑时的回调 */
  onTaskClick?: (task: GanttTask) => void;
  /** 顶部标题 */
  heading?: string;
  /** 面板密度 */
  size?: "default" | "compact";
  /** 是否在底部展示选中任务详情条（默认 true） */
  showInspector?: boolean;
}
function GanttScaleHeader({ ticks }: { ticks: GanttTimelineTick[] }) {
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

function GanttGroupHeaderRow(props: {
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

function GanttViewportBody(props: {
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

const GANTT_SCALE_OPTIONS: ReadonlyArray<{ id: GanttScale; label: string }> = [
  { id: "day", label: "按日" },
  { id: "week", label: "按周" },
  { id: "month", label: "按月" },
];

const MS_PER_DAY = 86_400_000;

function gcStartOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function gcAddDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

function gcFormatShortDate(date: Date): string {
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function gcFormatSlashDate(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function gcComputeRange(tasks: GanttTask[], today?: Date): GanttRange {
  const anchor = gcStartOfDay(today ?? tasks[0]?.start ?? new Date(2026, 4, 1));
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
  // 末段预留 5 天余量，避免右侧里程碑胶囊贴边裁切
  const paddedStart = minMs - 2 * MS_PER_DAY;
  const paddedEnd = Math.max(maxMs + 5 * MS_PER_DAY, paddedStart + 16 * MS_PER_DAY);
  const totalDays = Math.max(16, Math.round((paddedEnd - paddedStart) / MS_PER_DAY));
  return { startMs: paddedStart, endMs: paddedStart + totalDays * MS_PER_DAY, totalDays };
}

function buildMonthTicks(range: GanttRange): GanttTimelineTick[] {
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
      // 极窄跨月边缘碎片（< 10%）仅保留竖向网格线，不挤出被裁断的单字标签
      const label = widthPercent < 10 ? "" : `${cursor.getFullYear()}年${cursor.getMonth() + 1}月`;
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

function gcBuildTicks(range: GanttRange, scale: GanttScale): GanttTimelineTick[] {
  if (scale === "month") return buildMonthTicks(range);
  const stepDays = scale === "day" ? 2 : 7;
  const ticks: GanttTimelineTick[] = [];
  let cursor = 0;
  while (cursor < range.totalDays) {
    const span = Math.min(stepDays, range.totalDays - cursor);
    const widthPercent = (span / range.totalDays) * 100;
    const date = new Date(range.startMs + cursor * MS_PER_DAY);
    ticks.push({
      key: `${scale}-${cursor}`,
      label: gcFormatSlashDate(date),
      sublabel:
        scale === "week" && widthPercent >= 16 ? `W${Math.floor(cursor / 7) + 1}` : undefined,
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
function GanttToolbar({
  heading,
  activeScale,
  hasToday,
  onScaleSelect,
}: {
  heading: string;
  activeScale: GanttScale;
  hasToday: boolean;
  onScaleSelect: (scale: GanttScale) => void;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/75 bg-muted/20 px-4 py-3">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex size-8 items-center justify-center rounded-xl border border-border/70 bg-background text-foreground shadow-2xs">
          <GanttChartSquare className="size-4" aria-hidden="true" />
        </span>
        <p className="text-sm font-semibold tracking-tight text-foreground">{heading}</p>
        {hasToday ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
            今日基准线
          </span>
        ) : null}
      </div>
      <fieldset className="m-0 inline-flex items-center rounded-full border border-border/75 bg-background p-0.5 shadow-2xs">
        <legend className="sr-only">切换甘特图时间刻度</legend>
        {GANTT_SCALE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={opt.id === activeScale}
            onClick={() => onScaleSelect(opt.id)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              opt.id === activeScale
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

function GanttInspectorStrip({ task, onClose }: { task: GanttTask; onClose: () => void }) {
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
              {task.milestone ? "关键里程碑" : `进度 ${pct}%`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="font-mono tabular-nums">
              {gcFormatShortDate(task.start)} → {gcFormatShortDate(task.end)}
            </span>
            {task.assignee ? (
              <span className="inline-flex items-center gap-1">
                <User className="size-3.5" aria-hidden="true" />
                {task.assignee}
              </span>
            ) : null}
          </div>
          {task.note ? (
            <p className="text-xs leading-relaxed text-muted-foreground">{task.note}</p>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="关闭任务详情"
        className="inline-flex size-7 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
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
