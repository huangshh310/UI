"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { Ref } from "react";
import {
  addMonths,
  buildMonthMatrix,
  endOfMonth,
  formatMonthTitle,
  getWeekdayLabels,
  isSameDay,
  monthIndex,
  normalizeRange,
  toDateKey,
} from "./date-range-picker.a-date.js";
import { DayCell, type DayVisualContext } from "./date-range-picker.b-a-cell.js";
import type { DateRange, DateRangePickerLabels } from "./date-range-picker.types.js";
import { drpNavBtn } from "./date-range-picker.variants.js";

export interface DualCalendarProps {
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

export function DualCalendar(props: DualCalendarProps) {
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
