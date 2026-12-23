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
    {subtitle && (
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{subtitle}</span>
    )}
  </button>
);

interface ScheduleMonthDayCellProps {
  cell: ScheduleCalendarCell;
  isAnchor: boolean;
  items: readonly ScheduleMeeting[];
  selectedMeetingId: string | null;
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
}

const ScheduleMonthDayCell = (p: ScheduleMonthDayCellProps) => {
  const overflow = p.items.length - 2;
  return (
    <div
      className={cn(
        "flex min-h-26 flex-col gap-1 border-r border-b border-border/50 p-1.5 [&:nth-child(7n)]:border-r-0",
        p.isAnchor ? "bg-signal/[0.03]" : p.cell.inMonth ? "bg-card" : "bg-secondary/25",
      )}
    >
      <span
        className={
          p.isAnchor
            ? "inline-flex size-5.5 items-center justify-center rounded-full bg-signal font-mono text-[11px] font-semibold text-signal-foreground tabular-nums"
            : cn(
                "px-0.5 font-mono text-[11px] tabular-nums",
                p.cell.inMonth ? "font-medium text-foreground" : "text-muted-foreground",
              )
        }
      >
        {p.cell.day}
      </span>
      {p.items.slice(0, 2).map((meeting) => (
        <ScheduleCompactChip
          key={meeting.id}
          meeting={meeting}
          selected={p.selectedMeetingId === meeting.id}
          onSelect={p.onSelectMeeting}
        />
      ))}
      {overflow > 0 && (
        <span className="px-1 text-[10.5px] font-medium text-muted-foreground">
          {p.labels.moreMeetingsLabel(formatScheduleNumber(overflow, p.formatValue))}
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
    <div data-slot="schedule-month-view" className="flex flex-1 flex-col bg-card">
      <div className="grid grid-cols-7 divide-x divide-border/50 border-b border-border/50 bg-card text-center text-[11px] font-medium text-muted-foreground">
        {labels.weekdayLabels.map((weekday) => (
          <span key={weekday} className="py-2">
            {weekday}
          </span>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-7">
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

interface ScheduleYearMonthCardProps {
  monthLabel: string;
  monthIso: string;
  isCurrentMonth: boolean;
  items: readonly ScheduleMeeting[];
  selectedMeetingId: string | null;
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
  onJumpToMonth?: (monthIso: string) => void;
}

const ScheduleYearMonthCard = (p: ScheduleYearMonthCardProps) => (
  <section
    className={cn(
      "flex flex-col gap-2 bg-card p-3.5",
      p.isCurrentMonth ? "bg-signal/[0.03]" : "bg-card",
    )}
  >
    <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-2">
      <button
        type="button"
        onClick={() => p.onJumpToMonth?.(p.monthIso)}
        className={cn(
          "box-border cursor-pointer appearance-none border-0 bg-transparent p-0 text-[13px] font-semibold outline-none hover:text-info focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
          p.isCurrentMonth ? "text-info" : "text-foreground",
        )}
      >
        {p.monthLabel}
      </button>
      <span
        className={cn(
          "rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-medium tabular-nums",
          p.isCurrentMonth ? "bg-info/12 text-info" : "bg-secondary text-muted-foreground",
        )}
      >
        {p.labels.meetingCountLabel(formatScheduleNumber(p.items.length, p.formatValue))}
      </span>
    </div>
    {p.items.length === 0 ? (
      <span className="text-xs text-muted-foreground">{p.labels.noMeetingsInRange}</span>
    ) : (
      <div className="flex flex-col gap-1.5">
        {p.items.slice(0, 2).map((meeting) => (
          <ScheduleCompactChip
            key={meeting.id}
            meeting={meeting}
            selected={p.selectedMeetingId === meeting.id}
            subtitle={`${meeting.date} · ${meeting.startTime}`}
            onSelect={p.onSelectMeeting}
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
  const { year, month } = parseScheduleDate(anchorDate);
  return (
    <div
      data-slot="schedule-year-view"
      className="grid flex-1 grid-cols-1 gap-px border-b border-border/50 bg-border/50 @[540px]:grid-cols-2 @[860px]:grid-cols-3"
    >
      {labels.monthLabels.map((monthLabel, idx) => {
        const prefix = `${year}-${String(idx + 1).padStart(2, "0")}-`;
        return (
          <ScheduleYearMonthCard
            key={prefix}
            monthLabel={monthLabel}
            monthIso={`${prefix}01`}
            isCurrentMonth={idx + 1 === month}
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
