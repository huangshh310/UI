"use client";

import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { MonthCalendarView, YearCalendarView } from "./schedule-calendar.calendar-views.js";
import {
  addDaysIso,
  addMonthsIso,
  addYearsIso,
  parseEvent,
  type ParsedEvent,
} from "./schedule-calendar.date.js";
import { DayDetailsSidebar } from "./schedule-calendar.sidebar.js";
import { DayTimeGrid, WeekTimeGrid } from "./schedule-calendar.timegrid.js";
import { ScheduleCalendarToolbar } from "./schedule-calendar.toolbar.js";
import type {
  ScheduleCalendarProps,
  ScheduleCalendarSurface,
  ScheduleCalendarView,
} from "./schedule-calendar.types.js";
import { scFrame, scInner, scRoot } from "./schedule-calendar.variants.js";

function stripCalendarProps(raw: ScheduleCalendarProps) {
  const {
    events: _e,
    date: _d,
    defaultDate: _dd,
    onDateChange: _od,
    view: _v,
    defaultView: _dv,
    onViewChange: _ov,
    days: _dy,
    startHour: _sh,
    endHour: _eh,
    today: _t,
    currentTime: _ct,
    bar: _b,
    surface: _sf,
    onEventClick: _oe,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function resolveDefaultToday(raw: ScheduleCalendarProps): string {
  if (raw.today) return raw.today;
  if (raw.defaultDate) return raw.defaultDate;
  if (raw.events[0]?.start) return raw.events[0].start.slice(0, 10);
  return "2026-02-04";
}

function stepDateByView(view: ScheduleCalendarView, date: string, dir: -1 | 1): string {
  if (view === "day") return addDaysIso(date, dir);
  if (view === "week") return addDaysIso(date, dir * 7);
  if (view === "month") return addMonthsIso(date, dir);
  return addYearsIso(date, dir);
}

function useScheduleCalendarState(raw: ScheduleCalendarProps) {
  const today = resolveDefaultToday(raw);
  const [innerDate, setInnerDate] = useState(raw.defaultDate ?? today);
  const [innerView, setInnerView] = useState<ScheduleCalendarView>(raw.defaultView ?? "week");
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);
  const [pickedId, setPickedId] = useState<string | null>(null);

  const date = raw.date ?? innerDate;
  const view = raw.view ?? innerView;

  const commitDate = (next: string, dir: -1 | 0 | 1) => {
    setSlideDir(dir);
    setPickedId(null);
    if (raw.date === undefined) setInnerDate(next);
    raw.onDateChange?.(next);
  };

  const commitView = (next: ScheduleCalendarView) => {
    setSlideDir(0);
    if (raw.view === undefined) setInnerView(next);
    raw.onViewChange?.(next);
  };

  const openDay = (iso: string) => {
    commitDate(iso, 0);
    commitView("day");
  };

  const openMonth = (iso: string) => {
    commitDate(iso, 0);
    commitView("month");
  };

  return {
    today,
    date,
    view,
    slideDir,
    pickedId,
    setPickedId,
    commitView,
    onPrev: () => commitDate(stepDateByView(view, date, -1), -1),
    onNext: () => commitDate(stepDateByView(view, date, 1), 1),
    onToday: () => commitDate(today, 0),
    onSelectDate: (iso: string) => commitDate(iso, 0),
    openDay,
    openMonth,
  };
}

function groupEventsByDate(events: readonly ScheduleCalendarProps["events"][number][]) {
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

interface ViewportConfig {
  days: 5 | 7;
  startHour: number;
  endHour: number;
  currentTime: string;
  bar: boolean;
  surface: ScheduleCalendarSurface;
  reduced: boolean;
}

function DayViewPane({
  cfg,
  state,
  dayEvents,
  onSelectEvent,
}: {
  cfg: ViewportConfig;
  state: ReturnType<typeof useScheduleCalendarState>;
  dayEvents: readonly ParsedEvent[];
  onSelectEvent: (ev: ParsedEvent) => void;
}) {
  const selectedEvent = dayEvents.find((ev) => ev.id === state.pickedId) ?? dayEvents[0] ?? null;
  return (
    <div className="flex flex-col @min-[42rem]/sc:flex-row">
      <DayTimeGrid
        currentTime={cfg.currentTime}
        date={state.date}
        endHour={cfg.endHour}
        events={dayEvents}
        onSelectEvent={onSelectEvent}
        reduced={cfg.reduced}
        selectedId={selectedEvent?.id ?? null}
        startHour={cfg.startHour}
        surface={cfg.surface}
        today={state.today}
      />
      <DayDetailsSidebar
        date={state.date}
        onSelectDate={state.onSelectDate}
        selectedEvent={selectedEvent}
        surface={cfg.surface}
        today={state.today}
      />
    </div>
  );
}

interface CalendarViewportProps {
  cfg: ViewportConfig;
  state: ReturnType<typeof useScheduleCalendarState>;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  onEventClick?: ScheduleCalendarProps["onEventClick"];
}

function CalendarViewport({ cfg, state, eventsByDate, onEventClick }: CalendarViewportProps) {
  const handleSelect = (ev: ParsedEvent) => {
    state.setPickedId(ev.id);
    onEventClick?.(ev);
  };
  if (state.view === "day") {
    return (
      <DayViewPane
        cfg={cfg}
        dayEvents={eventsByDate.get(state.date) ?? []}
        onSelectEvent={handleSelect}
        state={state}
      />
    );
  }
  if (state.view === "month") {
    return (
      <MonthCalendarView
        date={state.date}
        eventsByDate={eventsByDate}
        onOpenDay={state.openDay}
        today={state.today}
      />
    );
  }
  if (state.view === "year") {
    return (
      <YearCalendarView
        date={state.date}
        eventsByDate={eventsByDate}
        onOpenDay={state.openDay}
        onOpenMonth={state.openMonth}
        today={state.today}
      />
    );
  }
  return (
    <WeekTimeGrid
      {...cfg}
      date={state.date}
      eventsByDate={eventsByDate}
      interactive={Boolean(onEventClick)}
      onNext={state.onNext}
      onPrev={state.onPrev}
      onSelectEvent={onEventClick ? handleSelect : undefined}
      today={state.today}
    />
  );
}

function resolveViewportConfig(raw: ScheduleCalendarProps, reduced: boolean): ViewportConfig {
  return {
    days: raw.days ?? 7,
    startHour: raw.startHour ?? 8,
    endHour: raw.endHour ?? 18,
    currentTime: raw.currentTime ?? "11:20",
    bar: raw.bar ?? true,
    surface: raw.surface ?? "clean",
    reduced,
  };
}

export function ScheduleCalendar(raw: ScheduleCalendarProps) {
  const cfg = resolveViewportConfig(raw, Boolean(useReducedMotion()));
  const state = useScheduleCalendarState(raw);
  const eventsByDate = useMemo(() => groupEventsByDate(raw.events), [raw.events]);
  const classic = cfg.surface === "classic";
  const enterX = cfg.reduced || state.slideDir === 0 ? 0 : state.slideDir * 16;
  const toolbar = cfg.bar ? (
    <ScheduleCalendarToolbar
      date={state.date}
      days={cfg.days}
      onNext={state.onNext}
      onPrev={state.onPrev}
      onToday={state.onToday}
      onViewChange={state.commitView}
      today={state.today}
      view={state.view}
    />
  ) : null;

  return (
    <div
      {...stripCalendarProps(raw)}
      className={cn(scRoot, raw.className)}
      data-slot="schedule-calendar"
      data-surface={cfg.surface}
    >
      <div className={scFrame}>
        {classic ? toolbar : null}
        <div className={scInner}>
          {!classic ? toolbar : null}
          <motion.div
            animate={{ opacity: 1, x: 0 }}
            initial={cfg.reduced ? false : { opacity: 0, x: enterX }}
            key={`${state.view}-${state.date}`}
            transition={cfg.reduced ? { duration: 0 } : { duration: 0.16, ease: "easeOut" }}
          >
            <CalendarViewport
              cfg={cfg}
              eventsByDate={eventsByDate}
              onEventClick={raw.onEventClick}
              state={state}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
