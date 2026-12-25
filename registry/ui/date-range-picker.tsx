// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const drpRoot =
  "group/drp relative inline-block max-w-full font-sans text-foreground antialiased";

export const drpTrigger = [
  "inline-flex h-8 max-w-full cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-[13px] font-medium text-foreground shadow-xs transition-colors",
  "hover:border-border-strong hover:bg-muted/40",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "group-data-[surface=classic]/drp:rounded-full group-data-[surface=classic]/drp:border-border-strong/70 group-data-[surface=classic]/drp:px-3 group-data-[surface=classic]/drp:shadow-sm",
].join(" ");

export const drpDialog =
  "absolute top-[calc(100%+6px)] left-0 right-auto z-(--ui-z-popover) m-0 w-[min(652px,calc(100vw-32px))] border-0 bg-transparent p-0 text-popover-foreground";

export const drpPanel = [
  "overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg",
  "group-data-[surface=classic]/drp:rounded-2xl group-data-[surface=classic]/drp:border-border-strong/70 group-data-[surface=classic]/drp:bg-muted/85 group-data-[surface=classic]/drp:p-1.5 group-data-[surface=classic]/drp:shadow-xl",
].join(" ");

export const drpPanelInner = [
  "overflow-hidden bg-popover",
  "group-data-[surface=classic]/drp:rounded-xl group-data-[surface=classic]/drp:border group-data-[surface=classic]/drp:border-border/80 group-data-[surface=classic]/drp:shadow-xs",
].join(" ");

export const drpPresetBtn = [
  "flex h-7 w-full cursor-pointer items-center rounded-md border-0 bg-transparent px-2.5 text-left text-[12.5px] font-normal text-muted-foreground transition-colors",
  "hover:bg-muted/70 hover:text-foreground",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "data-[active=true]:bg-muted data-[active=true]:font-medium data-[active=true]:text-foreground",
  "group-data-[surface=classic]/drp:rounded-lg",
].join(" ");

export const drpNavBtn = [
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors",
  "hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/drp:rounded-full group-data-[surface=classic]/drp:border group-data-[surface=classic]/drp:border-border/75 group-data-[surface=classic]/drp:bg-card",
].join(" ");

export const drpDayBtn = [
  "relative z-10 mx-auto flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-[12.5px] tabular-nums transition-colors",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-35",
].join(" ");

export const drpSegTrack = [
  "inline-flex items-center gap-0.5 rounded-lg bg-muted/65 p-0.5",
  "group-data-[surface=classic]/drp:rounded-full group-data-[surface=classic]/drp:bg-muted",
].join(" ");

export const drpSegBtn = [
  "inline-flex h-6 cursor-pointer items-center rounded-md border border-transparent bg-transparent px-2 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:border-border/60 data-[active=true]:bg-card data-[active=true]:text-foreground data-[active=true]:shadow-xs",
  "group-data-[surface=classic]/drp:rounded-full",
].join(" ");

export const drpCancelBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors",
  "hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/drp:rounded-full",
].join(" ");

export const drpApplyBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity",
  "hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/drp:rounded-full group-data-[surface=classic]/drp:shadow-xs",
].join(" ");
export interface DateRange {
  start: Date;
  end: Date;
}

export type DateRangeCompareMode = "off" | "previous" | "year";

export interface DateRangePreset {
  id: string;
  label: string;
  range: (today: Date) => DateRange;
}

export type DateRangePickerSurface = "clean" | "classic";

export interface DateRangePickerLabels {
  dialogAria: string;
  presetsAria: string;
  custom: string;
  prevMonth: string;
  nextMonth: string;
  compareLabel: string;
  compareAria: string;
  compareOff: string;
  comparePrevious: string;
  compareYear: string;
  cancel: string;
  apply: string;
  today: string;
  daysCount: (days: number) => string;
  pendingEnd: (startLabel: string) => string;
  comparePrefix: string;
}

export interface DateRangePickerProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (
    range: DateRange,
    compareRange: DateRange | null,
    compareMode: DateRangeCompareMode,
  ) => void;
  presets?: readonly DateRangePreset[];
  compare?: boolean;
  compareMode?: DateRangeCompareMode;
  defaultCompare?: DateRangeCompareMode;
  onCompareModeChange?: (mode: DateRangeCompareMode) => void;
  weekStartsOn?: 0 | 1;
  min?: Date;
  max?: Date;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  today?: Date;
  disabled?: boolean;
  surface?: DateRangePickerSurface;
  labels?: Partial<DateRangePickerLabels>;
}
const MS_PER_DAY = 86_400_000;
const WEEKDAYS_MONDAY: readonly string[] = ["一", "二", "三", "四", "五", "六", "日"];
const WEEKDAYS_SUNDAY: readonly string[] = ["日", "一", "二", "三", "四", "五", "六"];
const KEY_DELTAS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

const toUtcDayNumber = (date: Date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;

const toDayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

function addMonths(date: Date, months: number): Date {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), lastDay));
}

const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
const endOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);
const startOfQuarter = (date: Date) =>
  new Date(date.getFullYear(), Math.floor(date.getMonth() / 3) * 3, 1);
const startOfYear = (date: Date) => new Date(date.getFullYear(), 0, 1);
const monthIndex = (date: Date) => date.getFullYear() * 12 + date.getMonth();
const compareDays = (a: Date, b: Date) => toUtcDayNumber(a) - toUtcDayNumber(b);
export const diffDaysInclusive = (start: Date, end: Date) =>
  Math.abs(Math.round(toUtcDayNumber(end) - toUtcDayNumber(start))) + 1;

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBetweenInclusive(date: Date, start: Date, end: Date): boolean {
  const target = toUtcDayNumber(date);
  const left = toUtcDayNumber(start);
  const right = toUtcDayNumber(end);
  return target >= Math.min(left, right) && target <= Math.max(left, right);
}

function clampDate(date: Date, min?: Date, max?: Date): Date {
  const day = toDayStart(date);
  if (min && compareDays(day, min) < 0) return toDayStart(min);
  if (max && compareDays(day, max) > 0) return toDayStart(max);
  return day;
}

function isOutOfBounds(day: Date, min?: Date, max?: Date): boolean {
  if (min && compareDays(day, min) < 0) return true;
  return Boolean(max && compareDays(day, max) > 0);
}

function normalizeRange(a: Date, b: Date): DateRange {
  const first = toDayStart(a);
  const second = toDayStart(b);
  return compareDays(first, second) <= 0
    ? { start: first, end: second }
    : { start: second, end: first };
}

const clampRange = (range: DateRange, min?: Date, max?: Date): DateRange =>
  normalizeRange(clampDate(range.start, min, max), clampDate(range.end, min, max));

function shiftYearBack(date: Date): Date {
  const year = date.getFullYear() - 1;
  const month = date.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(date.getDate(), lastDay));
}

export function computeCompareRange(
  range: DateRange,
  mode: DateRangeCompareMode,
): DateRange | null {
  if (mode === "off") return null;
  const { start, end } = normalizeRange(range.start, range.end);
  if (mode === "previous") {
    const days = diffDaysInclusive(start, end);
    return { start: addDays(start, -days), end: addDays(start, -1) };
  }
  return { start: shiftYearBack(start), end: shiftYearBack(end) };
}

function getNavigationTarget(key: string, day: Date, weekStartsOn: 0 | 1): Date | null {
  if (Object.hasOwn(KEY_DELTAS, key)) return addDays(day, KEY_DELTAS[key]!);
  if (key === "PageUp") return addMonths(day, -1);
  if (key === "PageDown") return addMonths(day, 1);
  const offset = (day.getDay() - weekStartsOn + 7) % 7;
  if (key === "Home") return addDays(day, -offset);
  if (key === "End") return addDays(day, 6 - offset);
  return null;
}

function toDateKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export const formatDateFull = (date: Date) =>
  `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;

export function formatDateRange(range: DateRange): string {
  const { start, end } = normalizeRange(range.start, range.end);
  if (isSameDay(start, end)) return formatDateFull(start);
  if (start.getFullYear() === end.getFullYear()) {
    return `${formatDateFull(start)} – ${end.getMonth() + 1}月${end.getDate()}日`;
  }
  return `${formatDateFull(start)} – ${formatDateFull(end)}`;
}

export const formatMonthTitle = (date: Date) => `${date.getFullYear()}年${date.getMonth() + 1}月`;

const getWeekdayLabels = (weekStartsOn: 0 | 1): readonly string[] =>
  weekStartsOn === 1 ? WEEKDAYS_MONDAY : WEEKDAYS_SUNDAY;

function buildMonthMatrix(
  monthDate: Date,
  weekStartsOn: 0 | 1,
): readonly (readonly (Date | null)[])[] {
  const first = startOfMonth(monthDate);
  const totalDays = endOfMonth(monthDate).getDate();
  const leading = (first.getDay() - weekStartsOn + 7) % 7;
  const cells: (Date | null)[] = Array.from({ length: leading }, () => null);
  for (let d = 1; d <= totalDays; d += 1) {
    cells.push(new Date(first.getFullYear(), first.getMonth(), d));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let idx = 0; idx < cells.length; idx += 7) weeks.push(cells.slice(idx, idx + 7));
  return weeks;
}

const sameDayRange = (d: Date): DateRange => ({ start: d, end: d });

export const DEFAULT_DATE_RANGE_PRESETS: readonly DateRangePreset[] = [
  { id: "today", label: "今天", range: (t) => sameDayRange(toDayStart(t)) },
  { id: "yesterday", label: "昨天", range: (t) => sameDayRange(addDays(t, -1)) },
  {
    id: "last-7-days",
    label: "最近 7 天",
    range: (t) => ({ start: addDays(t, -6), end: toDayStart(t) }),
  },
  {
    id: "last-30-days",
    label: "最近 30 天",
    range: (t) => ({ start: addDays(t, -29), end: toDayStart(t) }),
  },
  {
    id: "last-90-days",
    label: "最近 90 天",
    range: (t) => ({ start: addDays(t, -89), end: toDayStart(t) }),
  },
  {
    id: "this-month",
    label: "本月",
    range: (t) => ({ start: startOfMonth(t), end: toDayStart(t) }),
  },
  {
    id: "last-month",
    label: "上月",
    range: (t) => {
      const prev = addMonths(startOfMonth(t), -1);
      return { start: startOfMonth(prev), end: endOfMonth(prev) };
    },
  },
  {
    id: "this-quarter",
    label: "本季度",
    range: (t) => ({ start: startOfQuarter(t), end: toDayStart(t) }),
  },
  {
    id: "year-to-date",
    label: "今年以来",
    range: (t) => ({ start: startOfYear(t), end: toDayStart(t) }),
  },
];

export const DEFAULT_DATE_RANGE_PICKER_LABELS: DateRangePickerLabels = {
  dialogAria: "选择日期范围",
  presetsAria: "快捷日期范围",
  custom: "自定义",
  prevMonth: "上个月",
  nextMonth: "下个月",
  compareLabel: "对比",
  compareAria: "对比周期",
  compareOff: "关闭",
  comparePrevious: "上一周期",
  compareYear: "去年同期",
  cancel: "取消",
  apply: "应用",
  today: "今天",
  daysCount: (days) => (days === 1 ? "1 天" : `共 ${days} 天`),
  pendingEnd: (startLabel) => `${startLabel} – 请选择结束日期`,
  comparePrefix: "对比",
};

const getDefaultDateRange = (today: Date, min?: Date, max?: Date): DateRange =>
  clampRange({ start: addDays(today, -29), end: toDayStart(today) }, min, max);

function resolveInitialLeftMonth(range: DateRange, max?: Date): Date {
  const endMonth = startOfMonth(range.end);
  if (monthIndex(range.start) < monthIndex(range.end)) return addMonths(endMonth, -1);
  if (max && monthIndex(endMonth) >= monthIndex(max)) return addMonths(endMonth, -1);
  return endMonth;
}

function resolveFocusKey(focusedDate: Date, viewMonth: Date, min?: Date, max?: Date): string {
  const idx = monthIndex(focusedDate);
  const leftIdx = monthIndex(viewMonth);
  if (idx >= leftIdx && idx <= leftIdx + 1) return toDateKey(focusedDate);
  return toDateKey(clampDate(viewMonth, min, max));
}

function findActivePresetId(
  range: DateRange,
  presets: readonly DateRangePreset[],
  today: Date,
  min?: Date,
  max?: Date,
): string | null {
  for (const preset of presets) {
    const candidate = clampRange(preset.range(today), min, max);
    if (isSameDay(candidate.start, range.start) && isSameDay(candidate.end, range.end)) {
      return preset.id;
    }
  }
  return null;
}
interface DayVisualContext {
  activeRange: DateRange;
  isPreview: boolean;
  pendingStart: Date | null;
  compareRange: DateRange | null;
  today: Date;
  min?: Date;
  max?: Date;
  focusKey: string;
  todayLabel: string;
  weekStartsOn: 0 | 1;
  onSelectDate: (date: Date) => void;
  onHoverDate: (date: Date | null) => void;
  onFocusDate: (date: Date) => void;
}

interface StripState {
  active: boolean;
  roundLeft: boolean;
  roundRight: boolean;
}

interface DayCellMeta {
  key: string;
  label: string;
  isDisabled: boolean;
  isToday: boolean;
  isEndpoint: boolean;
  preview: boolean;
  compareEdge: boolean;
  main: StripState;
  cmp: StripState;
}

function getStripState(
  day: Date,
  range: DateRange | null,
  col: number,
  lastDate: number,
  allowSingle: boolean,
): StripState {
  if (!range || (!allowSingle && isSameDay(range.start, range.end))) {
    return { active: false, roundLeft: false, roundRight: false };
  }
  const active = isBetweenInclusive(day, range.start, range.end);
  const roundLeft = isSameDay(day, range.start) || col === 0 || day.getDate() === 1;
  const roundRight = isSameDay(day, range.end) || col === 6 || day.getDate() === lastDate;
  return { active, roundLeft, roundRight };
}

function isDayEndpoint(day: Date, ctx: DayVisualContext): boolean {
  if (ctx.pendingStart) return isSameDay(day, ctx.pendingStart);
  return isSameDay(day, ctx.activeRange.start) || isSameDay(day, ctx.activeRange.end);
}

function isCompareEdge(day: Date, compareRange: DateRange | null, isEndpoint: boolean): boolean {
  if (isEndpoint || !compareRange) return false;
  return isSameDay(day, compareRange.start) || isSameDay(day, compareRange.end);
}

function getDayTone(isEndpoint: boolean, isToday: boolean): string {
  if (isEndpoint) return "bg-primary font-medium text-primary-foreground";
  if (isToday) return "font-medium text-signal hover:bg-foreground/[0.08]";
  return "text-foreground hover:bg-foreground/[0.08]";
}

function resolveDayCellMeta(
  day: Date,
  col: number,
  lastDate: number,
  ctx: DayVisualContext,
): DayCellMeta {
  const isToday = isSameDay(day, ctx.today);
  const isEndpoint = isDayEndpoint(day, ctx);
  const main = getStripState(day, ctx.activeRange, col, lastDate, false);
  const cmp = getStripState(day, ctx.compareRange, col, lastDate, true);
  return {
    key: toDateKey(day),
    label: isToday ? `${formatDateFull(day)}（${ctx.todayLabel}）` : formatDateFull(day),
    isDisabled: isOutOfBounds(day, ctx.min, ctx.max),
    isToday,
    isEndpoint,
    preview: ctx.isPreview && main.active,
    compareEdge: isCompareEdge(day, ctx.compareRange, isEndpoint),
    main,
    cmp,
  };
}

function DayStrips({ meta }: { meta: DayCellMeta }) {
  const mainBg = meta.preview ? "bg-foreground/[0.04]" : "bg-foreground/[0.06]";
  return (
    <>
      {meta.cmp.active && (
        <span
          aria-hidden="true"
          data-compare-range="true"
          className={cn(
            "pointer-events-none absolute inset-y-[2px] inset-x-0 bg-signal/[0.09]",
            meta.cmp.roundLeft && "rounded-l-md",
            meta.cmp.roundRight && "rounded-r-md",
          )}
        />
      )}
      {meta.main.active && (
        <span
          aria-hidden="true"
          data-preview={meta.preview ? "true" : undefined}
          className={cn(
            "pointer-events-none absolute inset-y-[2px] inset-x-0",
            mainBg,
            meta.main.roundLeft && "rounded-l-md",
            meta.main.roundRight && "rounded-r-md",
          )}
        />
      )}
      {meta.compareEdge && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] rounded-md ring-1 ring-inset ring-signal/40"
        />
      )}
    </>
  );
}

function DayButton({ day, meta, ctx }: { day: Date; meta: DayCellMeta; ctx: DayVisualContext }) {
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const next = getNavigationTarget(event.key, day, ctx.weekStartsOn);
    if (!next) return;
    event.preventDefault();
    ctx.onFocusDate(clampDate(next, ctx.min, ctx.max));
  };
  const onHover = () => {
    if (!meta.isDisabled) ctx.onHoverDate(day);
  };
  return (
    <button
      type="button"
      disabled={meta.isDisabled}
      tabIndex={meta.key === ctx.focusKey ? 0 : -1}
      aria-label={meta.label}
      aria-current={meta.isToday ? "date" : undefined}
      aria-pressed={meta.isEndpoint}
      data-date={meta.key}
      data-selected={meta.isEndpoint ? "true" : undefined}
      data-in-range={meta.main.active ? "true" : undefined}
      data-in-preview={meta.preview ? "true" : undefined}
      data-in-compare={meta.cmp.active ? "true" : undefined}
      onClick={() => ctx.onSelectDate(day)}
      onMouseEnter={onHover}
      onFocus={onHover}
      onKeyDown={onKeyDown}
      className={cn(drpDayBtn, getDayTone(meta.isEndpoint, meta.isToday))}
    >
      <span>{day.getDate()}</span>
      {meta.isToday && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-[3px] left-1/2 size-1 -translate-x-1/2 rounded-full",
            meta.isEndpoint ? "bg-primary-foreground" : "bg-signal",
          )}
        />
      )}
    </button>
  );
}

function DayCell({
  day,
  col,
  lastDate,
  ctx,
}: {
  day: Date;
  col: number;
  lastDate: number;
  ctx: DayVisualContext;
}) {
  const meta = resolveDayCellMeta(day, col, lastDate, ctx);
  return (
    <td className="relative h-8 w-8 p-0 text-center">
      <DayStrips meta={meta} />
      <DayButton day={day} meta={meta} ctx={ctx} />
    </td>
  );
}
interface DualCalendarProps {
  viewMonth: Date;
  navDir: -1 | 0 | 1;
  draftRange: DateRange;
  pendingStart: Date | null;
  hoveredDate: Date | null;
  compareRange: DateRange | null;
  today: Date;
  min?: Date;
  max?: Date;
  weekStartsOn: 0 | 1;
  focusKey: string;
  labels: DateRangePickerLabels;
  ref?: Ref<HTMLDivElement>;
  onNavigate: (delta: -1 | 1) => void;
  onSelectDate: (date: Date) => void;
  onHoverDate: (date: Date | null) => void;
  onFocusDate: (date: Date) => void;
}

function MonthTable({ monthDate, ctx }: { monthDate: Date; ctx: DayVisualContext }) {
  const weeks = buildMonthMatrix(monthDate, ctx.weekStartsOn);
  const weekdays = getWeekdayLabels(ctx.weekStartsOn);
  const lastDate = endOfMonth(monthDate).getDate();
  const mKey = toDateKey(monthDate);
  return (
    <table className="w-[224px] border-collapse" aria-label={formatMonthTitle(monthDate)}>
      <thead>
        <tr>
          {weekdays.map((w) => (
            <th
              key={w}
              scope="col"
              className="h-7 w-8 p-0 text-center text-[11px] font-medium text-muted-foreground"
            >
              {w}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week, wIdx) => (
          <tr key={`${mKey}-w${wIdx}`}>
            {week.map((day, col) =>
              day ? (
                <DayCell key={toDateKey(day)} day={day} col={col} lastDate={lastDate} ctx={ctx} />
              ) : (
                <td key={`${mKey}-e${wIdx}-${col}`} aria-hidden="true" className="h-8 w-8 p-0" />
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CalendarHeader({
  viewMonth,
  rightMonth,
  min,
  max,
  labels,
  onNavigate,
}: Pick<DualCalendarProps, "viewMonth" | "min" | "max" | "labels" | "onNavigate"> & {
  rightMonth: Date;
}) {
  const prevOff = Boolean(min && monthIndex(viewMonth) <= monthIndex(min));
  const nextOff = Boolean(max && monthIndex(rightMonth) >= monthIndex(max));
  return (
    <div className="mb-2 grid grid-cols-1 items-center gap-2 sm:grid-cols-2 sm:gap-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={prevOff}
          aria-label={labels.prevMonth}
          onClick={() => onNavigate(-1)}
          className={drpNavBtn}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <span className="text-[13px] font-semibold text-foreground tabular-nums">
          {formatMonthTitle(viewMonth)}
        </span>
        <span className="size-7" aria-hidden="true" />
      </div>
      <div className="flex items-center justify-between">
        <span className="hidden size-7 sm:inline-block" aria-hidden="true" />
        <span className="mx-auto text-[13px] font-semibold text-foreground tabular-nums sm:mx-0">
          {formatMonthTitle(rightMonth)}
        </span>
        <button
          type="button"
          disabled={nextOff}
          aria-label={labels.nextMonth}
          onClick={() => onNavigate(1)}
          className={drpNavBtn}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function buildVisualContext(props: DualCalendarProps): DayVisualContext {
  const { draftRange, pendingStart, hoveredDate } = props;
  const activeRange = pendingStart
    ? hoveredDate
      ? normalizeRange(pendingStart, hoveredDate)
      : { start: pendingStart, end: pendingStart }
    : draftRange;
  return {
    activeRange,
    isPreview: Boolean(pendingStart && hoveredDate && !isSameDay(pendingStart, hoveredDate)),
    pendingStart,
    compareRange: props.compareRange,
    today: props.today,
    min: props.min,
    max: props.max,
    focusKey: props.focusKey,
    todayLabel: props.labels.today,
    weekStartsOn: props.weekStartsOn,
    onSelectDate: props.onSelectDate,
    onHoverDate: props.onHoverDate,
    onFocusDate: props.onFocusDate,
  };
}

function DualCalendar(props: DualCalendarProps) {
  const { viewMonth, navDir, ref } = props;
  const reducedMotion = Boolean(useReducedMotion());
  const rightMonth = addMonths(viewMonth, 1);
  const ctx = buildVisualContext(props);
  const dirAttr = navDir > 0 ? "next" : navDir < 0 ? "prev" : "idle";
  const initial = reducedMotion || navDir === 0 ? false : { opacity: 0, x: navDir * 14 };
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div
      ref={ref}
      onMouseLeave={() => props.onHoverDate(null)}
      className="min-w-0 flex-1 overflow-hidden px-4 pt-3 pb-3.5"
    >
      <CalendarHeader
        viewMonth={viewMonth}
        rightMonth={rightMonth}
        min={props.min}
        max={props.max}
        labels={props.labels}
        onNavigate={props.onNavigate}
      />
      <motion.div
        key={toDateKey(viewMonth)}
        data-dir={dirAttr}
        initial={initial}
        animate={{ opacity: 1, x: 0 }}
        transition={transition}
        className="flex flex-wrap justify-center gap-6 sm:flex-nowrap sm:justify-between"
      >
        <MonthTable monthDate={viewMonth} ctx={ctx} />
        <MonthTable monthDate={rightMonth} ctx={ctx} />
      </motion.div>
    </div>
  );
}
function stripPickerProps(props: DateRangePickerProps) {
  const {
    value: _v,
    defaultValue: _dv,
    onChange: _oc,
    presets: _p,
    compare: _cmp,
    compareMode: _cm,
    defaultCompare: _dc,
    onCompareModeChange: _ocmc,
    weekStartsOn: _w,
    min: _min,
    max: _max,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _ooc,
    today: _t,
    disabled: _d,
    surface: _s,
    labels: _l,
    className: _c,
    ...rest
  } = props;
  return rest;
}

interface PresetSidebarProps {
  presets: readonly DateRangePreset[];
  activePresetId: string | null;
  labels: DateRangePickerLabels;
  onSelectPreset: (preset: DateRangePreset) => void;
}

function PresetSidebar({ presets, activePresetId, labels, onSelectPreset }: PresetSidebarProps) {
  return (
    <div className="w-full border-b border-border/75 p-2 sm:w-[140px] sm:shrink-0 sm:border-r sm:border-b-0">
      <ul aria-label={labels.presetsAria} className="m-0 flex list-none flex-col gap-0.5 p-0">
        {presets.map((preset) => {
          const active = preset.id === activePresetId;
          return (
            <li key={preset.id}>
              <button
                type="button"
                aria-pressed={active}
                data-active={active ? "true" : undefined}
                onClick={() => onSelectPreset(preset)}
                className={drpPresetBtn}
              >
                <span className="truncate">{preset.label}</span>
              </button>
            </li>
          );
        })}
        <li
          data-slot="date-range-picker-custom"
          data-active={activePresetId === null ? "true" : undefined}
          className="mt-1 border-t border-border/60 px-2.5 pt-2 pb-1 text-xs text-muted-foreground data-[active=true]:font-medium data-[active=true]:text-foreground"
        >
          {labels.custom}
        </li>
      </ul>
    </div>
  );
}

function ComparePreviewRow({
  compareRange,
  prefix,
}: {
  compareRange: DateRange | null;
  prefix: string;
}) {
  return (
    <div
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
        compareRange ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="overflow-hidden">
        {compareRange && (
          <div className="flex items-center gap-1.5 pt-1.5 text-xs text-muted-foreground tabular-nums">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-3.5 shrink-0 rounded-[2px] bg-info/25 ring-1 ring-inset ring-signal/40"
            />
            <span>
              {prefix} {formatDateRange(compareRange)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function CompareControls({
  compareMode,
  compareRange,
  labels,
  onCompareModeChange,
}: {
  compareMode: DateRangeCompareMode;
  compareRange: DateRange | null;
  labels: DateRangePickerLabels;
  onCompareModeChange: (mode: DateRangeCompareMode) => void;
}) {
  const options: readonly { mode: DateRangeCompareMode; label: string }[] = [
    { mode: "off", label: labels.compareOff },
    { mode: "previous", label: labels.comparePrevious },
    { mode: "year", label: labels.compareYear },
  ];
  return (
    <>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">{labels.compareLabel}</span>
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="sr-only">{labels.compareAria}</legend>
          <div className={drpSegTrack}>
            {options.map((opt) => (
              <button
                key={opt.mode}
                type="button"
                aria-pressed={compareMode === opt.mode}
                data-active={compareMode === opt.mode ? "true" : undefined}
                onClick={() => onCompareModeChange(opt.mode)}
                className={drpSegBtn}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <ComparePreviewRow compareRange={compareRange} prefix={labels.comparePrefix} />
    </>
  );
}

interface DateRangeFooterProps {
  draftRange: DateRange;
  pendingStart: Date | null;
  compare: boolean;
  compareMode: DateRangeCompareMode;
  compareRange: DateRange | null;
  labels: DateRangePickerLabels;
  onCompareModeChange: (mode: DateRangeCompareMode) => void;
  onCancel: () => void;
  onApply: () => void;
}

function DateRangeFooter(props: DateRangeFooterProps) {
  const { draftRange, pendingStart, labels } = props;
  const dayTotal = pendingStart ? 1 : diffDaysInclusive(draftRange.start, draftRange.end);
  const summary = pendingStart
    ? labels.pendingEnd(formatDateFull(pendingStart))
    : formatDateRange(draftRange);
  return (
    <div
      data-slot="date-range-picker-footer"
      className="flex flex-wrap items-end justify-between gap-3 border-t border-border/75 px-4 py-3"
    >
      <div className="min-w-0 flex-1">
        <output className="flex flex-wrap items-baseline gap-2 text-[12.5px] leading-snug">
          <span className="font-medium text-foreground tabular-nums">{summary}</span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {labels.daysCount(dayTotal)}
          </span>
        </output>
        {props.compare && (
          <CompareControls
            compareMode={props.compareMode}
            compareRange={props.compareRange}
            labels={labels}
            onCompareModeChange={props.onCompareModeChange}
          />
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" onClick={props.onCancel} className={drpCancelBtn}>
          {labels.cancel}
        </button>
        <button
          type="button"
          disabled={pendingStart !== null}
          onClick={props.onApply}
          className={drpApplyBtn}
        >
          {labels.apply}
        </button>
      </div>
    </div>
  );
}
function usePickerBounds(today?: Date, min?: Date, max?: Date) {
  const [fallbackToday] = useState(() => toDayStart(new Date()));
  const todayDate = useMemo(
    () => (today ? toDayStart(today) : fallbackToday),
    [today, fallbackToday],
  );
  return {
    todayDate,
    minDate: useMemo(() => (min ? toDayStart(min) : undefined), [min]),
    maxDate: useMemo(() => (max ? toDayStart(max) : todayDate), [max, todayDate]),
  };
}

function useDraftState(
  committedRange: DateRange,
  committedCompare: DateRangeCompareMode,
  maxDate: Date,
) {
  const [draftRange, setDraftRange] = useState<DateRange>(committedRange);
  const [draftCompare, setDraftCompare] = useState<DateRangeCompareMode>(committedCompare);
  const [pendingStart, setPendingStart] = useState<Date | null>(null);
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    resolveInitialLeftMonth(committedRange, maxDate),
  );
  const [navDir, setNavDir] = useState<-1 | 0 | 1>(0);
  const [focusedDate, setFocusedDate] = useState<Date>(committedRange.end);
  const [focusTick, setFocusTick] = useState(0);

  const resetDraft = useCallback(() => {
    setDraftRange(committedRange);
    setDraftCompare(committedCompare);
    setPendingStart(null);
    setHoveredDate(null);
    setViewMonth(resolveInitialLeftMonth(committedRange, maxDate));
    setNavDir(0);
    setFocusedDate(committedRange.end);
  }, [committedRange, committedCompare, maxDate]);

  return {
    draftRange,
    setDraftRange,
    draftCompare,
    setDraftCompare,
    pendingStart,
    setPendingStart,
    hoveredDate,
    setHoveredDate,
    viewMonth,
    setViewMonth,
    navDir,
    setNavDir,
    focusedDate,
    setFocusedDate,
    focusTick,
    setFocusTick,
    resetDraft,
  };
}

function useDraftHandlers(
  draft: ReturnType<typeof useDraftState>,
  todayDate: Date,
  minDate: Date | undefined,
  maxDate: Date,
) {
  const selectPreset = (preset: DateRangePreset) => {
    const next = clampRange(preset.range(todayDate), minDate, maxDate);
    draft.setDraftRange(next);
    draft.setPendingStart(null);
    draft.setHoveredDate(null);
    draft.setFocusedDate(next.end);
    draft.setNavDir(0);
    draft.setViewMonth(resolveInitialLeftMonth(next, maxDate));
  };
  const selectDate = (day: Date) => {
    draft.setFocusedDate(day);
    if (!draft.pendingStart) {
      draft.setPendingStart(day);
      draft.setHoveredDate(day);
      return;
    }
    draft.setDraftRange(normalizeRange(draft.pendingStart, day));
    draft.setPendingStart(null);
    draft.setHoveredDate(null);
  };
  const focusDate = (day: Date) => {
    const targetM = monthIndex(day);
    const leftM = monthIndex(draft.viewMonth);
    if (targetM < leftM) {
      draft.setNavDir(-1);
      draft.setViewMonth(startOfMonth(day));
    } else if (targetM > leftM + 1) {
      draft.setNavDir(1);
      draft.setViewMonth(addMonths(startOfMonth(day), -1));
    }
    draft.setFocusedDate(day);
    draft.setFocusTick((n) => n + 1);
  };
  const navigateMonth = (delta: -1 | 1) => {
    draft.setNavDir(delta);
    draft.setViewMonth((prev) => addMonths(prev, delta));
  };
  return { selectPreset, selectDate, focusDate, navigateMonth };
}

function useCommittedState(
  props: DateRangePickerProps,
  todayDate: Date,
  minDate: Date | undefined,
  maxDate: Date,
) {
  const { value, compareMode, open, onOpenChange } = props;
  const [innerRange, setInnerRange] = useState<DateRange>(() =>
    props.defaultValue
      ? clampRange(props.defaultValue, minDate, maxDate)
      : getDefaultDateRange(todayDate, minDate, maxDate),
  );
  const [innerCompare, setInnerCompare] = useState<DateRangeCompareMode>(
    props.defaultCompare ?? "off",
  );
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const committedRange = useMemo(
    () => (value ? normalizeRange(value.start, value.end) : innerRange),
    [value, innerRange],
  );
  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  return {
    committedRange,
    committedCompare: compareMode ?? innerCompare,
    isOpen: open ?? innerOpen,
    setInnerRange,
    setInnerCompare,
    setOpen,
  };
}

function useDateRangeController(props: DateRangePickerProps) {
  const { value, compareMode, onChange, onCompareModeChange } = props;
  const { todayDate, minDate, maxDate } = usePickerBounds(props.today, props.min, props.max);
  const compareEnabled = props.compare ?? true;
  const committed = useCommittedState(props, todayDate, minDate, maxDate);
  const draft = useDraftState(committed.committedRange, committed.committedCompare, maxDate);
  const handlers = useDraftHandlers(draft, todayDate, minDate, maxDate);
  const apply = () => {
    if (draft.pendingStart) return;
    const mode: DateRangeCompareMode = compareEnabled ? draft.draftCompare : "off";
    const cmpRange = compareEnabled ? computeCompareRange(draft.draftRange, mode) : null;
    if (value === undefined) committed.setInnerRange(draft.draftRange);
    if (compareMode === undefined) committed.setInnerCompare(mode);
    onChange?.(draft.draftRange, cmpRange, mode);
    if (mode !== committed.committedCompare) onCompareModeChange?.(mode);
    committed.setOpen(false);
  };
  return {
    todayDate,
    minDate,
    maxDate,
    compareEnabled,
    committedRange: committed.committedRange,
    committedCompare: committed.committedCompare,
    isOpen: committed.isOpen,
    setOpen: committed.setOpen,
    draft,
    handlers,
    apply,
  };
}

function usePickerDomEffects(
  ctrl: ReturnType<typeof useDateRangeController>,
  disabled: boolean | undefined,
  rootRef: RefObject<HTMLDivElement | null>,
  triggerRef: RefObject<HTMLButtonElement | null>,
  gridRef: RefObject<HTMLDivElement | null>,
) {
  const { resetDraft, focusTick, focusedDate } = ctrl.draft;
  const { isOpen, setOpen } = ctrl;
  const dismiss = useCallback(
    (returnFocus: boolean) => {
      resetDraft();
      setOpen(false);
      if (returnFocus) triggerRef.current?.focus();
    },
    [resetDraft, setOpen, triggerRef],
  );
  useEffect(() => {
    if (!isOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) dismiss(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      dismiss(true);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, rootRef, dismiss]);
  useEffect(() => {
    if (focusTick === 0 || !isOpen) return;
    gridRef.current
      ?.querySelector<HTMLButtonElement>(`button[data-date="${toDateKey(focusedDate)}"]`)
      ?.focus();
  }, [focusTick, isOpen, focusedDate, gridRef]);
  const toggle = () => {
    if (disabled) return;
    if (isOpen) return dismiss(false);
    resetDraft();
    setOpen(true);
  };
  return { dismiss, toggle };
}
type PickerController = ReturnType<typeof useDateRangeController>;

function PickerTrigger({
  ref,
  disabled,
  panelId,
  ctrl,
  comparePrefix,
  onToggle,
}: {
  ref: Ref<HTMLButtonElement>;
  disabled?: boolean;
  panelId: string;
  ctrl: PickerController;
  comparePrefix: string;
  onToggle: () => void;
}) {
  const compareRange = ctrl.compareEnabled
    ? computeCompareRange(ctrl.committedRange, ctrl.committedCompare)
    : null;
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={ctrl.isOpen}
      aria-controls={panelId}
      onClick={onToggle}
      className={drpTrigger}
    >
      <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="truncate tabular-nums">{formatDateRange(ctrl.committedRange)}</span>
      {compareRange && (
        <span className="truncate text-xs font-normal text-muted-foreground tabular-nums">
          {comparePrefix} {formatDateRange(compareRange)}
        </span>
      )}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          ctrl.isOpen && "rotate-180",
        )}
      />
    </button>
  );
}

function PickerDialogBody({
  labels,
  presets,
  weekStartsOn,
  ctrl,
  cmpRange,
  gridRef,
}: {
  labels: DateRangePickerLabels;
  presets: readonly DateRangePreset[];
  weekStartsOn: 0 | 1;
  ctrl: PickerController;
  cmpRange: DateRange | null;
  gridRef: Ref<HTMLDivElement>;
}) {
  const { draft, handlers, todayDate, minDate, maxDate } = ctrl;
  const activePresetId = draft.pendingStart
    ? null
    : findActivePresetId(draft.draftRange, presets, todayDate, minDate, maxDate);
  const focusKey = resolveFocusKey(draft.focusedDate, draft.viewMonth, minDate, maxDate);
  return (
    <div className="flex flex-col sm:flex-row">
      <PresetSidebar
        presets={presets}
        activePresetId={activePresetId}
        labels={labels}
        onSelectPreset={handlers.selectPreset}
      />
      <DualCalendar
        ref={gridRef}
        viewMonth={draft.viewMonth}
        navDir={draft.navDir}
        draftRange={draft.draftRange}
        pendingStart={draft.pendingStart}
        hoveredDate={draft.hoveredDate}
        compareRange={cmpRange}
        today={todayDate}
        min={minDate}
        max={maxDate}
        weekStartsOn={weekStartsOn}
        focusKey={focusKey}
        labels={labels}
        onNavigate={handlers.navigateMonth}
        onSelectDate={handlers.selectDate}
        onHoverDate={draft.setHoveredDate}
        onFocusDate={handlers.focusDate}
      />
    </div>
  );
}

function PickerDialog({
  panelId,
  labels,
  presets,
  weekStartsOn,
  ctrl,
  gridRef,
  onCancel,
}: {
  panelId: string;
  labels: DateRangePickerLabels;
  presets: readonly DateRangePreset[];
  weekStartsOn: 0 | 1;
  ctrl: PickerController;
  gridRef: Ref<HTMLDivElement>;
  onCancel: () => void;
}) {
  const { draft, compareEnabled } = ctrl;
  const cmpRange = compareEnabled
    ? computeCompareRange(draft.draftRange, draft.draftCompare)
    : null;
  return (
    <dialog open id={panelId} aria-label={labels.dialogAria} className={drpDialog}>
      <div className={drpPanel}>
        <div className={drpPanelInner}>
          <PickerDialogBody
            labels={labels}
            presets={presets}
            weekStartsOn={weekStartsOn}
            ctrl={ctrl}
            cmpRange={cmpRange}
            gridRef={gridRef}
          />
          <DateRangeFooter
            draftRange={draft.draftRange}
            pendingStart={draft.pendingStart}
            compare={compareEnabled}
            compareMode={draft.draftCompare}
            compareRange={cmpRange}
            labels={labels}
            onCompareModeChange={draft.setDraftCompare}
            onCancel={onCancel}
            onApply={ctrl.apply}
          />
        </div>
      </div>
    </dialog>
  );
}

export function DateRangePicker(props: DateRangePickerProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_DATE_RANGE_PICKER_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctrl = useDateRangeController(props);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const { dismiss, toggle } = usePickerDomEffects(
    ctrl,
    props.disabled,
    rootRef,
    triggerRef,
    gridRef,
  );
  const panelId = useId();
  return (
    <div
      ref={rootRef}
      data-slot="date-range-picker"
      data-surface={props.surface ?? "clean"}
      data-open={ctrl.isOpen ? "true" : undefined}
      className={cn(drpRoot, props.className)}
      {...stripPickerProps(props)}
    >
      <PickerTrigger
        ref={triggerRef}
        disabled={props.disabled}
        panelId={panelId}
        ctrl={ctrl}
        comparePrefix={labels.comparePrefix}
        onToggle={toggle}
      />
      {ctrl.isOpen && (
        <PickerDialog
          panelId={panelId}
          labels={labels}
          presets={props.presets ?? DEFAULT_DATE_RANGE_PRESETS}
          weekStartsOn={props.weekStartsOn ?? 1}
          ctrl={ctrl}
          gridRef={gridRef}
          onCancel={() => dismiss(false)}
        />
      )}
    </div>
  );
}
