"use client";

import { MapPin } from "lucide-react";
import { cn } from "@matt-ui/utils";
import {
  ecEventCoversDay,
  ecFormatDayBadge,
  ecFormatTimeRange,
  ecSortEvents,
} from "./event-calendar-date.js";
import type { CalendarEvent } from "./event-calendar.types.js";
import { eventDotToneMap, eventPillToneMap } from "./event-calendar.variants.js";
import type { EventCalendarViewProps } from "./event-calendar-views.js";

function DayEventCard({
  ev,
  selected,
  onSelect,
}: {
  ev: CalendarEvent;
  selected: boolean;
  onSelect: (ev: CalendarEvent) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(ev)}
      aria-pressed={selected}
      className={cn(
        "relative flex flex-col gap-1 overflow-hidden rounded-xl border px-3.5 py-2.5 pl-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        eventPillToneMap[ev.tone ?? "signal"],
        selected && "ring-1 ring-ring shadow-xs",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-2 left-0 w-[3px] rounded-r-full",
          eventDotToneMap[ev.tone ?? "signal"],
        )}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-foreground">{ev.title}</span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {ecFormatTimeRange(ev)}
        </span>
      </div>
      {ev.location || ev.description ? (
        <p className="text-xs text-muted-foreground">
          {[ev.location, ev.description].filter(Boolean).join(" · ")}
        </p>
      ) : null}
    </button>
  );
}

export function EventCalendarDayView({
  anchorDate,
  events,
  selectedId,
  onSelectEvent,
}: EventCalendarViewProps) {
  const dayEvents = ecSortEvents(events.filter((ev) => ecEventCoversDay(ev, anchorDate)));
  return (
    <div data-slot="event-calendar-day" className="flex flex-col gap-2.5 p-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{ecFormatDayBadge(anchorDate)}</span>
        <span className="font-mono tabular-nums">{dayEvents.length} 项日程</span>
      </div>
      {dayEvents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-10 text-center text-xs text-muted-foreground">
          当日暂无排期，可点击「新建日程」安排工作室时段。
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {dayEvents.map((ev) => (
            <DayEventCard
              key={ev.id}
              ev={ev}
              selected={selectedId === ev.id}
              onSelect={onSelectEvent}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AgendaEventRow({
  event,
  selected,
  onSelect,
}: {
  event: CalendarEvent;
  selected: boolean;
  onSelect: (ev: CalendarEvent) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      aria-pressed={selected}
      className={cn(
        "flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        selected && "bg-muted/55",
      )}
    >
      <span className="w-24 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
        {ecFormatDayBadge(event.start)}
      </span>
      <span
        className={cn("size-2 shrink-0 rounded-full", eventDotToneMap[event.tone ?? "signal"])}
      />
      <span className="min-w-0 flex-1 truncate font-medium text-foreground">{event.title}</span>
      {event.location ? (
        <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
          <MapPin className="size-3" aria-hidden="true" />
          {event.location}
        </span>
      ) : null}
      <span className="shrink-0 rounded-full border border-border/70 bg-background px-2 py-0.5 font-mono text-[11px] text-foreground tabular-nums">
        {ecFormatTimeRange(event)}
      </span>
    </button>
  );
}

export function EventCalendarAgendaView({
  anchorDate,
  events,
  selectedId,
  onSelectEvent,
}: EventCalendarViewProps) {
  const monthEvents = ecSortEvents(
    events.filter(
      (ev) =>
        ev.start.getFullYear() === anchorDate.getFullYear() &&
        ev.start.getMonth() === anchorDate.getMonth(),
    ),
  );
  if (monthEvents.length === 0) {
    return (
      <div
        data-slot="event-calendar-agenda"
        className="px-4 py-10 text-center text-xs text-muted-foreground"
      >
        本月暂无日程安排。
      </div>
    );
  }
  return (
    <div data-slot="event-calendar-agenda" className="divide-y divide-border/60">
      {monthEvents.map((ev) => (
        <AgendaEventRow
          key={ev.id}
          event={ev}
          selected={selectedId === ev.id}
          onSelect={onSelectEvent}
        />
      ))}
    </div>
  );
}
