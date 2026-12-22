"use client";

import { Clock, MapPin } from "lucide-react";
import { getScheduleWeekDates, parseScheduleDate } from "./schedule-screen.a-model.js";
import type { ScheduleMeeting, ScheduleScreenLabels } from "./schedule-screen.types.js";
import {
  scheduleMeetingChipVariants,
  scheduleMeetingToneBarVariants,
} from "./schedule-screen.variants.js";

const ScheduleDayRow = ({
  meeting,
  selected,
  onSelectMeeting,
}: {
  meeting: ScheduleMeeting;
  selected: boolean;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    aria-label={`${meeting.title} ${meeting.startTime}-${meeting.endTime}`}
    onClick={() => onSelectMeeting(meeting)}
    className={scheduleMeetingChipVariants({ tone: meeting.tone ?? "primary", selected })}
  >
    <div className="flex w-full items-stretch gap-2.5 py-1">
      <span className={scheduleMeetingToneBarVariants({ tone: meeting.tone ?? "primary" })} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-foreground">{meeting.title}</span>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
            <Clock className="size-3" aria-hidden="true" />
            <span>
              {meeting.startTime} - {meeting.endTime}
            </span>
          </span>
        </div>
        {(meeting.location || meeting.category) && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {meeting.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3" aria-hidden="true" />
                <span>{meeting.location}</span>
              </span>
            )}
            {meeting.category && (
              <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[11px] text-foreground">
                {meeting.category}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  </button>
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
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-center text-xs text-muted-foreground">
        {labels.noMeetingsInRange}
      </div>
    );
  }
  return (
    <div data-slot="schedule-day-view" className="flex flex-col gap-2.5">
      {items.map((meeting) => (
        <ScheduleDayRow
          key={meeting.id}
          meeting={meeting}
          selected={selectedMeetingId === meeting.id}
          onSelectMeeting={onSelectMeeting}
        />
      ))}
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
    <span className="font-mono text-[10px] text-muted-foreground">{meeting.startTime}</span>
    <span className="line-clamp-2 text-xs font-medium text-foreground">{meeting.title}</span>
  </button>
);

const ScheduleWeekColumn = ({
  iso,
  weekdayLabel,
  isAnchor,
  dayMeetings,
  selectedMeetingId,
  onSelectMeeting,
}: {
  iso: string;
  weekdayLabel: string;
  isAnchor: boolean;
  dayMeetings: readonly ScheduleMeeting[];
  selectedMeetingId: string | null;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
}) => {
  const parts = parseScheduleDate(iso);
  return (
    <section className="flex min-h-40 flex-col gap-2 rounded-2xl border border-border bg-card p-2.5">
      <header className="flex items-center justify-between border-b border-border pb-1.5">
        <span className="text-xs font-medium text-muted-foreground">{weekdayLabel}</span>
        <span
          className={
            isAnchor
              ? "inline-flex size-6 items-center justify-center rounded-full bg-primary font-mono text-xs font-semibold text-primary-foreground"
              : "font-mono text-xs font-medium text-foreground"
          }
        >
          {parts.day}
        </span>
      </header>
      <div className="flex flex-1 flex-col gap-1.5">
        {dayMeetings.map((meeting) => (
          <ScheduleWeekMeetingChip
            key={meeting.id}
            meeting={meeting}
            selected={selectedMeetingId === meeting.id}
            onSelect={onSelectMeeting}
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
    <div data-slot="schedule-week-view" className="grid grid-cols-1 gap-2.5 @[680px]:grid-cols-7">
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
