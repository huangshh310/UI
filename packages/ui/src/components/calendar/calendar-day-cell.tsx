"use client";

/**
 * Calendar 日期单元格与区间色带样式。
 */
import { cn } from "@matt-ui/utils";
import type { KeyboardEvent, ReactNode } from "react";
import { dateKey, formatDayLabel, isBetweenRange, isSameDay } from "./calendar-date.js";
import type {
  CalendarAccent,
  CalendarDayRenderState,
  CalendarRadius,
  CalendarSize,
  DateRange,
} from "./calendar.types.js";
import { calendarDayVariants } from "./calendar.variants.js";

const SELECTED_BY_ACCENT: Record<CalendarAccent, string> = {
  primary: "bg-primary font-medium text-primary-foreground hover:bg-primary/90",
  signal:
    "bg-signal font-medium text-signal-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.24)] hover:bg-signal/92",
};

const BAND_BY_ACCENT: Record<CalendarAccent, string> = {
  primary: "bg-secondary/85 dark:bg-white/8",
  signal: "bg-signal/12 dark:bg-signal/22",
};

const BAND_START_RADIUS: Record<CalendarRadius, string> = {
  md: "rounded-l-lg",
  lg: "rounded-l-xl",
  full: "rounded-l-full",
};

const BAND_END_RADIUS: Record<CalendarRadius, string> = {
  md: "rounded-r-lg",
  lg: "rounded-r-xl",
  full: "rounded-r-full",
};

export interface CalendarDayState {
  selected: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  inRange: boolean;
}

export const computeCalendarDayState = (
  date: Date,
  mode: "single" | "range",
  selectedDate: Date | null,
  activeRange: DateRange,
): CalendarDayState => {
  if (mode === "single") {
    return {
      selected: isSameDay(date, selectedDate),
      rangeStart: false,
      rangeEnd: false,
      inRange: false,
    };
  }
  const rangeStart = isSameDay(date, activeRange.start);
  const rangeEnd = isSameDay(date, activeRange.end);
  return {
    selected: rangeStart || rangeEnd,
    rangeStart,
    rangeEnd,
    inRange: isBetweenRange(date, activeRange),
  };
};

const cellBandClass = (
  state: CalendarDayState,
  hasRangeSpan: boolean,
  radius: CalendarRadius,
  accent: CalendarAccent,
) => {
  const band = BAND_BY_ACCENT[accent];
  return cn(
    "p-0 text-center",
    state.inRange && cn(band, "first:rounded-l-lg last:rounded-r-lg"),
    hasRangeSpan && state.rangeStart && cn(band, BAND_START_RADIUS[radius]),
    hasRangeSpan && state.rangeEnd && cn(band, BAND_END_RADIUS[radius]),
  );
};

const dayButtonClass = (
  outside: boolean,
  state: CalendarDayState,
  size: CalendarSize,
  radius: CalendarRadius,
  accent: CalendarAccent,
  hasCustomRender: boolean,
) =>
  cn(
    calendarDayVariants({ size, radius }),
    hasCustomRender && "h-auto min-h-11 w-10 flex-col gap-0.5 py-1 leading-tight",
    outside && !state.selected && "text-muted-foreground",
    state.inRange && "rounded-none hover:bg-accent",
    state.selected && SELECTED_BY_ACCENT[accent],
  );

export interface CalendarDayCellProps {
  day: Date;
  outside: boolean;
  disabled: boolean;
  isToday: boolean;
  isHighlighted: boolean;
  isFocused: boolean;
  size: CalendarSize;
  radius: CalendarRadius;
  accent: CalendarAccent;
  state: CalendarDayState;
  hasRangeSpan: boolean;
  locale: string;
  showOutsideDays: boolean;
  renderDay?: (day: Date, state: CalendarDayRenderState) => ReactNode;
  onSelect: (date: Date) => void;
  onHoverDate?: (date: Date | null) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, date: Date) => void;
}

const DayIndicatorDot = ({
  selected,
  accent,
  isToday,
}: {
  selected: boolean;
  accent: CalendarAccent;
  isToday: boolean;
}) => {
  const color = selected
    ? accent === "signal"
      ? "bg-signal-foreground"
      : "bg-primary-foreground"
    : isToday
      ? accent === "signal"
        ? "bg-signal"
        : "bg-primary"
      : "bg-foreground/45";
  return <span aria-hidden="true" className={cn("absolute bottom-1 size-1 rounded-full", color)} />;
};

const DayCellBody = ({
  day,
  locale,
  renderDay,
  renderState,
  showDot,
  accent,
}: {
  day: Date;
  locale: string;
  renderDay?: (day: Date, state: CalendarDayRenderState) => ReactNode;
  renderState: CalendarDayRenderState;
  showDot: boolean;
  accent: CalendarAccent;
}) => (
  <>
    {renderDay ? (
      <>
        <span className="sr-only">{formatDayLabel(day, locale)} </span>
        {renderDay(day, renderState)}
      </>
    ) : (
      <span>{day.getDate()}</span>
    )}
    {showDot && (
      <DayIndicatorDot
        selected={renderState.selected}
        accent={accent}
        isToday={renderState.isToday}
      />
    )}
  </>
);

export const CalendarDayCell = (props: CalendarDayCellProps) => {
  const { day, outside, disabled, isToday, isHighlighted, isFocused, state, renderDay } = props;
  if (outside && !props.showOutsideDays) {
    return <td aria-hidden="true" className="p-0" />;
  }

  const renderState: CalendarDayRenderState = {
    ...state,
    outside,
    disabled,
    isToday,
    isHighlighted,
  };

  return (
    <td className={cellBandClass(state, props.hasRangeSpan, props.radius, props.accent)}>
      <button
        type="button"
        data-day={dateKey(day)}
        tabIndex={isFocused ? 0 : -1}
        disabled={disabled}
        aria-label={renderDay ? undefined : formatDayLabel(day, props.locale)}
        aria-pressed={state.selected}
        aria-current={isToday ? "date" : undefined}
        onClick={() => props.onSelect(day)}
        onMouseEnter={() => props.onHoverDate?.(day)}
        onMouseLeave={() => props.onHoverDate?.(null)}
        onKeyDown={(event) => props.onKeyDown(event, day)}
        className={dayButtonClass(
          outside,
          state,
          props.size,
          props.radius,
          props.accent,
          Boolean(renderDay),
        )}
      >
        <DayCellBody
          day={day}
          locale={props.locale}
          renderDay={renderDay}
          renderState={renderState}
          showDot={!renderDay && (isToday || isHighlighted)}
          accent={props.accent}
        />
      </button>
    </td>
  );
};
