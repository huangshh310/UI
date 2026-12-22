"use client";

import { Clock, ExternalLink, Plus, ShieldAlert, Users, Video } from "lucide-react";
import {
  formatScheduleCountdown,
  formatScheduleNumber,
  isSafeScheduleHref,
  resolveScheduleInitials,
} from "./schedule-screen.a-model.js";
import type {
  ScheduleAttendee,
  ScheduleMeeting,
  ScheduleScreenLabels,
} from "./schedule-screen.types.js";
import {
  schedulePrimaryButtonClass,
  scheduleUpcomingCardVariants,
  scheduleUpcomingStripClass,
} from "./schedule-screen.variants.js";

export interface ScheduleUpcomingHeaderProps {
  title?: string;
  subtitle?: string;
  timezoneLabel?: string;
  upcomingMeetings: readonly ScheduleMeeting[];
  selectedMeetingId: string | null;
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
  onJoinMeeting?: (meeting: ScheduleMeeting) => void;
  onCreateMeeting?: () => void;
}

const AttendeeAvatarStrip = ({
  attendees,
  labels,
  formatValue,
}: {
  attendees: readonly ScheduleAttendee[];
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  if (attendees.length === 0) return null;
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex -space-x-1.5">
        {attendees.slice(0, 3).map((person) => (
          <span
            key={person.id}
            title={person.name}
            className="inline-flex size-6 items-center justify-center rounded-full border border-card bg-secondary text-[10px] font-medium text-foreground"
          >
            {resolveScheduleInitials(person.name, person.initials)}
          </span>
        ))}
      </div>
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <Users className="size-3" aria-hidden="true" />
        <span>
          {labels.attendeeCountLabel(formatScheduleNumber(attendees.length, formatValue))}
        </span>
      </span>
    </div>
  );
};

export const ScheduleJoinControl = ({
  meeting,
  labels,
  onJoinMeeting,
}: {
  meeting: ScheduleMeeting;
  labels: ScheduleScreenLabels;
  onJoinMeeting?: (meeting: ScheduleMeeting) => void;
}) => {
  const hasUrl = Boolean(meeting.joinUrl);
  const safeUrl = isSafeScheduleHref(meeting.joinUrl);

  if (hasUrl && !safeUrl && !onJoinMeeting) {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg bg-warning/14 px-2 py-1 text-[11px] font-medium text-warning">
        <ShieldAlert className="size-3.5" aria-hidden="true" />
        <span>{labels.blockedLinkNotice}</span>
      </span>
    );
  }
  if (safeUrl && meeting.joinUrl) {
    return (
      <a
        href={meeting.joinUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onJoinMeeting?.(meeting)}
        className={schedulePrimaryButtonClass}
      >
        <Video className="size-3.5" aria-hidden="true" />
        <span>{labels.joinMeetingAction}</span>
        <ExternalLink className="size-3" aria-hidden="true" />
      </a>
    );
  }
  if (!onJoinMeeting) return null;
  return (
    <button
      type="button"
      onClick={() => onJoinMeeting(meeting)}
      className={schedulePrimaryButtonClass}
    >
      <Video className="size-3.5" aria-hidden="true" />
      <span>{labels.joinMeetingAction}</span>
    </button>
  );
};

const UpcomingMeetingCard = ({
  meeting,
  selected,
  labels,
  formatValue,
  onSelectMeeting,
  onJoinMeeting,
}: {
  meeting: ScheduleMeeting;
  selected: boolean;
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
  onJoinMeeting?: (meeting: ScheduleMeeting) => void;
}) => (
  <article
    data-slot="schedule-upcoming-card"
    className={scheduleUpcomingCardVariants({ selected })}
  >
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelectMeeting(meeting)}
      className="box-border flex w-full cursor-pointer appearance-none flex-col items-start gap-1.5 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-warning/14 px-2 py-0.5 text-[11px] font-medium text-warning">
          <Clock className="size-3" aria-hidden="true" />
          <span>{formatScheduleCountdown(meeting, labels, formatValue)}</span>
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          {meeting.startTime} - {meeting.endTime}
        </span>
      </div>
      <h3 className="m-0 line-clamp-1 text-sm font-semibold text-foreground">{meeting.title}</h3>
      {meeting.location && (
        <span className="line-clamp-1 text-xs text-muted-foreground">{meeting.location}</span>
      )}
    </button>
    <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
      <AttendeeAvatarStrip
        attendees={meeting.attendees ?? []}
        labels={labels}
        formatValue={formatValue}
      />
      <ScheduleJoinControl meeting={meeting} labels={labels} onJoinMeeting={onJoinMeeting} />
    </div>
  </article>
);

const ScheduleTopBar = ({
  title,
  subtitle,
  timezoneLabel,
  createLabel,
  onCreateMeeting,
}: {
  title?: string;
  subtitle?: string;
  timezoneLabel?: string;
  createLabel: string;
  onCreateMeeting?: () => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="min-w-0">
      {title && <h2 className="m-0 text-lg font-semibold text-foreground">{title}</h2>}
      {subtitle && <p className="m-0 mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-2">
      {timezoneLabel && (
        <span className="inline-flex items-center rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground">
          {timezoneLabel}
        </span>
      )}
      <button
        type="button"
        data-slot="schedule-create-button"
        onClick={onCreateMeeting}
        className={schedulePrimaryButtonClass}
      >
        <Plus className="size-3.5" aria-hidden="true" />
        <span>{createLabel}</span>
      </button>
    </div>
  </div>
);

export const ScheduleUpcomingHeader = (p: ScheduleUpcomingHeaderProps) => (
  <header className="flex flex-col gap-3">
    <ScheduleTopBar
      title={p.title}
      subtitle={p.subtitle}
      timezoneLabel={p.timezoneLabel}
      createLabel={p.labels.createMeetingAction}
      onCreateMeeting={p.onCreateMeeting}
    />
    <section className="flex flex-col gap-2">
      <h2 className="m-0 text-xs font-semibold text-muted-foreground">
        {p.labels.upcomingHeading}
      </h2>
      {p.upcomingMeetings.length === 0 ? (
        <p className="m-0 rounded-xl border border-dashed border-border bg-muted px-3 py-2.5 text-xs text-muted-foreground">
          {p.labels.upcomingEmpty}
        </p>
      ) : (
        <div
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className={scheduleUpcomingStripClass}
        >
          {p.upcomingMeetings.map((meeting) => (
            <UpcomingMeetingCard
              key={meeting.id}
              meeting={meeting}
              selected={p.selectedMeetingId === meeting.id}
              labels={p.labels}
              formatValue={p.formatValue}
              onSelectMeeting={p.onSelectMeeting}
              onJoinMeeting={p.onJoinMeeting}
            />
          ))}
        </div>
      )}
    </section>
  </header>
);
