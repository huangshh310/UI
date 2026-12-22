"use client";

import { cn } from "@matt-ui/utils";
import {
  ecEventCoversDay,
  ecGetMonthGridDays,
  ecGetWeekDays,
  ecIsSameDay,
  ecSortEvents,
} from "./event-calendar-date.js";
import { ecFormatTimeRange, type EventCalendarText } from "./event-calendar.model.js";
import type { EventCalendarItem } from "./event-calendar.types.js";
import { eventDotToneMap, eventPillToneMap } from "./event-calendar.variants.js";

export { EventCalendarAgendaView, EventCalendarDayView } from "./event-calendar-list-views.js";

export interface EventCalendarViewProps {
  anchorDate: Date;
  todayDate: Date;
  events: EventCalendarItem[];
  selectedId: string | null;
  compact: boolean;
  onSelectEvent: (event: EventCalendarItem) => void;
  text: EventCalendarText;
}

interface EventPillProps {
  event: EventCalendarItem;
  selected: boolean;
  compact: boolean;
  stacked?: boolean;
  onSelect: (ev: EventCalendarItem) => void;
  text: EventCalendarText;
}

function EventPillButton({
  event,
  selected,
  compact,
  stacked = false,
  onSelect,
  text,
}: EventPillProps) {
  const tone = event.tone ?? "signal";
  const range = ecFormatTimeRange(event, text);
  const timeText = event.allDay ? text.labels.allDay : text.formatDate(event.start, "time");
  const dot = (
    <span
      className={cn("size-1.5 shrink-0 rounded-full", eventDotToneMap[tone])}
      aria-hidden="true"
    />
  );
  return (
    <button
      type="button"
      title={`${event.title} · ${range}`}
      onClick={() => onSelect(event)}
      aria-pressed={selected}
      className={cn(
        "group relative flex w-full overflow-hidden rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        stacked ? "flex-col gap-0.5 px-2 py-1.5" : "items-center gap-1.5 px-1.5",
        !stacked && (compact ? "py-0.5 text-[11px]" : "py-1 text-xs"),
        eventPillToneMap[tone],
        selected && "ring-1 ring-ring shadow-xs",
      )}
    >
      {stacked ? (
        <>
          <span className="flex items-center gap-1 font-mono text-[10px] text-foreground/80 tabular-nums">
            {dot}
            {timeText}
          </span>
          <span className="line-clamp-2 text-xs font-medium leading-snug text-foreground">
            {event.title}
          </span>
        </>
      ) : (
        <>
          {dot}
          <span className="min-w-0 flex-1 truncate font-medium text-foreground">{event.title}</span>
        </>
      )}
    </button>
  );
}

interface MonthDayCellProps {
  day: Date;
  inMonth: boolean;
  isToday: boolean;
  dayEvents: EventCalendarItem[];
  selectedId: string | null;
  compact: boolean;
  onSelectEvent: (event: EventCalendarItem) => void;
  text: EventCalendarText;
}

function MonthDayCell(p: MonthDayCellProps) {
  const visible = p.dayEvents.slice(0, p.compact ? 2 : 3);
  const overflow = p.dayEvents.length - visible.length;
  const badgeTone = p.isToday
    ? "bg-primary font-semibold text-primary-foreground shadow-xs"
    : p.inMonth
      ? "font-medium text-foreground"
      : "text-muted-foreground";
  return (
    <div
      data-outside={!p.inMonth || undefined}
      className={cn(
        "flex min-w-0 flex-col gap-1 p-1.5 transition-colors",
        p.compact ? "min-h-[68px]" : "min-h-[88px]",
        !p.inMonth && "bg-muted/25 text-muted-foreground",
      )}
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "inline-flex size-6 items-center justify-center rounded-full font-mono text-xs tabular-nums",
            badgeTone,
          )}
        >
          {p.day.getDate()}
        </span>
        {overflow > 0 ? (
          <span className="text-[11px] font-medium text-muted-foreground">
            <span aria-hidden="true">+{overflow}</span>
            <span className="sr-only">{p.text.labels.more(overflow)}</span>
          </span>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        {visible.map((ev) => (
          <EventPillButton
            key={ev.id}
            event={ev}
            selected={p.selectedId === ev.id}
            compact={p.compact}
            onSelect={p.onSelectEvent}
            text={p.text}
          />
        ))}
      </div>
    </div>
  );
}

export function EventCalendarMonthView(props: EventCalendarViewProps) {
  const days = ecGetMonthGridDays(props.anchorDate);
  return (
    <div data-slot="event-calendar-month" className="w-full overflow-x-auto">
      <div className="min-w-[540px]">
        <div className="grid grid-cols-7 border-b border-border/70 bg-muted/35">
          {props.text.labels.weekdays.map((name) => (
            <div
              key={name}
              className="px-2 py-2 text-center text-xs font-medium text-muted-foreground"
            >
              {name}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 divide-x divide-y divide-border/60">
          {days.map((day) => (
            <MonthDayCell
              key={day.toISOString()}
              day={day}
              inMonth={day.getMonth() === props.anchorDate.getMonth()}
              isToday={ecIsSameDay(day, props.todayDate)}
              dayEvents={ecSortEvents(props.events.filter((ev) => ecEventCoversDay(ev, day)))}
              selectedId={props.selectedId}
              compact={props.compact}
              onSelectEvent={props.onSelectEvent}
              text={props.text}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface WeekDayColumnProps {
  day: Date;
  weekdayLabel?: string;
  isToday: boolean;
  dayEvents: EventCalendarItem[];
  selectedId: string | null;
  compact: boolean;
  onSelectEvent: (event: EventCalendarItem) => void;
  text: EventCalendarText;
}

function WeekDayColumn(p: WeekDayColumnProps) {
  return (
    <div className="flex min-h-[216px] min-w-0 flex-col">
      <div
        className={cn(
          "flex flex-col items-center gap-0.5 border-b border-border/70 px-2 py-2.5",
          p.isToday ? "bg-secondary/75 dark:bg-white/[0.04]" : "bg-muted/25",
        )}
      >
        <span className="text-[11px] text-muted-foreground">{p.weekdayLabel}</span>
        <span
          className={cn(
            "inline-flex size-7 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums",
            p.isToday ? "bg-primary text-primary-foreground" : "text-foreground",
          )}
        >
          {p.day.getDate()}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-1.5">
        {p.dayEvents.length === 0 ? (
          <span className="py-4 text-center text-[11px] text-muted-foreground">—</span>
        ) : (
          p.dayEvents.map((ev) => (
            <EventPillButton
              key={ev.id}
              event={ev}
              selected={p.selectedId === ev.id}
              compact={p.compact}
              stacked
              onSelect={p.onSelectEvent}
              text={p.text}
            />
          ))
        )}
      </div>
    </div>
  );
}

export function EventCalendarWeekView(props: EventCalendarViewProps) {
  const weekDays = ecGetWeekDays(props.anchorDate);
  return (
    <div data-slot="event-calendar-week" className="w-full overflow-x-auto">
      <div className="grid min-w-[600px] grid-cols-7 divide-x divide-border/60">
        {weekDays.map((day, idx) => (
          <WeekDayColumn
            key={day.toISOString()}
            day={day}
            weekdayLabel={props.text.labels.weekdays[idx]}
            isToday={ecIsSameDay(day, props.todayDate)}
            dayEvents={ecSortEvents(props.events.filter((ev) => ecEventCoversDay(ev, day)))}
            selectedId={props.selectedId}
            compact={props.compact}
            onSelectEvent={props.onSelectEvent}
            text={props.text}
          />
        ))}
      </div>
    </div>
  );
}
