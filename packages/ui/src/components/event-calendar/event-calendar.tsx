"use client";

import { useId, useState } from "react";
import { cn } from "@matt-ui/utils";
import { ecStartOfDay } from "./event-calendar-date.js";
import { EventCalendarDetailStrip, EventCalendarToolbar } from "./event-calendar-toolbar.js";
import type {
  CalendarEvent,
  EventCalendarProps,
  EventCalendarView,
} from "./event-calendar.types.js";
import { eventCalendarShellVariants } from "./event-calendar.variants.js";
import {
  EventCalendarAgendaView,
  EventCalendarDayView,
  EventCalendarMonthView,
  EventCalendarWeekView,
  type EventCalendarViewProps,
} from "./event-calendar-views.js";

const EC_DEFAULT_DATE = new Date(2026, 4, 12);

function splitEventCalendarProps(props: EventCalendarProps) {
  const {
    events,
    size = "default",
    showDetailPanel = true,
    heading,
    onCreateEvent,
    className,
    "aria-label": ariaLabel,
    view: _v,
    defaultView: _dv,
    onViewChange: _ov,
    date: _d,
    defaultDate: _dd,
    onDateChange: _od,
    today: _t,
    onEventClick: _oe,
    ...rest
  } = props;
  return { events, size, showDetailPanel, heading, onCreateEvent, className, ariaLabel, rest };
}

function useEventCalendarState(props: EventCalendarProps) {
  const initialDate = props.defaultDate ?? props.events[0]?.start ?? EC_DEFAULT_DATE;
  const [internalView, setInternalView] = useState<EventCalendarView>(props.defaultView ?? "month");
  const [internalDate, setInternalDate] = useState<Date>(() => ecStartOfDay(initialDate));
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeView = props.view ?? internalView;
  const activeDate = props.date ?? internalDate;
  const todayDate = props.today ?? initialDate;

  const setView = (next: EventCalendarView) => {
    if (props.view === undefined) setInternalView(next);
    props.onViewChange?.(next);
  };
  const setDate = (next: Date) => {
    const normalized = ecStartOfDay(next);
    if (props.date === undefined) setInternalDate(normalized);
    props.onDateChange?.(normalized);
  };
  const onSelectEvent = (event: CalendarEvent) => {
    setSelectedId((prev) => (prev === event.id ? null : event.id));
    props.onEventClick?.(event);
  };
  return {
    activeView,
    activeDate,
    todayDate,
    selectedId,
    setSelectedId,
    setView,
    setDate,
    onSelectEvent,
  };
}

function EventCalendarActiveBody({
  view,
  viewProps,
}: {
  view: EventCalendarView;
  viewProps: EventCalendarViewProps;
}) {
  if (view === "week") return <EventCalendarWeekView {...viewProps} />;
  if (view === "day") return <EventCalendarDayView {...viewProps} />;
  if (view === "agenda") return <EventCalendarAgendaView {...viewProps} />;
  return <EventCalendarMonthView {...viewProps} />;
}

export function EventCalendar(props: EventCalendarProps) {
  const { events, size, showDetailPanel, heading, onCreateEvent, className, ariaLabel, rest } =
    splitEventCalendarProps(props);
  const landmarkId = useId();
  const state = useEventCalendarState(props);
  const selectedEvent = showDetailPanel
    ? (events.find((ev) => ev.id === state.selectedId) ?? null)
    : null;
  const viewProps: EventCalendarViewProps = {
    anchorDate: state.activeDate,
    todayDate: state.todayDate,
    events,
    selectedId: state.selectedId,
    compact: size === "compact",
    onSelectEvent: state.onSelectEvent,
  };

  return (
    <section
      data-slot="event-calendar"
      data-view={state.activeView}
      aria-label={ariaLabel ?? `事件日程表 ${landmarkId}`}
      className={cn(eventCalendarShellVariants({ size }), className)}
      {...rest}
    >
      <EventCalendarToolbar
        activeDate={state.activeDate}
        activeView={state.activeView}
        todayDate={state.todayDate}
        heading={heading}
        onSetDate={state.setDate}
        onSetView={state.setView}
        onCreateEvent={onCreateEvent}
      />
      <EventCalendarActiveBody view={state.activeView} viewProps={viewProps} />
      {selectedEvent ? (
        <EventCalendarDetailStrip event={selectedEvent} onClose={() => state.setSelectedId(null)} />
      ) : null}
    </section>
  );
}
