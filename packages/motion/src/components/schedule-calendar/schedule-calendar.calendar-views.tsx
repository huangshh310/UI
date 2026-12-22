"use client";

import { cn } from "@matt-ui/utils";
import {
  formatMinuteTime,
  getMonthGridDates,
  parseIsoDate,
  type ParsedEvent,
} from "./schedule-calendar.date.js";
import type { ScheduleCalendarLabels, ScheduleCalendarTone } from "./schedule-calendar.types.js";

export { YearCalendarView } from "./schedule-calendar.year-view.js";

interface MonthEventRowProps {
  ev: ParsedEvent;
  outside: boolean;
  toneColors: Record<ScheduleCalendarTone, string>;
  formatTime?: (minutes: number) => string;
}

function MonthEventRow({ ev, outside, toneColors, formatTime }: MonthEventRowProps) {
  return (
    <span className="flex min-w-0 items-center justify-between gap-1 text-[10.5px]">
      <span className="flex min-w-0 items-center gap-1">
        <span
          aria-hidden="true"
          className="h-2.5 w-[2.5px] shrink-0 rounded-full"
          style={{ backgroundColor: toneColors[ev.toneKey] }}
        />
        <span
          className={cn(
            "truncate",
            outside ? "text-muted-foreground" : "font-medium text-card-foreground",
          )}
        >
          <bdi>{ev.title}</bdi>
        </span>
      </span>
      <span className="shrink-0 tabular-nums text-muted-foreground">
        {(formatTime ?? formatMinuteTime)(ev.startMin)}
      </span>
    </span>
  );
}

interface MonthDayEventsProps {
  events: readonly ParsedEvent[];
  outside: boolean;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
}

function MonthDayEvents({ events, outside, toneColors, labels, formatTime }: MonthDayEventsProps) {
  const visible = events.slice(0, 3);
  const extra = events.length - visible.length;
  return (
    <>
      <span className="hidden flex-col gap-0.5 @min-[36rem]/sc:flex">
        {visible.map((ev) => (
          <MonthEventRow
            ev={ev}
            formatTime={formatTime}
            key={ev.id}
            outside={outside}
            toneColors={toneColors}
          />
        ))}
        {extra > 0 ? (
          <span className="pl-2 text-[10px] font-medium text-muted-foreground">
            {labels.moreEvents(extra)}
          </span>
        ) : null}
      </span>
      {events.length > 0 ? (
        <span aria-hidden="true" className="mt-auto flex flex-wrap gap-0.5 @min-[36rem]/sc:hidden">
          {events.slice(0, 4).map((ev) => (
            <span
              className="size-1.5 rounded-full"
              key={ev.id}
              style={{ backgroundColor: toneColors[ev.toneKey] }}
            />
          ))}
        </span>
      ) : null}
    </>
  );
}

interface MonthDayCellProps {
  iso: string;
  currentMonth: number;
  today: string;
  events: readonly ParsedEvent[];
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
  onOpenDay: (iso: string) => void;
}

function MonthDayCell(p: MonthDayCellProps) {
  const cell = parseIsoDate(p.iso);
  const outside = cell.m !== p.currentMonth;
  const isToday = p.iso === p.today;

  return (
    <button
      aria-current={isToday ? "date" : undefined}
      aria-label={p.labels.dayAriaLabel(cell.y, cell.m, cell.d, p.events.length)}
      className={cn(
        "m-0 flex min-h-[6.5rem] w-full cursor-pointer appearance-none flex-col items-stretch border-r border-b border-border/60 bg-card p-1.5 text-left transition-colors last:border-r-0 hover:bg-muted/35 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        outside && "bg-muted/20",
      )}
      onClick={() => p.onOpenDay(p.iso)}
      type="button"
    >
      <span
        className={cn(
          "mb-1 self-end text-[11px] leading-none tabular-nums",
          isToday
            ? "font-semibold text-commit-release"
            : outside
              ? "text-muted-foreground"
              : "font-medium text-card-foreground",
        )}
      >
        {cell.d === 1 && outside ? p.labels.monthOutsideFirstDay(cell.m) : cell.d}
      </span>
      <MonthDayEvents
        events={p.events}
        formatTime={p.formatTime}
        labels={p.labels}
        outside={outside}
        toneColors={p.toneColors}
      />
    </button>
  );
}

interface MonthCalendarViewProps {
  date: string;
  today: string;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
  onOpenDay: (iso: string) => void;
}

export function MonthCalendarView(p: MonthCalendarViewProps) {
  const { y, m } = parseIsoDate(p.date);
  const cells = getMonthGridDates(y, m);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  return (
    <div data-slot="schedule-calendar-month" className="w-full">
      <div className="grid grid-cols-7 border-b border-border/70 bg-card">
        {p.labels.weekdaysShort.map((wd) => (
          <div
            className="py-2 pr-2 text-right text-[11px] font-medium text-muted-foreground"
            key={wd}
          >
            {wd}
          </div>
        ))}
      </div>
      <div>
        {weeks.map((week) => (
          <div className="grid grid-cols-7" key={week[0]}>
            {week.map((iso) => (
              <MonthDayCell
                currentMonth={m}
                events={p.eventsByDate.get(iso) ?? []}
                formatTime={p.formatTime}
                iso={iso}
                key={iso}
                labels={p.labels}
                onOpenDay={p.onOpenDay}
                today={p.today}
                toneColors={p.toneColors}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
