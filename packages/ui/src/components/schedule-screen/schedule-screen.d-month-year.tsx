"use client";

import { cn } from "@matt-ui/utils";
import {
  formatScheduleNumber,
  getScheduleMonthCells,
  parseScheduleDate,
  type ScheduleCalendarCell,
} from "./schedule-screen.a-model.js";
import { ScheduleDayView, ScheduleWeekView } from "./schedule-screen.d-day-week.js";
import type {
  ScheduleMeeting,
  ScheduleScreenLabels,
  ScheduleViewMode,
} from "./schedule-screen.types.js";
import { scheduleMeetingChipVariants } from "./schedule-screen.variants.js";

export interface ScheduleCalendarViewsProps {
  view: ScheduleViewMode;
  anchorDate: string;
  meetings: readonly ScheduleMeeting[];
  meetingsByDate: Map<string, ScheduleMeeting[]>;
  selectedMeetingId: string | null;
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
  onJumpToMonth?: (monthIso: string) => void;
}

const ScheduleCompactChip = ({
  meeting,
  selected,
  subtitle,
  onSelect,
}: {
  meeting: ScheduleMeeting;
  selected: boolean;
  subtitle?: string;
  onSelect: (meeting: ScheduleMeeting) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={() => onSelect(meeting)}
    className={scheduleMeetingChipVariants({ tone: meeting.tone ?? "primary", selected })}
  >
    <span className="line-clamp-1 text-[11px] font-medium text-foreground">{meeting.title}</span>
    {subtitle && <span className="font-mono text-[10px] text-muted-foreground">{subtitle}</span>}
  </button>
);

const ScheduleMonthDayCell = ({
  cell,
  isAnchor,
  items,
  selectedMeetingId,
  labels,
  formatValue,
  onSelectMeeting,
}: {
  cell: ScheduleCalendarCell;
  isAnchor: boolean;
  items: readonly ScheduleMeeting[];
  selectedMeetingId: string | null;
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
}) => {
  const overflow = items.length - 2;
  return (
    <div
      className={cn(
        "flex min-h-24 flex-col gap-1 rounded-xl border border-border p-1.5",
        cell.inMonth ? "bg-background" : "bg-muted",
      )}
    >
      <span
        className={
          isAnchor
            ? "inline-flex size-5 items-center justify-center rounded-full bg-primary font-mono text-[11px] font-semibold text-primary-foreground"
            : "font-mono text-[11px] text-muted-foreground"
        }
      >
        {cell.day}
      </span>
      {items.slice(0, 2).map((meeting) => (
        <ScheduleCompactChip
          key={meeting.id}
          meeting={meeting}
          selected={selectedMeetingId === meeting.id}
          onSelect={onSelectMeeting}
        />
      ))}
      {overflow > 0 && (
        <span className="px-1 text-[10px] font-medium text-muted-foreground">
          {labels.moreMeetingsLabel(formatScheduleNumber(overflow, formatValue))}
        </span>
      )}
    </div>
  );
};

const ScheduleMonthView = ({
  anchorDate,
  meetingsByDate,
  selectedMeetingId,
  labels,
  formatValue,
  onSelectMeeting,
}: Omit<ScheduleCalendarViewsProps, "view" | "meetings" | "onJumpToMonth">) => {
  const cells = getScheduleMonthCells(anchorDate);
  return (
    <div
      data-slot="schedule-month-view"
      className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3"
    >
      <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-muted-foreground">
        {labels.weekdayLabels.map((weekday) => (
          <span key={weekday} className="py-1">
            {weekday}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((cell) => (
          <ScheduleMonthDayCell
            key={cell.iso}
            cell={cell}
            isAnchor={cell.iso === anchorDate}
            items={meetingsByDate.get(cell.iso) ?? []}
            selectedMeetingId={selectedMeetingId}
            labels={labels}
            formatValue={formatValue}
            onSelectMeeting={onSelectMeeting}
          />
        ))}
      </div>
    </div>
  );
};

const ScheduleYearMonthCard = ({
  monthLabel,
  monthIso,
  items,
  selectedMeetingId,
  labels,
  formatValue,
  onSelectMeeting,
  onJumpToMonth,
}: {
  monthLabel: string;
  monthIso: string;
  items: readonly ScheduleMeeting[];
  selectedMeetingId: string | null;
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
  onJumpToMonth?: (monthIso: string) => void;
}) => (
  <section className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3">
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => onJumpToMonth?.(monthIso)}
        className="box-border cursor-pointer appearance-none border-0 bg-transparent p-0 text-sm font-semibold text-foreground outline-none hover:text-info focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {monthLabel}
      </button>
      <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[11px] text-foreground">
        {labels.meetingCountLabel(formatScheduleNumber(items.length, formatValue))}
      </span>
    </div>
    {items.length === 0 ? (
      <span className="text-xs text-muted-foreground">{labels.noMeetingsInRange}</span>
    ) : (
      <div className="flex flex-col gap-1.5">
        {items.slice(0, 2).map((meeting) => (
          <ScheduleCompactChip
            key={meeting.id}
            meeting={meeting}
            selected={selectedMeetingId === meeting.id}
            subtitle={`${meeting.date} · ${meeting.startTime}`}
            onSelect={onSelectMeeting}
          />
        ))}
      </div>
    )}
  </section>
);

const ScheduleYearView = ({
  anchorDate,
  meetings,
  selectedMeetingId,
  labels,
  formatValue,
  onSelectMeeting,
  onJumpToMonth,
}: Omit<ScheduleCalendarViewsProps, "view" | "meetingsByDate">) => {
  const { year } = parseScheduleDate(anchorDate);
  return (
    <div
      data-slot="schedule-year-view"
      className="grid grid-cols-1 gap-3 @[540px]:grid-cols-2 @[860px]:grid-cols-3"
    >
      {labels.monthLabels.map((monthLabel, idx) => {
        const prefix = `${year}-${String(idx + 1).padStart(2, "0")}-`;
        return (
          <ScheduleYearMonthCard
            key={prefix}
            monthLabel={monthLabel}
            monthIso={`${prefix}01`}
            items={meetings.filter((item) => item.date.startsWith(prefix))}
            selectedMeetingId={selectedMeetingId}
            labels={labels}
            formatValue={formatValue}
            onSelectMeeting={onSelectMeeting}
            onJumpToMonth={onJumpToMonth}
          />
        );
      })}
    </div>
  );
};

export const ScheduleCalendarViews = (p: ScheduleCalendarViewsProps) => {
  if (p.view === "day") {
    return (
      <ScheduleDayView
        anchorDate={p.anchorDate}
        meetingsByDate={p.meetingsByDate}
        selectedMeetingId={p.selectedMeetingId}
        labels={p.labels}
        onSelectMeeting={p.onSelectMeeting}
      />
    );
  }
  if (p.view === "week") {
    return (
      <ScheduleWeekView
        anchorDate={p.anchorDate}
        meetingsByDate={p.meetingsByDate}
        selectedMeetingId={p.selectedMeetingId}
        labels={p.labels}
        onSelectMeeting={p.onSelectMeeting}
      />
    );
  }
  if (p.view === "year") {
    return (
      <ScheduleYearView
        anchorDate={p.anchorDate}
        meetings={p.meetings}
        selectedMeetingId={p.selectedMeetingId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectMeeting={p.onSelectMeeting}
        onJumpToMonth={p.onJumpToMonth}
      />
    );
  }
  return (
    <ScheduleMonthView
      anchorDate={p.anchorDate}
      meetingsByDate={p.meetingsByDate}
      selectedMeetingId={p.selectedMeetingId}
      labels={p.labels}
      formatValue={p.formatValue}
      onSelectMeeting={p.onSelectMeeting}
    />
  );
};
