"use client";

/**
 * ScheduleCalendar：日 / 周 / 月 / 年四视图交互日程日历。
 * 数据由使用者提供（data，可经 adapter 从自有接口转换），支持加载 / 空 / 错误状态视图。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { MonthCalendarView, YearCalendarView } from "./schedule-calendar.calendar-views.js";
import type { ParsedEvent } from "./schedule-calendar.date.js";
import { DEFAULT_SCHEDULE_CALENDAR_LABELS, resolveToneColors } from "./schedule-calendar.labels.js";
import { DayDetailsSidebar } from "./schedule-calendar.sidebar.js";
import {
  groupEventsByDate,
  resolveViewportConfig,
  stripCalendarProps,
  useScheduleCalendarState,
  type ViewportConfig,
} from "./schedule-calendar.state.js";
import { DayTimeGrid, WeekTimeGrid } from "./schedule-calendar.timegrid.js";
import { ScheduleCalendarToolbar } from "./schedule-calendar.toolbar.js";
import type {
  ScheduleCalendarBaseProps,
  ScheduleCalendarData,
  ScheduleCalendarEvent,
  ScheduleCalendarProps,
} from "./schedule-calendar.types.js";
import { scFrame, scInner, scRoot } from "./schedule-calendar.variants.js";

const EMPTY_EVENTS: readonly ScheduleCalendarEvent[] = [];

type CalendarState = ReturnType<typeof useScheduleCalendarState>;

function DayViewPane({
  cfg,
  state,
  dayEvents,
  onSelectEvent,
}: {
  cfg: ViewportConfig;
  state: CalendarState;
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
        formatTime={cfg.formatTime}
        labels={cfg.labels}
        onSelectEvent={onSelectEvent}
        reduced={cfg.reduced}
        selectedId={selectedEvent?.id ?? null}
        startHour={cfg.startHour}
        surface={cfg.surface}
        today={state.today}
        toneColors={cfg.toneColors}
      />
      <DayDetailsSidebar
        date={state.date}
        formatTime={cfg.formatTime}
        labels={cfg.labels}
        onSelectDate={state.onSelectDate}
        selectedEvent={selectedEvent}
        surface={cfg.surface}
        today={state.today}
        toneColors={cfg.toneColors}
      />
    </div>
  );
}

interface CalendarViewportProps {
  cfg: ViewportConfig;
  state: CalendarState;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  onEventClick?: ScheduleCalendarBaseProps["onEventClick"];
}

function CalendarViewport({ cfg, state, eventsByDate, onEventClick }: CalendarViewportProps) {
  const handleSelect = (ev: ParsedEvent) => {
    state.setPickedId(ev.id);
    onEventClick?.(ev);
  };
  if (state.view === "day") {
    const dayEvents = eventsByDate.get(state.date) ?? [];
    return (
      <DayViewPane cfg={cfg} dayEvents={dayEvents} onSelectEvent={handleSelect} state={state} />
    );
  }
  if (state.view === "month") {
    return (
      <MonthCalendarView
        date={state.date}
        eventsByDate={eventsByDate}
        formatTime={cfg.formatTime}
        labels={cfg.labels}
        onOpenDay={state.openDay}
        today={state.today}
        toneColors={cfg.toneColors}
      />
    );
  }
  if (state.view === "year") {
    return (
      <YearCalendarView
        date={state.date}
        eventsByDate={eventsByDate}
        labels={cfg.labels}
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

function CalendarBody({
  raw,
  status,
  cfg,
  state,
  eventsByDate,
}: {
  raw: ScheduleCalendarBaseProps;
  status: DataStatus;
  cfg: ViewportConfig;
  state: CalendarState;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
}) {
  const enterX = cfg.reduced || state.slideDir === 0 ? 0 : state.slideDir * 16;
  return (
    <DataState
      emptyState={raw.emptyState}
      error={raw.error}
      errorState={raw.errorState}
      labels={cfg.labels}
      loadingState={raw.loadingState}
      onRetry={raw.onRetry}
      skeletonRows={5}
      status={status}
    >
      <motion.div
        animate={{ opacity: 1, x: 0 }}
        data-slot="schedule-calendar-viewport"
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
    </DataState>
  );
}

function renderCalendarToolbar(
  cfg: ViewportConfig,
  state: CalendarState,
  formatDate?: ScheduleCalendarBaseProps["formatDate"],
) {
  if (!cfg.bar) return null;
  return (
    <ScheduleCalendarToolbar
      date={state.date}
      days={cfg.days}
      formatDate={formatDate}
      labels={cfg.labels}
      onNext={state.onNext}
      onPrev={state.onPrev}
      onToday={state.onToday}
      onViewChange={state.commitView}
      today={state.today}
      view={state.view}
    />
  );
}

export function ScheduleCalendar<TSource = ScheduleCalendarData>(
  raw: ScheduleCalendarProps<TSource>,
) {
  const adapted = useAdaptedData(raw);
  const events = adapted ?? EMPTY_EVENTS;
  const status = resolveDataStatus(raw.status, adapted === undefined || adapted.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_SCHEDULE_CALENDAR_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const toneColors = useMemo(() => resolveToneColors(raw.palette), [raw.palette]);
  const cfg = resolveViewportConfig(raw, Boolean(useReducedMotion()), toneColors, labels);
  const state = useScheduleCalendarState(raw, events);
  const eventsByDate = useMemo(() => groupEventsByDate(events), [events]);
  const classic = cfg.surface === "classic";
  const toolbar = renderCalendarToolbar(cfg, state, raw.formatDate);

  return (
    <div
      {...stripCalendarProps(raw)}
      aria-busy={status === "loading" || undefined}
      className={cn(scRoot, raw.className)}
      data-slot="schedule-calendar"
      data-status={status}
      data-surface={cfg.surface}
    >
      <div className={scFrame}>
        {classic ? toolbar : null}
        <div className={scInner}>
          {!classic ? toolbar : null}
          <CalendarBody
            cfg={cfg}
            eventsByDate={eventsByDate}
            raw={raw}
            state={state}
            status={status}
          />
        </div>
      </div>
    </div>
  );
}
