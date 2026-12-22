"use client";

import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, Video } from "lucide-react";
import { useState } from "react";
import {
  addMonthsIso,
  getInitials,
  getMonthGridDates,
  getSafeHref,
  parseIsoDate,
  weekdayMon0,
  type ParsedEvent,
} from "./schedule-calendar.date.js";
import { formatCalendarTimeRange } from "./schedule-calendar.labels.js";
import type {
  ScheduleCalendarLabels,
  ScheduleCalendarPerson,
  ScheduleCalendarSurface,
  ScheduleCalendarTone,
} from "./schedule-calendar.types.js";

const MINI_NAV_BTN =
  "m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring";

interface MiniMonthHeaderProps {
  year: number;
  month: number;
  labels: ScheduleCalendarLabels;
  onPrev: () => void;
  onNext: () => void;
}

function MiniMonthHeader({ year, month, labels, onPrev, onNext }: MiniMonthHeaderProps) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <span className="text-xs font-semibold text-card-foreground">
        {labels.monthTitle(year, month)}
      </span>
      <div className="flex items-center gap-0.5">
        <button
          aria-label={labels.miniMonthPrev}
          className={MINI_NAV_BTN}
          onClick={onPrev}
          type="button"
        >
          <ChevronLeft aria-hidden="true" className="size-3.5" />
        </button>
        <button
          aria-label={labels.miniMonthNext}
          className={MINI_NAV_BTN}
          onClick={onNext}
          type="button"
        >
          <ChevronRight aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

interface MiniMonthDayBtnProps {
  iso: string;
  currentMonth: number;
  date: string;
  today: string;
  labels: ScheduleCalendarLabels;
  onPick: (iso: string) => void;
}

function MiniMonthDayBtn({ iso, currentMonth, date, today, labels, onPick }: MiniMonthDayBtnProps) {
  const cell = parseIsoDate(iso);
  const outside = cell.m !== currentMonth;
  const isToday = iso === today;
  const isSelected = iso === date;
  return (
    <button
      aria-current={isToday ? "date" : undefined}
      aria-label={labels.dayAriaLabel(cell.y, cell.m, cell.d)}
      aria-pressed={isSelected}
      className={cn(
        "m-0 mx-auto inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-full border-0 text-[11px] tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
        isToday
          ? "bg-context-user/15 font-semibold text-commit-release"
          : isSelected
            ? "bg-muted font-semibold text-card-foreground ring-1 ring-border"
            : outside
              ? "bg-transparent text-muted-foreground hover:bg-muted/60"
              : "bg-transparent text-card-foreground hover:bg-muted/70",
      )}
      onClick={() => onPick(iso)}
      type="button"
    >
      {cell.d}
    </button>
  );
}

function MiniMonthPicker(p: {
  date: string;
  today: string;
  labels: ScheduleCalendarLabels;
  onSelectDate: (iso: string) => void;
}) {
  const [monthOffset, setMonthOffset] = useState(0);
  const { y, m } = parseIsoDate(addMonthsIso(p.date, monthOffset));
  const cells = getMonthGridDates(y, m);
  const pick = (iso: string) => {
    setMonthOffset(0);
    p.onSelectDate(iso);
  };
  return (
    <div>
      <MiniMonthHeader
        labels={p.labels}
        month={m}
        onNext={() => setMonthOffset((n) => n + 1)}
        onPrev={() => setMonthOffset((n) => n - 1)}
        year={y}
      />
      <div className="grid grid-cols-7 gap-y-0.5 text-center text-[10.5px]">
        {p.labels.weekdaysNarrow.map((wd) => (
          <span className="py-1 font-medium text-muted-foreground" key={wd}>
            {wd}
          </span>
        ))}
        {cells.map((iso) => (
          <MiniMonthDayBtn
            currentMonth={m}
            date={p.date}
            iso={iso}
            key={iso}
            labels={p.labels}
            onPick={pick}
            today={p.today}
          />
        ))}
      </div>
    </div>
  );
}

function AttendeeRow({ person, toneColor }: { person: ScheduleCalendarPerson; toneColor: string }) {
  return (
    <li className="flex items-center gap-2 text-xs text-card-foreground">
      {person.avatar ? (
        <img
          alt=""
          className="size-5 shrink-0 rounded-full object-cover ring-1 ring-card"
          src={person.avatar}
        />
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ring-1 ring-card"
          style={{
            backgroundColor: `color-mix(in oklab, ${toneColor} 22%, var(--ui-card))`,
            color: `color-mix(in oklab, ${toneColor} 58%, var(--ui-card-foreground))`,
          }}
        >
          {getInitials(person.name)}
        </span>
      )}
      <span className="truncate">
        <bdi>{person.name}</bdi>
      </span>
    </li>
  );
}

function DetailAttendeesList(p: {
  people: readonly ScheduleCalendarPerson[];
  toneColor: string;
  labels: ScheduleCalendarLabels;
}) {
  if (p.people.length === 0) return null;
  const visible = p.people.slice(0, 4);
  const extra = p.people.length - visible.length;
  return (
    <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0">
      {visible.map((person) => (
        <AttendeeRow key={person.name} person={person} toneColor={p.toneColor} />
      ))}
      {extra > 0 ? (
        <li className="pl-7 text-[11px] text-muted-foreground">{p.labels.moreAttendees(extra)}</li>
      ) : null}
    </ul>
  );
}

function DetailJoinLink(p: {
  event: ParsedEvent;
  surface: ScheduleCalendarSurface;
  labels: ScheduleCalendarLabels;
}) {
  const safeHref = getSafeHref(p.event.link?.href);
  if (!safeHref) return null;
  return (
    <a
      className={cn(
        "mt-3 inline-flex w-full items-center justify-center gap-1.5 border border-border/80 bg-card px-3 py-1.5 text-xs font-medium text-card-foreground no-underline transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        p.surface === "classic" ? "rounded-full shadow-2xs" : "rounded-lg",
      )}
      href={safeHref}
      rel="noopener noreferrer"
      target="_blank"
    >
      <span aria-hidden="true" className="inline-flex shrink-0 items-center">
        {p.event.link?.icon ?? <Video className="size-3.5" />}
      </span>
      <span className="truncate">{p.event.link?.label ?? p.labels.joinMeeting}</span>
    </a>
  );
}

interface EventDetailCardProps {
  event: ParsedEvent | null;
  surface: ScheduleCalendarSurface;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
}

function EventDetailCard({ event, surface, toneColors, labels, formatTime }: EventDetailCardProps) {
  if (!event) {
    return (
      <div className="rounded-xl border border-dashed border-border/80 bg-muted/30 p-3.5 text-xs text-muted-foreground">
        {labels.noEventsDay}
      </div>
    );
  }
  const toneColor = toneColors[event.toneKey];
  const dt = parseIsoDate(event.dateKey);
  const timeRange = formatCalendarTimeRange(event.startMin, event.endMin, formatTime);
  return (
    <div
      data-slot="schedule-calendar-detail"
      className="relative overflow-hidden rounded-xl p-3.5 pl-4"
      style={{ backgroundColor: `color-mix(in oklab, ${toneColor} 12%, var(--ui-card))` }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-2 left-1.5 w-[2.5px] rounded-full"
        style={{ backgroundColor: toneColor }}
      />
      <p className="m-0 text-xs leading-snug font-semibold text-card-foreground">
        <bdi>{event.title}</bdi>
      </p>
      <p className="m-0 mt-1 text-[11px] tabular-nums text-muted-foreground">
        {labels.detailDateLine(
          labels.weekdaysShort[weekdayMon0(event.dateKey)]!,
          dt.m,
          dt.d,
          timeRange,
        )}
      </p>
      <DetailAttendeesList labels={labels} people={event.people ?? []} toneColor={toneColor} />
      <DetailJoinLink event={event} labels={labels} surface={surface} />
    </div>
  );
}

export interface DayDetailsSidebarProps {
  date: string;
  today: string;
  selectedEvent: ParsedEvent | null;
  surface: ScheduleCalendarSurface;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
  onSelectDate: (iso: string) => void;
}

export function DayDetailsSidebar(p: DayDetailsSidebarProps) {
  return (
    <div
      data-slot="schedule-calendar-sidebar"
      className="flex w-full shrink-0 flex-col gap-4 border-t border-border/70 bg-card p-3.5 @min-[42rem]/sc:w-[16rem] @min-[42rem]/sc:border-t-0 @min-[42rem]/sc:border-l"
    >
      <MiniMonthPicker
        date={p.date}
        labels={p.labels}
        onSelectDate={p.onSelectDate}
        today={p.today}
      />
      <EventDetailCard
        event={p.selectedEvent}
        formatTime={p.formatTime}
        labels={p.labels}
        surface={p.surface}
        toneColors={p.toneColors}
      />
    </div>
  );
}
