"use client";

import { CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin, Plus, Tag, X } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import { ecFormatHeaderTitle, ecShiftDate } from "./event-calendar-date.js";
import {
  ecFormatTimeRange,
  ecViewOptions,
  type EventCalendarText,
} from "./event-calendar.model.js";
import type { EventCalendarItem, EventCalendarView } from "./event-calendar.types.js";
import { eventDotToneMap } from "./event-calendar.variants.js";

function EventCalendarNavPills({
  activeDate,
  activeView,
  todayDate,
  onSetDate,
  text,
}: {
  activeDate: Date;
  activeView: EventCalendarView;
  todayDate: Date;
  onSetDate: (next: Date) => void;
  text: EventCalendarText;
}) {
  return (
    <div
      data-slot="event-calendar-nav"
      className="ml-1 inline-flex items-center rounded-full border border-border/75 bg-background p-0.5 shadow-2xs"
    >
      <button
        type="button"
        aria-label={text.labels.previous}
        onClick={() => onSetDate(ecShiftDate(activeDate, activeView, -1))}
        className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ChevronLeft className="size-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onSetDate(todayDate)}
        className="rounded-full px-2 py-0.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {text.labels.today}
      </button>
      <button
        type="button"
        aria-label={text.labels.next}
        onClick={() => onSetDate(ecShiftDate(activeDate, activeView, 1))}
        className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function EventCalendarViewSwitch({
  activeView,
  activeDate,
  onSetView,
  onCreateEvent,
  text,
}: {
  activeView: EventCalendarView;
  activeDate: Date;
  onSetView: (next: EventCalendarView) => void;
  onCreateEvent?: (date: Date) => void;
  text: EventCalendarText;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <fieldset className="m-0 inline-flex items-center rounded-full border border-border/75 bg-background p-0.5 shadow-2xs">
        <legend className="sr-only">{text.labels.viewGroup}</legend>
        {ecViewOptions(text.labels).map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === activeView}
            onClick={() => onSetView(option.id)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              option.id === activeView
                ? "bg-foreground text-background shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </fieldset>
      {onCreateEvent ? (
        <button
          type="button"
          onClick={() => onCreateEvent(activeDate)}
          className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-2xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          {text.labels.createEvent}
        </button>
      ) : null}
    </div>
  );
}

export function EventCalendarToolbar(props: {
  activeDate: Date;
  activeView: EventCalendarView;
  todayDate: Date;
  heading?: ReactNode;
  onSetDate: (next: Date) => void;
  onSetView: (next: EventCalendarView) => void;
  onCreateEvent?: (date: Date) => void;
  text: EventCalendarText;
}) {
  return (
    <header
      data-slot="event-calendar-toolbar"
      className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/75 bg-muted/20 px-4 py-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex size-8 items-center justify-center rounded-xl border border-border/70 bg-background text-foreground shadow-2xs">
          <CalendarDays className="size-4" aria-hidden="true" />
        </span>
        <p className="font-mono text-sm font-semibold tracking-tight text-foreground tabular-nums">
          {props.heading ??
            ecFormatHeaderTitle(props.activeDate, props.activeView, props.text.formatDate)}
        </p>
        <EventCalendarNavPills
          activeDate={props.activeDate}
          activeView={props.activeView}
          todayDate={props.todayDate}
          onSetDate={props.onSetDate}
          text={props.text}
        />
      </div>
      <EventCalendarViewSwitch
        activeView={props.activeView}
        activeDate={props.activeDate}
        onSetView={props.onSetView}
        onCreateEvent={props.onCreateEvent}
        text={props.text}
      />
    </header>
  );
}

function DetailStripMeta({ event, text }: { event: EventCalendarItem; text: EventCalendarText }) {
  return (
    <div className="min-w-0 space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-foreground">{event.title}</span>
        {event.category ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background px-2 py-0.5 text-[11px] text-muted-foreground">
            <Tag className="size-3" aria-hidden="true" />
            {event.category}
          </span>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
          <Clock className="size-3.5" aria-hidden="true" />
          {text.formatDate(event.start, "badge")} · {ecFormatTimeRange(event, text)}
        </span>
        {event.location ? (
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden="true" />
            {event.location}
          </span>
        ) : null}
      </div>
      {event.description ? (
        <p className="text-xs leading-relaxed text-muted-foreground">{event.description}</p>
      ) : null}
    </div>
  );
}

export function EventCalendarDetailStrip({
  event,
  onClose,
  text,
}: {
  event: EventCalendarItem;
  onClose: () => void;
  text: EventCalendarText;
}) {
  return (
    <div
      data-slot="event-calendar-detail"
      className="flex flex-wrap items-start justify-between gap-3 border-t border-border/75 bg-muted/30 px-4 py-3"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span
          className={cn(
            "mt-1.5 size-2.5 shrink-0 rounded-full",
            eventDotToneMap[event.tone ?? "signal"],
          )}
          aria-hidden="true"
        />
        <DetailStripMeta event={event} text={text} />
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={text.labels.closeDetail}
        className="inline-flex size-7 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
