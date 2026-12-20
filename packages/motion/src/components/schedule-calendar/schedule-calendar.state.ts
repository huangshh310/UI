"use client";

import { useState } from "react";
import {
  addDaysIso,
  addMonthsIso,
  addYearsIso,
  getTodayIso,
  parseEvent,
  type ParsedEvent,
} from "./schedule-calendar.date.js";
import type {
  ScheduleCalendarBaseProps,
  ScheduleCalendarEvent,
  ScheduleCalendarLabels,
  ScheduleCalendarProps,
  ScheduleCalendarSurface,
  ScheduleCalendarTone,
  ScheduleCalendarView,
} from "./schedule-calendar.types.js";

export interface ViewportConfig {
  days: 5 | 7;
  startHour: number;
  endHour: number;
  currentTime: string;
  bar: boolean;
  surface: ScheduleCalendarSurface;
  reduced: boolean;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
}

export function stripCalendarProps<TSource>(raw: ScheduleCalendarProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    date: _d,
    defaultDate: _dd,
    onDateChange: _od,
    view: _v,
    defaultView: _dv,
    onViewChange: _ov,
    selectedEventId: _sei,
    defaultSelectedEventId: _dsei,
    onSelectedEventIdChange: _osei,
    days: _dy,
    startHour: _sh,
    endHour: _eh,
    today: _t,
    currentTime: _ct,
    bar: _b,
    surface: _sf,
    palette: _pl,
    formatDate: _fd,
    formatTime: _ft,
    labels: _lb,
    onEventClick: _oe,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

export function resolveViewportConfig(
  raw: ScheduleCalendarBaseProps,
  reduced: boolean,
  toneColors: Record<ScheduleCalendarTone, string>,
  labels: ScheduleCalendarLabels,
): ViewportConfig {
  return {
    days: raw.days ?? 7,
    startHour: raw.startHour ?? 8,
    endHour: raw.endHour ?? 18,
    currentTime: raw.currentTime ?? "11:20",
    bar: raw.bar ?? true,
    surface: raw.surface ?? "clean",
    reduced,
    toneColors,
    labels,
    formatTime: raw.formatTime,
  };
}

function resolveDefaultToday(
  raw: ScheduleCalendarBaseProps,
  events: readonly ScheduleCalendarEvent[],
): string {
  if (raw.today) return raw.today;
  if (raw.defaultDate) return raw.defaultDate;
  if (events[0]?.start) return events[0].start.slice(0, 10);
  return getTodayIso();
}

function stepDateByView(view: ScheduleCalendarView, date: string, dir: -1 | 1): string {
  if (view === "day") return addDaysIso(date, dir);
  if (view === "week") return addDaysIso(date, dir * 7);
  if (view === "month") return addMonthsIso(date, dir);
  return addYearsIso(date, dir);
}

export function useScheduleCalendarState(
  raw: ScheduleCalendarBaseProps,
  events: readonly ScheduleCalendarEvent[],
) {
  const today = resolveDefaultToday(raw, events);
  const [innerDate, setInnerDate] = useState(raw.defaultDate ?? today);
  const [innerView, setInnerView] = useState<ScheduleCalendarView>(raw.defaultView ?? "week");
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);
  const [innerPickedId, setInnerPickedId] = useState<string | null>(
    raw.defaultSelectedEventId ?? null,
  );
  const date = raw.date ?? innerDate;
  const view = raw.view ?? innerView;
  const pickedId = raw.selectedEventId !== undefined ? raw.selectedEventId : innerPickedId;

  const commitSelected = (next: string | null) => {
    if (raw.selectedEventId === undefined) setInnerPickedId(next);
    raw.onSelectedEventIdChange?.(next);
  };
  const commitDate = (next: string, dir: -1 | 0 | 1) => {
    setSlideDir(dir);
    commitSelected(null);
    if (raw.date === undefined) setInnerDate(next);
    raw.onDateChange?.(next);
  };
  const commitView = (next: ScheduleCalendarView) => {
    setSlideDir(0);
    if (raw.view === undefined) setInnerView(next);
    raw.onViewChange?.(next);
  };

  return {
    today,
    date,
    view,
    slideDir,
    pickedId,
    setPickedId: commitSelected,
    commitView,
    onPrev: () => commitDate(stepDateByView(view, date, -1), -1),
    onNext: () => commitDate(stepDateByView(view, date, 1), 1),
    onToday: () => commitDate(today, 0),
    onSelectDate: (iso: string) => commitDate(iso, 0),
    openDay: (iso: string) => (commitDate(iso, 0), commitView("day")),
    openMonth: (iso: string) => (commitDate(iso, 0), commitView("month")),
  };
}

export function groupEventsByDate(events: readonly ScheduleCalendarEvent[]) {
  const map = new Map<string, ParsedEvent[]>();
  for (const raw of events) {
    const parsed = parseEvent(raw);
    const list = map.get(parsed.dateKey);
    if (list) list.push(parsed);
    else map.set(parsed.dateKey, [parsed]);
  }
  for (const list of map.values()) {
    // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 目标不含 toSorted
    list.sort((a, b) => a.startMin - b.startMin);
  }
  return map;
}
