"use client";

import { cn } from "@matt-ui/utils";
import { ScheduleEventCard } from "./schedule-calendar.card.js";
import {
  addDaysIso,
  formatHourLabel,
  layoutDayEvents,
  parseIsoDate,
  parseTimeMinutes,
  startOfWeekIso,
  weekdayMon0,
  type ParsedEvent,
  type PositionedEvent,
} from "./schedule-calendar.date.js";
import { CornerStepControls } from "./schedule-calendar.toolbar.js";
import type {
  ScheduleCalendarLabels,
  ScheduleCalendarSurface,
  ScheduleCalendarTone,
} from "./schedule-calendar.types.js";

const HOUR_PX = 116;

interface SharedGridConfig {
  startHour: number;
  endHour: number;
  surface: ScheduleCalendarSurface;
  reduced: boolean;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
}

function CurrentTimeLine({ topPx }: { topPx: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
      style={{ top: `${topPx}px` }}
    >
      <span className="-ml-1 size-2 shrink-0 rounded-full bg-context-user" />
      <span className="block h-[1.5px] flex-1 bg-context-user" />
    </div>
  );
}

function TimeAxisGutter(p: {
  hours: readonly number[];
  totalHeight: number;
  formatTime?: (minutes: number) => string;
}) {
  return (
    <div
      aria-hidden="true"
      className="sticky left-0 z-[5] w-14 shrink-0 border-r border-border/65 bg-card"
      style={{ height: `${p.totalHeight}px` }}
    >
      {p.hours.map((h, i) => (
        <span
          className="absolute right-2 -translate-y-1/2 text-[10.5px] leading-none tabular-nums text-muted-foreground"
          key={h}
          style={{ top: `${i * HOUR_PX + (i === 0 ? 12 : 0)}px` }}
        >
          {p.formatTime ? p.formatTime(h * 60) : formatHourLabel(h)}
        </span>
      ))}
    </div>
  );
}

interface DayColumnProps extends SharedGridConfig {
  dateIso: string;
  hours: readonly number[];
  events: readonly ParsedEvent[];
  isToday: boolean;
  nowMin: number;
  wide: boolean;
  interactive: boolean;
  selectedId: string | null;
  onSelectEvent?: (ev: ParsedEvent) => void;
}

function computeCardBox(event: ParsedEvent, startBound: number, endBound: number) {
  const clampedStart = Math.max(event.startMin, startBound);
  const clampedEnd = Math.min(event.endMin, endBound);
  const topPx = ((clampedStart - startBound) / 60) * HOUR_PX + 2;
  const rawH = ((clampedEnd - clampedStart) / 60) * HOUR_PX - 4;
  return { topPx, heightPx: Math.max(event.durationMin <= 30 ? 28 : 44, rawH) };
}

function renderPlacedEvent(
  item: PositionedEvent,
  idx: number,
  p: DayColumnProps,
  startBound: number,
  endBound: number,
) {
  const { event, col, colCount } = item;
  const { topPx, heightPx } = computeCardBox(event, startBound, endBound);
  return (
    <ScheduleEventCard
      col={col}
      colCount={colCount}
      event={event}
      formatTime={p.formatTime}
      heightPx={heightPx}
      index={idx}
      interactive={p.interactive}
      key={event.id}
      labels={p.labels}
      onSelect={p.onSelectEvent ? () => p.onSelectEvent?.(event) : undefined}
      reduced={p.reduced}
      selected={p.selectedId === event.id}
      surface={p.surface}
      toneColors={p.toneColors}
      topPx={topPx}
      wide={p.wide}
    />
  );
}

function TimeGridDayColumn(p: DayColumnProps) {
  const startBound = p.startHour * 60;
  const endBound = p.endHour * 60;
  const totalHeight = (p.endHour - p.startHour) * HOUR_PX;
  const visibleEvents = p.events.filter((ev) => ev.endMin > startBound && ev.startMin < endBound);
  const placed = layoutDayEvents(visibleEvents);
  const showNow = p.isToday && p.nowMin >= startBound && p.nowMin <= endBound;
  const nowTop = ((p.nowMin - startBound) / 60) * HOUR_PX;

  return (
    <div
      className="relative min-w-0 flex-1 border-r border-border/55 last:border-r-0"
      data-date={p.dateIso}
      style={{ height: `${totalHeight}px` }}
    >
      {p.hours.map((h, i) => (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 border-t border-border/50"
          key={h}
          style={{ top: `${i * HOUR_PX}px` }}
        />
      ))}
      {showNow ? <CurrentTimeLine topPx={nowTop} /> : null}
      {placed.map((item, idx) => renderPlacedEvent(item, idx, p, startBound, endBound))}
    </div>
  );
}

export interface WeekTimeGridProps extends SharedGridConfig {
  date: string;
  today: string;
  currentTime: string;
  days: 5 | 7;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  bar: boolean;
  interactive: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectEvent?: (ev: ParsedEvent) => void;
}

function WeekHeaderRow(p: {
  colDates: readonly string[];
  today: string;
  bar: boolean;
  labels: ScheduleCalendarLabels;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="sticky top-0 z-10 flex border-b border-border/70 bg-card/95 backdrop-blur-xs">
      <div className="sticky left-0 z-[6] flex w-14 shrink-0 items-center justify-center border-r border-border/65 bg-card py-2">
        {!p.bar ? (
          <CornerStepControls labels={p.labels} onNext={p.onNext} onPrev={p.onPrev} view="week" />
        ) : null}
      </div>
      {p.colDates.map((iso) => {
        const { d } = parseIsoDate(iso);
        const isToday = iso === p.today;
        return (
          <div
            className={cn(
              "flex flex-1 items-center justify-center gap-1 py-2 text-xs tabular-nums",
              isToday ? "font-semibold text-card-foreground" : "text-muted-foreground",
            )}
            key={iso}
          >
            <span>{String(d).padStart(2, "0")}</span>
            <span>{p.labels.weekdaysShort[weekdayMon0(iso)]}</span>
          </div>
        );
      })}
    </div>
  );
}

function WeekGridBody(a: {
  p: WeekTimeGridProps;
  colDates: readonly string[];
  hours: readonly number[];
}) {
  const { p, colDates, hours } = a;
  const nowMin = parseTimeMinutes(p.currentTime);
  return (
    <div className="flex">
      <TimeAxisGutter
        formatTime={p.formatTime}
        hours={hours}
        totalHeight={hours.length * HOUR_PX}
      />
      <div className="flex min-w-0 flex-1">
        {colDates.map((iso) => (
          <TimeGridDayColumn
            {...p}
            dateIso={iso}
            events={p.eventsByDate.get(iso) ?? []}
            hours={hours}
            isToday={iso === p.today}
            key={iso}
            nowMin={nowMin}
            selectedId={null}
            wide={false}
          />
        ))}
      </div>
    </div>
  );
}

export function WeekTimeGrid(p: WeekTimeGridProps) {
  const weekStart = startOfWeekIso(p.date);
  const colDates = Array.from({ length: p.days }, (_, i) => addDaysIso(weekStart, i));
  const hours = Array.from({ length: p.endHour - p.startHour }, (_, i) => p.startHour + i);
  return (
    <div
      data-slot="schedule-calendar-week"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 周时间轴允许键盘滚动浏览完整时段
      tabIndex={0}
      className="max-h-[32rem] overflow-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className={p.days === 5 ? "min-w-[38rem]" : "min-w-[46rem]"}>
        <WeekHeaderRow
          bar={p.bar}
          colDates={colDates}
          labels={p.labels}
          onNext={p.onNext}
          onPrev={p.onPrev}
          today={p.today}
        />
        <WeekGridBody colDates={colDates} hours={hours} p={p} />
      </div>
    </div>
  );
}

export interface DayTimeGridProps extends SharedGridConfig {
  date: string;
  today: string;
  currentTime: string;
  events: readonly ParsedEvent[];
  selectedId: string | null;
  onSelectEvent: (ev: ParsedEvent) => void;
}

export function DayTimeGrid(p: DayTimeGridProps) {
  const hours = Array.from({ length: p.endHour - p.startHour }, (_, i) => p.startHour + i);
  const nowMin = parseTimeMinutes(p.currentTime);
  return (
    <div
      data-slot="schedule-calendar-day"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 日时间轴允许键盘滚动浏览完整时段
      tabIndex={0}
      className="max-h-[32rem] min-w-0 flex-1 overflow-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex">
        <TimeAxisGutter
          formatTime={p.formatTime}
          hours={hours}
          totalHeight={hours.length * HOUR_PX}
        />
        <TimeGridDayColumn
          {...p}
          dateIso={p.date}
          hours={hours}
          interactive
          isToday={p.date === p.today}
          nowMin={nowMin}
          wide
        />
      </div>
    </div>
  );
}
