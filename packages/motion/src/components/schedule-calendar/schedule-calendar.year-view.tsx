"use client";

import { cn } from "@matt-ui/utils";
import {
  formatIsoDate,
  getMonthGridDates,
  parseIsoDate,
  type ParsedEvent,
} from "./schedule-calendar.date.js";
import type { ScheduleCalendarLabels } from "./schedule-calendar.types.js";

interface YearDayButtonProps {
  iso: string;
  year: number;
  month: number;
  today: string;
  count: number;
  labels: ScheduleCalendarLabels;
  onOpenDay: (iso: string) => void;
}

function YearDayButton({ iso, year, month, today, count, labels, onOpenDay }: YearDayButtonProps) {
  const cell = parseIsoDate(iso);
  if (cell.m !== month) return <span />;
  const isToday = iso === today;

  return (
    <button
      aria-current={isToday ? "date" : undefined}
      aria-label={labels.dayAriaLabel(year, month, cell.d, count > 0 ? count : undefined)}
      className={cn(
        "m-0 relative mx-auto inline-flex size-6 cursor-pointer appearance-none flex-col items-center justify-center rounded-md border-0 bg-transparent text-[11px] tabular-nums transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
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
  labels: ScheduleCalendarLabels;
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
          "m-0 mb-2 cursor-pointer appearance-none rounded-md border-0 bg-transparent px-1 py-0.5 text-xs font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
          isCur ? "text-commit-release" : "text-card-foreground",
        )}
        onClick={() => p.onOpenMonth(formatIsoDate(p.year, p.month, 1))}
        type="button"
      >
        {p.labels.monthShort(p.month)}
      </button>
      <div className="grid grid-cols-7 gap-y-0.5 text-center text-[10px]">
        {p.labels.weekdaysNarrow.map((wd) => (
          <span className="py-0.5 font-medium text-muted-foreground" key={wd}>
            {wd}
          </span>
        ))}
        {cells.map((iso) => (
          <YearDayButton
            count={p.eventsByDate.get(iso)?.length ?? 0}
            iso={iso}
            key={iso}
            labels={p.labels}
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

interface YearCalendarViewProps {
  date: string;
  today: string;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  labels: ScheduleCalendarLabels;
  onOpenMonth: (iso: string) => void;
  onOpenDay: (iso: string) => void;
}

export function YearCalendarView({
  date,
  today,
  eventsByDate,
  labels,
  onOpenMonth,
  onOpenDay,
}: YearCalendarViewProps) {
  const { y } = parseIsoDate(date);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div
      data-slot="schedule-calendar-year"
      className="grid grid-cols-1 gap-6 p-4 @min-[28rem]/sc:grid-cols-2 @min-[48rem]/sc:grid-cols-4"
    >
      {months.map((m) => (
        <YearMiniMonth
          eventsByDate={eventsByDate}
          key={m}
          labels={labels}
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
