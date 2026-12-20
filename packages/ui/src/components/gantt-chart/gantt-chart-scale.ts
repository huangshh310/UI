/**
 * GanttChart 的时间范围、刻度、几何位置与默认文案计算。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  GanttChartLabels,
  GanttDateFormat,
  GanttScale,
  GanttTask,
} from "./gantt-chart.types.js";

export interface GanttTimelineTick {
  key: string;
  label: string;
  sublabel?: string;
  leftPercent: number;
  widthPercent: number;
}

export interface GanttRange {
  startMs: number;
  endMs: number;
  totalDays: number;
}

export const DEFAULT_GANTT_LABELS: GanttChartLabels = {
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

export function gcStartOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function gcAddDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

/** 无地区写死的默认日期格式 */
export function gcDefaultFormatDate(date: Date, format: GanttDateFormat): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  if (format === "month") return `${date.getFullYear()}-${m}`;
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

export function gcDefaultFormatValue(progress: number): string {
  return `${progress}%`;
}

export function gcComputeRange(tasks: readonly GanttTask[], today?: Date): GanttRange {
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

export function gcBuildTicks(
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

export function gcGetBarGeometry(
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

export function gcGetTodayPercent(range: GanttRange, today?: Date): number | null {
  if (!today) return null;
  const ms = gcStartOfDay(today).getTime();
  if (ms < range.startMs || ms > range.endMs) return null;
  return ((ms - range.startMs) / (range.endMs - range.startMs)) * 100;
}

export function gcTrackMinWidth(scale: GanttScale, totalDays: number): number {
  const pxPerDay = scale === "day" ? 24 : scale === "week" ? 15 : 10;
  return Math.max(440, totalDays * pxPerDay);
}
