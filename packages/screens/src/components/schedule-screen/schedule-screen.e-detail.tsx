"use client";

import { cn } from "@matt-ui/utils";
import { Calendar, CheckCircle2, Circle, Clock, MapPin, X } from "lucide-react";
import { useId } from "react";
import { formatScheduleCountdown, resolveScheduleInitials } from "./schedule-screen.a-model.js";
import { SCHEDULE_AVATAR_TONES, ScheduleJoinControl } from "./schedule-screen.b-upcoming.js";
import type {
  ScheduleAgendaItem,
  ScheduleAttendee,
  ScheduleMeeting,
  ScheduleScreenLabels,
} from "./schedule-screen.types.js";
import {
  scheduleAttendeeStatusVariants,
  scheduleAvatarToneVariants,
  scheduleCountdownBadgeVariants,
  scheduleDetailDrawerClass,
  scheduleMeetingToneBarVariants,
  scheduleOutlineButtonClass,
} from "./schedule-screen.variants.js";

export interface ScheduleDetailDrawerProps {
  meeting: ScheduleMeeting;
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
  onJoinMeeting?: (meeting: ScheduleMeeting) => void;
  onClose: () => void;
}

const AttendeeListSection = ({
  attendees,
  labels,
}: {
  attendees: readonly ScheduleAttendee[];
  labels: ScheduleScreenLabels;
}) => {
  if (attendees.length === 0) return null;
  return (
    <section className="flex flex-col gap-2.5 border-t border-border/50 pt-3">
      <h3 className="m-0 text-[11px] font-semibold text-muted-foreground">
        {labels.attendeesHeading}
      </h3>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {attendees.map((person, index) => {
          const status = person.status ?? "pending";
          return (
            <li key={person.id} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={cn(
                    scheduleAvatarToneVariants({
                      tone: SCHEDULE_AVATAR_TONES[index % SCHEDULE_AVATAR_TONES.length],
                    }),
                    "size-6.5 text-[10.5px]",
                  )}
                >
                  {resolveScheduleInitials(person.name, person.initials)}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-foreground">{person.name}</div>
                  {person.role && (
                    <div className="truncate text-[11px] text-muted-foreground">{person.role}</div>
                  )}
                </div>
              </div>
              <span className={scheduleAttendeeStatusVariants({ status })}>
                {labels.attendeeStatusLabels[status]}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

const AgendaListSection = ({
  agenda,
  labels,
}: {
  agenda: readonly ScheduleAgendaItem[];
  labels: ScheduleScreenLabels;
}) => {
  if (agenda.length === 0) return null;
  return (
    <section className="flex flex-col gap-2 border-t border-border/50 pt-3">
      <h3 className="m-0 text-[11px] font-semibold text-muted-foreground">
        {labels.agendaHeading}
      </h3>
      <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
        {agenda.map((item) => (
          <li
            key={item.id}
            className="flex items-start gap-2 rounded-lg bg-secondary/35 p-2.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
          >
            {item.completed ? (
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
            ) : (
              <Circle
                className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-foreground">{item.title}</div>
              {(item.duration || item.owner) && (
                <div className="mt-0.5 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                  {item.duration && <span>{item.duration}</span>}
                  {item.owner && <span>{item.owner}</span>}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

const ScheduleDetailHeader = ({
  headingId,
  meeting,
  labels,
  onClose,
}: {
  headingId: string;
  meeting: ScheduleMeeting;
  labels: ScheduleScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2 border-b border-border/50 pb-3">
    <div className="flex min-w-0 items-stretch gap-2.5">
      <span className={scheduleMeetingToneBarVariants({ tone: meeting.tone ?? "primary" })} />
      <div className="min-w-0">
        <span className="text-[11px] font-medium text-muted-foreground">
          {labels.detailPanelLabel}
        </span>
        <h2
          id={headingId}
          className="m-0 mt-0.5 text-[15px] font-semibold leading-snug text-foreground"
        >
          {meeting.title}
        </h2>
      </div>
    </div>
    <button
      type="button"
      aria-label={labels.closeDetailLabel}
      onClick={onClose}
      className={scheduleOutlineButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const ScheduleDetailMeta = ({
  meeting,
  labels,
  formatValue,
}: {
  meeting: ScheduleMeeting;
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-col gap-2 text-xs text-muted-foreground">
    <div className="flex flex-wrap items-center gap-2">
      <Calendar className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      <span className="font-mono text-foreground tabular-nums">{meeting.date}</span>
      <span className="font-mono tabular-nums">
        {meeting.startTime} - {meeting.endTime}
      </span>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <span className={scheduleCountdownBadgeVariants({ tone: meeting.tone ?? "warning" })}>
        <Clock className="size-3" aria-hidden="true" />
        <span>{formatScheduleCountdown(meeting, labels, formatValue)}</span>
      </span>
      {meeting.category && (
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          {meeting.category}
        </span>
      )}
    </div>
    {meeting.location && (
      <div className="flex items-center gap-2">
        <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{meeting.location}</span>
      </div>
    )}
  </div>
);

export const ScheduleDetailDrawer = ({
  meeting,
  labels,
  formatValue,
  onJoinMeeting,
  onClose,
}: ScheduleDetailDrawerProps) => {
  const headingId = useId();
  return (
    <aside
      data-slot="schedule-detail-drawer"
      aria-labelledby={headingId}
      className={scheduleDetailDrawerClass}
    >
      <ScheduleDetailHeader
        headingId={headingId}
        meeting={meeting}
        labels={labels}
        onClose={onClose}
      />
      <ScheduleDetailMeta meeting={meeting} labels={labels} formatValue={formatValue} />
      <div className="flex flex-wrap items-center gap-2">
        <ScheduleJoinControl meeting={meeting} labels={labels} onJoinMeeting={onJoinMeeting} />
      </div>
      {meeting.summary && (
        <section className="flex flex-col gap-1 border-t border-border/50 pt-3">
          <h3 className="m-0 text-[11px] font-semibold text-muted-foreground">
            {labels.summaryHeading}
          </h3>
          <p className="m-0 text-xs leading-relaxed text-foreground">{meeting.summary}</p>
        </section>
      )}
      <AttendeeListSection attendees={meeting.attendees ?? []} labels={labels} />
      <AgendaListSection agenda={meeting.agenda ?? []} labels={labels} />
    </aside>
  );
};
