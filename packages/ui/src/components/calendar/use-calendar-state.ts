"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  applyRangePick,
  dateKey,
  findFirstEnabledDayOfMonth,
  isSameMonth,
  startOfDay,
  startOfMonth,
} from "./calendar-date.js";
import type { CalendarProps, DateRange } from "./calendar.types.js";

export const EMPTY_RANGE: DateRange = { start: null, end: null };

const initialDate = (props: CalendarProps, today: Date) =>
  props.value ??
  props.defaultValue ??
  props.range?.start ??
  props.defaultRange?.start ??
  props.month ??
  props.defaultMonth ??
  today;

const subscribeNoop = () => () => {};
const getClientTodayMs = () => startOfDay(new Date()).getTime();
const getServerTodayMs = () => null;

const useClientToday = () => {
  const ms = useSyncExternalStore(subscribeNoop, getClientTodayMs, getServerTodayMs);
  return useMemo(() => (ms === null ? null : new Date(ms)), [ms]);
};

const useCalendarDates = (props: CalendarProps) => {
  const today = useClientToday();
  const [innerValue, setInnerValue] = useState<Date | null>(props.defaultValue ?? null);
  const [innerRange, setInnerRange] = useState<DateRange>(props.defaultRange ?? EMPTY_RANGE);
  const [innerMonth, setInnerMonth] = useState<Date>(() =>
    startOfMonth(props.month ?? props.defaultMonth ?? initialDate(props, startOfDay(new Date()))),
  );
  const [focusedDate, setFocusedDate] = useState<Date>(() =>
    initialDate(props, startOfDay(new Date())),
  );
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ key: string; seq: number } | null>(null);
  return {
    today,
    innerValue,
    setInnerValue,
    innerRange,
    setInnerRange,
    innerMonth,
    setInnerMonth,
    focusedDate,
    setFocusedDate,
    hoveredDate,
    setHoveredDate,
    focusRequest,
    setFocusRequest,
  };
};

export const useCalendarState = (props: CalendarProps) => {
  const d = useCalendarDates(props);
  const selectedDate = props.value !== undefined ? props.value : d.innerValue;
  const selectedRange = props.range !== undefined ? props.range : d.innerRange;
  const viewMonth = props.month ? startOfMonth(props.month) : d.innerMonth;

  const setMonth = (next: Date, syncFocus = true) => {
    const normalized = startOfMonth(next);
    if (!props.month) d.setInnerMonth(normalized);
    if (syncFocus) {
      d.setFocusedDate(
        findFirstEnabledDayOfMonth(normalized, props.minDate, props.maxDate, props.isDateDisabled),
      );
    }
    props.onMonthChange?.(normalized);
  };
  const selectDate = (date: Date) => {
    const day = startOfDay(date);
    d.setFocusedDate(day);
    d.setHoveredDate(null);
    if (props.disabled || props.readOnly) return;
    if (props.mode === "range") {
      const nextRange = applyRangePick(selectedRange, day);
      if (props.range === undefined) d.setInnerRange(nextRange);
      props.onRangeChange?.(nextRange);
      return;
    }
    if (props.value === undefined) d.setInnerValue(day);
    props.onValueChange?.(day);
  };
  const focusDate = (next: Date, visibleMonths: Date[]) => {
    d.setFocusedDate(next);
    d.setFocusRequest((prev) => ({ key: dateKey(next), seq: (prev?.seq ?? 0) + 1 }));
    if (!visibleMonths.some((m) => isSameMonth(m, next))) setMonth(next, false);
  };

  return {
    today: d.today,
    selectedDate,
    selectedRange,
    viewMonth,
    focusedDate: d.focusedDate,
    hoveredDate: d.hoveredDate,
    setHoveredDate: d.setHoveredDate,
    focusRequest: d.focusRequest,
    setMonth,
    selectDate,
    focusDate,
  };
};
