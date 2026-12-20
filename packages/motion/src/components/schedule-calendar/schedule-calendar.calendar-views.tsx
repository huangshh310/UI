"use client";

import { cn } from "@matt-ui/utils";
import {
  formatIsoDate,
  formatMinuteTime,
  getMonthGridDates,
  parseIsoDate,
  TONE_VARS,
  WEEKDAYS_NARROW,
  WEEKDAYS_SHORT,
  type ParsedEvent,
} from "./schedule-calendar.date.js";

function MonthEventRow({ ev, outside }: { ev: ParsedEvent; outside: boolean }) {
  return (
    <span className="flex min-w-0 items-center justify-between gap-1 text-[10.5px]">
      <span className="flex min-w-0 items-center gap-1">
        <span
          aria-hidden="true"
          className="h-2.5 w-[2.5px] shrink-0 rounded-full"
          style={{ backgroundColor: TONE_VARS[ev.toneKey] }}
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
        {formatMinuteTime(ev.startMin)}
      </span>
    </span>
  );
}

function MonthDayEvents({ events, outside }: { events: readonly ParsedEvent[]; outside: boolean }) {
  const visible = events.slice(0, 3);
  const extra = events.length - visible.length;
  return (
    <>
      <span className="hidden flex-col gap-0.5 @min-[36rem]/sc:flex">
        {visible.map((ev) => (
          <MonthEventRow ev={ev} key={ev.id} outside={outside} />
        ))}
        {extra > 0 ? (
          <span className="pl-2 text-[10px] font-medium text-muted-foreground">+{extra} 项</span>
        ) : null}
      </span>
      {events.length > 0 ? (
        <span aria-hidden="true" className="mt-auto flex flex-wrap gap-0.5 @min-[36rem]/sc:hidden">
          {events.slice(0, 4).map((ev) => (
            <span
              className="size-1.5 rounded-full"
              key={ev.id}
              style={{ backgroundColor: TONE_VARS[ev.toneKey] }}
            />
          ))}
        </span>
      ) : null}
    </>
  );
}

function MonthDayCell({
  iso,
  currentMonth,
  today,
  events,
  onOpenDay,
}: {
  iso: string;
  currentMonth: number;
  today: string;
  events: readonly ParsedEvent[];
  onOpenDay: (iso: string) => void;
}) {
  const cell = parseIsoDate(iso);
  const outside = cell.m !== currentMonth;
  const isToday = iso === today;
  const countText = events.length > 0 ? `，${events.length} 项日程` : "，无日程";

  return (
    <button
      aria-current={isToday ? "date" : undefined}
      aria-label={`${cell.y}年${cell.m}月${cell.d}日${countText}`}
      className={cn(
        "m-0 flex min-h-[6.5rem] w-full cursor-pointer appearance-none flex-col items-stretch border-r border-b border-border/60 bg-card p-1.5 text-left transition-colors last:border-r-0 hover:bg-muted/35 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        outside && "bg-muted/20",
      )}
      onClick={() => onOpenDay(iso)}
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
        {cell.d === 1 && outside ? `${cell.m}月1日` : cell.d}
      </span>
      <MonthDayEvents events={events} outside={outside} />
    </button>
  );
}

export function MonthCalendarView({
  date,
  today,
  eventsByDate,
  onOpenDay,
}: {
  date: string;
  today: string;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  onOpenDay: (iso: string) => void;
}) {
  const { y, m } = parseIsoDate(date);
  const cells = getMonthGridDates(y, m);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  return (
    <div className="w-full">
      <div className="grid grid-cols-7 border-b border-border/70 bg-card">
        {WEEKDAYS_SHORT.map((wd) => (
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
                events={eventsByDate.get(iso) ?? []}
                iso={iso}
                key={iso}
                onOpenDay={onOpenDay}
                today={today}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function YearDayButton({
  iso,
  year,
  month,
  today,
  count,
  onOpenDay,
}: {
  iso: string;
  year: number;
  month: number;
  today: string;
  count: number;
  onOpenDay: (iso: string) => void;
}) {
  const cell = parseIsoDate(iso);
  if (cell.m !== month) return <span />;
  const isToday = iso === today;
  const suffix = count > 0 ? `，${count} 项日程` : "";

  return (
    <button
      aria-current={isToday ? "date" : undefined}
      aria-label={`${year}年${month}月${cell.d}日${suffix}`}
      className={cn(
        "m-0 relative mx-auto inline-flex size-6 cursor-pointer appearance-none flex-col items-center justify-center rounded-md border-0 bg-transparent text-[11px] tabular-nums transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring",
        isToday ? "font-semibold text-commit-release" : "text-card-foreground",
      )}
      onClick={() => onOpenDay(iso)}
      type="button"
    >
      <span>{cell.d}</span>
      {count > 0 ? (
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 size-1 rounded-full",
            isToday ? "bg-context-user" : "bg-muted-foreground",
          )}
        />
      ) : null}
    </button>
  );
}

interface YearMiniMonthProps {
  year: number;
  month: number;
  today: string;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  onOpenMonth: (iso: string) => void;
  onOpenDay: (iso: string) => void;
}

function YearMiniMonth(p: YearMiniMonthProps) {
  const todayParts = parseIsoDate(p.today);
  const isCur = todayParts.y === p.year && todayParts.m === p.month;
  const cells = getMonthGridDates(p.year, p.month);
  return (
    <div>
      <button
        className={cn(
          "m-0 mb-2 cursor-pointer appearance-none rounded-md border-0 bg-transparent px-1 py-0.5 text-xs font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring",
          isCur ? "text-commit-release" : "text-card-foreground",
        )}
        onClick={() => p.onOpenMonth(formatIsoDate(p.year, p.month, 1))}
        type="button"
      >
        {p.month} 月
      </button>
      <div className="grid grid-cols-7 gap-y-0.5 text-center text-[10px]">
        {WEEKDAYS_NARROW.map((wd) => (
          <span className="py-0.5 font-medium text-muted-foreground" key={wd}>
            {wd}
          </span>
        ))}
        {cells.map((iso) => (
          <YearDayButton
            count={p.eventsByDate.get(iso)?.length ?? 0}
            iso={iso}
            key={iso}
            month={p.month}
            onOpenDay={p.onOpenDay}
            today={p.today}
            year={p.year}
          />
        ))}
      </div>
    </div>
  );
}

export function YearCalendarView({
  date,
  today,
  eventsByDate,
  onOpenMonth,
  onOpenDay,
}: {
  date: string;
  today: string;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  onOpenMonth: (iso: string) => void;
  onOpenDay: (iso: string) => void;
}) {
  const { y } = parseIsoDate(date);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="grid grid-cols-1 gap-6 p-4 @min-[28rem]/sc:grid-cols-2 @min-[48rem]/sc:grid-cols-4">
      {months.map((m) => (
        <YearMiniMonth
          eventsByDate={eventsByDate}
          key={m}
          month={m}
          onOpenDay={onOpenDay}
          onOpenMonth={onOpenMonth}
          today={today}
          year={y}
        />
      ))}
    </div>
  );
}
