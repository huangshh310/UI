"use client";

/**
 * Calendar 单月网格渲染与键盘导航处理。
 */
import { cn } from "@matt-ui/utils";
import type { KeyboardEvent, ReactNode } from "react";
import {
  addDays,
  addMonths,
  buildMonthWeeks,
  dateKey,
  getISOWeekNumber,
  isDateBlocked,
  isSameDay,
  isSameMonth,
  resolveNavigableDate,
} from "./calendar-date.js";
import { CalendarDayCell, computeCalendarDayState } from "./calendar-day-cell.js";
import type {
  CalendarAccent,
  CalendarDayRenderState,
  CalendarRadius,
  CalendarSize,
  DateRange,
} from "./calendar.types.js";
import {
  calendarRowVariants,
  calendarTableVariants,
  calendarWeekdayVariants,
} from "./calendar.variants.js";

export interface CalendarGridProps {
  month: Date;
  weekdays: string[];
  locale: string;
  weekStartsOn: 0 | 1;
  mode: "single" | "range";
  size: CalendarSize;
  radius: CalendarRadius;
  accent: CalendarAccent;
  selectedDate: Date | null;
  selectedRange: DateRange;
  previewRange: DateRange;
  focusedDate: Date;
  today: Date | null;
  highlightKeys: Set<string>;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  showOutsideDays: boolean;
  showWeekNumbers: boolean;
  /** 整体禁用：全部日期不可点击 */
  disabled: boolean;
  /** 只读：网格标记 aria-readonly */
  readOnly: boolean;
  weekNumberLabel: string;
  renderDay?: (day: Date, state: CalendarDayRenderState) => ReactNode;
  onSelect: (date: Date) => void;
  onHoverDate?: (date: Date | null) => void;
  onFocusDate: (date: Date) => void;
  gridLabel: string;
}

const resolveKeyMove = (date: Date, key: string, weekStartsOn: 0 | 1): Date | null => {
  const moves: Record<string, () => Date> = {
    ArrowLeft: () => addDays(date, -1),
    ArrowRight: () => addDays(date, 1),
    ArrowUp: () => addDays(date, -7),
    ArrowDown: () => addDays(date, 7),
    PageUp: () => addMonths(date, -1),
    PageDown: () => addMonths(date, 1),
    Home: () => addDays(date, -((date.getDay() - weekStartsOn + 7) % 7)),
    End: () => addDays(date, 6 - ((date.getDay() - weekStartsOn + 7) % 7)),
  };
  return moves[key]?.() ?? null;
};

const WeekdayHeader = ({
  weekdays,
  size,
  showWeekNumbers,
  weekNumberLabel,
}: {
  weekdays: string[];
  size: CalendarSize;
  showWeekNumbers: boolean;
  weekNumberLabel: string;
}) => (
  <thead>
    <tr>
      {showWeekNumbers && (
        <th scope="col" className={cn(calendarWeekdayVariants({ size }), "w-7 pr-1")}>
          {weekNumberLabel}
        </th>
      )}
      {weekdays.map((dayName, idx) => (
        <th key={`${dayName}-${idx}`} scope="col" className={calendarWeekdayVariants({ size })}>
          {dayName}
        </th>
      ))}
    </tr>
  </thead>
);

const renderWeekDay = (
  day: Date,
  props: CalendarGridProps,
  activeRange: DateRange,
  hasRangeSpan: boolean,
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, date: Date) => void,
) => {
  const outside = !isSameMonth(day, props.month);
  const key = dateKey(day);
  return (
    <CalendarDayCell
      key={key}
      day={day}
      outside={outside}
      disabled={
        props.disabled || isDateBlocked(day, props.minDate, props.maxDate, props.isDateDisabled)
      }
      isToday={isSameDay(day, props.today)}
      isHighlighted={props.highlightKeys.has(key)}
      isFocused={isSameDay(day, props.focusedDate) && !outside}
      size={props.size}
      radius={props.radius}
      accent={props.accent}
      state={computeCalendarDayState(day, props.mode, props.selectedDate, activeRange)}
      hasRangeSpan={hasRangeSpan}
      locale={props.locale}
      showOutsideDays={props.showOutsideDays}
      renderDay={props.renderDay}
      onSelect={props.onSelect}
      onHoverDate={props.onHoverDate}
      onKeyDown={onKeyDown}
    />
  );
};

const CalendarWeekRow = ({
  week,
  props,
  activeRange,
  hasRangeSpan,
  onKeyDown,
}: {
  week: Date[];
  props: CalendarGridProps;
  activeRange: DateRange;
  hasRangeSpan: boolean;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, date: Date) => void;
}) => {
  const anchorDay = week[3] ?? week[0] ?? props.month;
  return (
    <tr className={calendarRowVariants({ size: props.size })}>
      {props.showWeekNumbers && (
        <th
          scope="row"
          className="w-7 p-0 pr-1 text-center font-mono text-[11px] font-normal text-muted-foreground tabular-nums"
        >
          {getISOWeekNumber(anchorDay)}
        </th>
      )}
      {week.map((day) => renderWeekDay(day, props, activeRange, hasRangeSpan, onKeyDown))}
    </tr>
  );
};

export const CalendarGrid = (props: CalendarGridProps) => {
  const weeks = buildMonthWeeks(props.month, props.weekStartsOn);
  const activeRange = props.previewRange.start ? props.previewRange : props.selectedRange;
  const hasRangeSpan = Boolean(
    activeRange.start && activeRange.end && !isSameDay(activeRange.start, activeRange.end),
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, date: Date) => {
    const rawNext = resolveKeyMove(date, event.key, props.weekStartsOn);
    if (!rawNext) return;
    event.preventDefault();
    const next = resolveNavigableDate(
      date,
      rawNext,
      props.minDate,
      props.maxDate,
      props.isDateDisabled,
    );
    if (next) props.onFocusDate(next);
  };

  return (
    <table
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
      role="grid"
      aria-label={props.gridLabel}
      aria-readonly={props.readOnly || undefined}
      className={cn(
        calendarTableVariants({ size: props.size }),
        (props.showWeekNumbers || props.renderDay) && "w-auto",
      )}
    >
      <WeekdayHeader
        weekdays={props.weekdays}
        size={props.size}
        showWeekNumbers={props.showWeekNumbers}
        weekNumberLabel={props.weekNumberLabel}
      />
      <tbody>
        {weeks.map((week, rowIndex) => (
          <CalendarWeekRow
            key={rowIndex}
            week={week}
            props={props}
            activeRange={activeRange}
            hasRangeSpan={hasRangeSpan}
            onKeyDown={handleKeyDown}
          />
        ))}
      </tbody>
    </table>
  );
};
