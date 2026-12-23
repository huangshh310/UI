"use client";

import { cn } from "@matt-ui/utils";
import { Clock, MapPin } from "lucide-react";
import { getScheduleWeekDates, parseScheduleDate } from "./schedule-screen.a-model.js";
import type { ScheduleMeeting, ScheduleScreenLabels } from "./schedule-screen.types.js";
import { scheduleMeetingChipVariants } from "./schedule-screen.variants.js";

const ScheduleDayRow = ({
  meeting,
  selected,
  onSelectMeeting,
}: {
  meeting: ScheduleMeeting;
  selected: boolean;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
}) => (
  <div className="grid grid-cols-[60px_1fr] items-stretch border-b border-border/50 bg-card">
    <div className="flex items-start justify-end border-r border-border/50 px-2.5 py-3 font-mono text-[11px] text-muted-foreground tabular-nums">
      {meeting.startTime}
    </div>
    <div className="min-w-0 p-2">
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${meeting.title} ${meeting.startTime}-${meeting.endTime}`}
        onClick={() => onSelectMeeting(meeting)}
        className={scheduleMeetingChipVariants({ tone: meeting.tone ?? "primary", selected })}
      >
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-foreground">{meeting.title}</span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
            <Clock className="size-3" aria-hidden="true" />
            <span>
              {meeting.startTime} - {meeting.endTime}
            </span>
          </span>
        </div>
        {(meeting.location || meeting.category) && (
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-muted-foreground">
            {meeting.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3" aria-hidden="true" />
                <span>{meeting.location}</span>
              </span>
            )}
            {meeting.category && (
              <span className="rounded-[5px] bg-card/80 px-1.5 py-0.5 text-[10.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
                {meeting.category}
              </span>
            )}
          </div>
        )}
      </button>
    </div>
  </div>
);

export const ScheduleDayView = ({
  anchorDate,
  meetingsByDate,
  selectedMeetingId,
  labels,
  onSelectMeeting,
}: {
  anchorDate: string;
  meetingsByDate: Map<string, ScheduleMeeting[]>;
  selectedMeetingId: string | null;
  labels: ScheduleScreenLabels;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
}) => {
  const items = meetingsByDate.get(anchorDate) ?? [];
  const parts = parseScheduleDate(anchorDate);
  return (
    <div data-slot="schedule-day-view" className="flex flex-1 flex-col bg-card">
      <div className="flex items-center justify-between border-b border-border/50 bg-signal/[0.04] px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-signal font-mono text-[11px] font-semibold text-signal-foreground tabular-nums">
            {parts.day}
          </span>
          <span className="font-mono text-xs font-medium text-foreground tabular-nums">
            {anchorDate}
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {labels.meetingCountLabel(String(items.length))}
        </span>
      </div>
      {items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8 text-center text-xs text-muted-foreground">
          {labels.noMeetingsInRange}
        </div>
      ) : (
        <div className="flex flex-col">
          {items.map((meeting) => (
            <ScheduleDayRow
              key={meeting.id}
              meeting={meeting}
              selected={selectedMeetingId === meeting.id}
              onSelectMeeting={onSelectMeeting}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const ScheduleWeekMeetingChip = ({
  meeting,
  selected,
  onSelect,
}: {
  meeting: ScheduleMeeting;
  selected: boolean;
  onSelect: (meeting: ScheduleMeeting) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={() => onSelect(meeting)}
    className={scheduleMeetingChipVariants({ tone: meeting.tone ?? "primary", selected })}
  >
    <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
      {meeting.startTime} - {meeting.endTime}
    </span>
    <span className="line-clamp-2 text-[11.5px] font-medium leading-snug text-foreground">
      {meeting.title}
    </span>
  </button>
);

interface ScheduleWeekColumnProps {
  iso: string;
  weekdayLabel: string;
  isAnchor: boolean;
  dayMeetings: readonly ScheduleMeeting[];
  selectedMeetingId: string | null;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
}

const ScheduleWeekColumn = (p: ScheduleWeekColumnProps) => {
  const parts = parseScheduleDate(p.iso);
  return (
    <section className="flex min-h-64 flex-col bg-card">
      <header
        className={cn(
          "flex items-center justify-between border-b border-border/50 px-2.5 py-2",
          p.isAnchor ? "bg-signal/[0.05]" : "bg-card",
        )}
      >
        <span
          className={cn(
            "text-[11px] font-medium",
            p.isAnchor ? "font-semibold text-info" : "text-muted-foreground",
          )}
        >
          {p.weekdayLabel}
        </span>
        <span
          className={
            p.isAnchor
              ? "inline-flex size-6 items-center justify-center rounded-full bg-signal font-mono text-[11px] font-semibold text-signal-foreground tabular-nums"
              : "font-mono text-xs font-medium text-foreground tabular-nums"
          }
        >
          {parts.day}
        </span>
      </header>
      <div className="flex flex-1 flex-col gap-1.5 p-2">
        {p.dayMeetings.map((meeting) => (
          <ScheduleWeekMeetingChip
            key={meeting.id}
            meeting={meeting}
            selected={p.selectedMeetingId === meeting.id}
            onSelect={p.onSelectMeeting}
          />
        ))}
      </div>
    </section>
  );
};

export const ScheduleWeekView = ({
  anchorDate,
  meetingsByDate,
  selectedMeetingId,
  labels,
  onSelectMeeting,
}: {
  anchorDate: string;
  meetingsByDate: Map<string, ScheduleMeeting[]>;
  selectedMeetingId: string | null;
  labels: ScheduleScreenLabels;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
}) => {
  const weekDates = getScheduleWeekDates(anchorDate);
  return (
    <div
      data-slot="schedule-week-view"
      className="grid flex-1 grid-cols-1 divide-y divide-border/50 bg-card @[680px]:grid-cols-7 @[680px]:divide-x @[680px]:divide-y-0"
    >
      {weekDates.map((iso, index) => (
        <ScheduleWeekColumn
          key={iso}
          iso={iso}
          weekdayLabel={labels.weekdayLabels[index] ?? ""}
          isAnchor={iso === anchorDate}
          dayMeetings={meetingsByDate.get(iso) ?? []}
          selectedMeetingId={selectedMeetingId}
          onSelectMeeting={onSelectMeeting}
        />
      ))}
    </div>
  );
};
