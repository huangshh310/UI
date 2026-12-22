"use client";

/**
 * Calendar：支持单日/区间选择、悬停区间预览、双月并排、年月下拉直达、周号列、自定义单元格与方向键导航。
 * 交互与日期计算均由原生 grid ARIA 语义与 Intl.DateTimeFormat 实现，零额外外部日期库依赖。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, useRef } from "react";
import {
  addMonths,
  dateKey,
  formatMonthTitle,
  getWeekdayLabels,
  isDateBlocked,
  startOfDay,
} from "./calendar-date.js";
import { CalendarGrid } from "./calendar-grid.js";
import { CalendarHeader } from "./calendar-header.js";
import type { CalendarLabels, CalendarProps, DateRange } from "./calendar.types.js";
import { calendarRootVariants, DEFAULT_CALENDAR_LABELS } from "./calendar.variants.js";
import { EMPTY_RANGE, useCalendarState } from "./use-calendar-state.js";

const computePreviewRange = (
  mode: "single" | "range",
  selectedRange: DateRange,
  hoveredDate: Date | null,
): DateRange => {
  if (mode !== "range" || !selectedRange.start || selectedRange.end || !hoveredDate) {
    return EMPTY_RANGE;
  }
  const startTime = startOfDay(selectedRange.start).getTime();
  const hoverTime = startOfDay(hoveredDate).getTime();
  return hoverTime < startTime
    ? { start: startOfDay(hoveredDate), end: startOfDay(selectedRange.start) }
    : { start: startOfDay(selectedRange.start), end: startOfDay(hoveredDate) };
};

const CalendarFooter = ({
  showTodayButton,
  disabled,
  label,
  onJumpToday,
  footer,
}: {
  showTodayButton: boolean;
  disabled: boolean;
  label: string;
  onJumpToday: () => void;
  footer?: CalendarProps["footer"];
}) => {
  if (!showTodayButton && !footer) return null;
  return (
    <div data-slot="calendar-footer" className="mt-2 flex items-center justify-between gap-2 pt-1">
      {showTodayButton ? (
        <button
          type="button"
          disabled={disabled}
          onClick={onJumpToday}
          className="cursor-pointer rounded-md border border-solid border-transparent bg-transparent px-2 py-1 font-sans text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
        >
          {label}
        </button>
      ) : (
        <span />
      )}
      {footer}
    </div>
  );
};

interface CalendarMonthsProps {
  months: Date[];
  weekdays: string[];
  locale: string;
  weekStartsOn: 0 | 1;
  highlightKeys: Set<string>;
  labels: CalendarLabels;
  props: CalendarProps;
  state: ReturnType<typeof useCalendarState>;
}

const CalendarMonths = ({
  months,
  weekdays,
  locale,
  weekStartsOn,
  highlightKeys,
  labels,
  props,
  state,
}: CalendarMonthsProps) => {
  const mode = props.mode ?? "single";
  const previewRange = computePreviewRange(mode, state.selectedRange, state.hoveredDate);
  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      {months.map((month) => (
        <CalendarGrid
          key={dateKey(month)}
          month={month}
          weekdays={weekdays}
          locale={locale}
          weekStartsOn={weekStartsOn}
          mode={mode}
          size={props.size ?? "md"}
          radius={props.radius ?? "md"}
          accent={props.accent ?? "primary"}
          selectedDate={state.selectedDate}
          selectedRange={state.selectedRange}
          previewRange={previewRange}
          focusedDate={state.focusedDate}
          today={state.today}
          highlightKeys={highlightKeys}
          minDate={props.minDate}
          maxDate={props.maxDate}
          isDateDisabled={props.isDateDisabled}
          showOutsideDays={props.showOutsideDays ?? true}
          showWeekNumbers={Boolean(props.showWeekNumbers)}
          disabled={Boolean(props.disabled)}
          readOnly={Boolean(props.readOnly)}
          weekNumberLabel={labels.weekNumber}
          renderDay={props.renderDay}
          onSelect={state.selectDate}
          onHoverDate={mode === "range" ? state.setHoveredDate : undefined}
          onFocusDate={(next) => state.focusDate(next, months)}
          gridLabel={formatMonthTitle(month, locale)}
        />
      ))}
    </div>
  );
};

const jumpToToday = (props: CalendarProps, state: ReturnType<typeof useCalendarState>) => {
  const now = state.today ?? startOfDay(new Date());
  state.setMonth(now);
  if (
    props.mode !== "range" &&
    !isDateBlocked(now, props.minDate, props.maxDate, props.isDateDisabled)
  ) {
    state.selectDate(now);
  }
};

const resolveCalendarConfig = (props: CalendarProps) => ({
  locale: props.locale ?? "zh-CN",
  weekStartsOn: props.weekStartsOn ?? (0 as const),
  variant: props.variant ?? ("default" as const),
  size: props.size ?? ("md" as const),
  accent: props.accent ?? ("primary" as const),
  captionLayout: props.captionLayout ?? ("label" as const),
  monthCount: props.numberOfMonths ?? 1,
});

const useCalendarFocusSync = (
  rootRef: React.RefObject<HTMLDivElement | null>,
  focusRequest: { key: string; seq: number } | null,
) => {
  useEffect(() => {
    if (!focusRequest) return;
    rootRef.current
      ?.querySelector<HTMLButtonElement>(`button[data-day="${focusRequest.key}"]`)
      ?.focus();
  }, [rootRef, focusRequest]);
};

const buildHeaderProps = (
  props: CalendarProps,
  months: Date[],
  cfg: ReturnType<typeof resolveCalendarConfig>,
  state: ReturnType<typeof useCalendarState>,
  labels: CalendarLabels,
) => ({
  months,
  locale: cfg.locale,
  captionLayout: cfg.captionLayout,
  fromYear: props.fromYear,
  toYear: props.toYear,
  minDate: props.minDate,
  maxDate: props.maxDate,
  labels,
  disabled: Boolean(props.disabled),
  onPrev: () => state.setMonth(addMonths(state.viewMonth, -1)),
  onNext: () => state.setMonth(addMonths(state.viewMonth, 1)),
  onSelectMonth: state.setMonth,
});

export const Calendar = (props: CalendarProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const state = useCalendarState(props);
  const cfg = resolveCalendarConfig(props);
  const labels = useMemo(() => ({ ...DEFAULT_CALENDAR_LABELS, ...props.labels }), [props.labels]);
  const months = Array.from({ length: cfg.monthCount }, (_, i) => addMonths(state.viewMonth, i));
  const weekdays = getWeekdayLabels(cfg.locale, cfg.weekStartsOn);
  const highlightKeys = useMemo(
    () => new Set((props.highlightDates ?? []).map(dateKey)),
    [props.highlightDates],
  );
  useCalendarFocusSync(rootRef, state.focusRequest);

  return (
    <div
      ref={rootRef}
      data-slot="calendar"
      data-variant={cfg.variant}
      data-size={cfg.size}
      data-accent={cfg.accent}
      data-disabled={props.disabled ? "" : undefined}
      data-readonly={props.readOnly ? "" : undefined}
      aria-label={props["aria-label"]}
      className={cn(
        calendarRootVariants({ variant: cfg.variant, size: cfg.size }),
        props.disabled && "opacity-60",
        props.className,
      )}
      style={props.style}
    >
      <CalendarHeader {...buildHeaderProps(props, months, cfg, state, labels)} />
      <CalendarMonths
        months={months}
        weekdays={weekdays}
        locale={cfg.locale}
        weekStartsOn={cfg.weekStartsOn}
        highlightKeys={highlightKeys}
        labels={labels}
        props={props}
        state={state}
      />
      <CalendarFooter
        showTodayButton={Boolean(props.showTodayButton)}
        disabled={Boolean(props.disabled)}
        label={labels.today}
        onJumpToday={() => jumpToToday(props, state)}
        footer={props.footer}
      />
    </div>
  );
};
