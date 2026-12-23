"use client";

import { cn } from "@matt-ui/utils";
import { CalendarDays, Clock, ExternalLink, Plus, ShieldAlert, Video } from "lucide-react";
import {
  formatScheduleCountdown,
  formatScheduleNumber,
  isSafeScheduleHref,
  resolveScheduleInitials,
} from "./schedule-screen.a-model.js";
import type {
  ScheduleAttendee,
  ScheduleMeeting,
  ScheduleMeetingTone,
  ScheduleScreenLabels,
} from "./schedule-screen.types.js";
import {
  scheduleAvatarToneVariants,
  scheduleCountdownBadgeVariants,
  scheduleJoinChipClass,
  schedulePrimaryButtonClass,
  scheduleUpcomingCardVariants,
  scheduleUpcomingStripClass,
} from "./schedule-screen.variants.js";

export const SCHEDULE_AVATAR_TONES: readonly ScheduleMeetingTone[] = [
  "primary",
  "success",
  "warning",
  "muted",
];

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
    <div className="flex min-w-0 items-center gap-1.5">
      <div className="flex -space-x-1.5">
        {attendees.slice(0, 3).map((person, index) => (
          <span
            key={person.id}
            title={person.name}
            className={cn(
              scheduleAvatarToneVariants({
                tone: SCHEDULE_AVATAR_TONES[index % SCHEDULE_AVATAR_TONES.length],
              }),
              "size-5.5 text-[10px]",
            )}
          >
            {resolveScheduleInitials(person.name, person.initials)}
          </span>
        ))}
      </div>
      <span className="truncate text-[11px] text-muted-foreground tabular-nums">
        {labels.attendeeCountLabel(formatScheduleNumber(attendees.length, formatValue))}
      </span>
    </div>
  );
};

export const ScheduleJoinControl = ({
  meeting,
  labels,
  compact = false,
  onJoinMeeting,
}: {
  meeting: ScheduleMeeting;
  labels: ScheduleScreenLabels;
  compact?: boolean;
  onJoinMeeting?: (meeting: ScheduleMeeting) => void;
}) => {
  const hasUrl = Boolean(meeting.joinUrl);
  const safeUrl = isSafeScheduleHref(meeting.joinUrl);
  const buttonClass = compact ? scheduleJoinChipClass : schedulePrimaryButtonClass;

  if (hasUrl && !safeUrl && !onJoinMeeting) {
    return (
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-warning/14 px-1.5 py-0.5 text-[11px] font-medium text-warning">
        <ShieldAlert className="size-3" aria-hidden="true" />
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
        className={buttonClass}
      >
        <Video className="size-3" aria-hidden="true" />
        <span>{labels.joinMeetingAction}</span>
        <ExternalLink className="size-2.5" aria-hidden="true" />
      </a>
    );
  }
  if (!onJoinMeeting) return null;
  return (
    <button type="button" onClick={() => onJoinMeeting(meeting)} className={buttonClass}>
      <Video className="size-3" aria-hidden="true" />
      <span>{labels.joinMeetingAction}</span>
    </button>
  );
};

interface UpcomingMeetingCardProps {
  meeting: ScheduleMeeting;
  selected: boolean;
  labels: ScheduleScreenLabels;
  formatValue?: (value: number) => string;
  onSelectMeeting: (meeting: ScheduleMeeting) => void;
  onJoinMeeting?: (meeting: ScheduleMeeting) => void;
}

const UpcomingMeetingCard = (p: UpcomingMeetingCardProps) => (
  <article
    data-slot="schedule-upcoming-card"
    className={scheduleUpcomingCardVariants({ selected: p.selected })}
  >
    <button
      type="button"
      aria-pressed={p.selected}
      onClick={() => p.onSelectMeeting(p.meeting)}
      className="box-border flex w-full cursor-pointer appearance-none flex-col items-start gap-1.5 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className={scheduleCountdownBadgeVariants({ tone: p.meeting.tone ?? "warning" })}>
          <Clock className="size-3" aria-hidden="true" />
          <span>{formatScheduleCountdown(p.meeting, p.labels, p.formatValue)}</span>
        </span>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {p.meeting.startTime} - {p.meeting.endTime}
        </span>
      </div>
      <h3 className="m-0 line-clamp-1 text-[13px] font-semibold leading-snug text-foreground">
        {p.meeting.title}
      </h3>
      {p.meeting.location && (
        <span className="line-clamp-1 text-[11.5px] text-muted-foreground">
          {p.meeting.location}
        </span>
      )}
    </button>
    <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2">
      <AttendeeAvatarStrip
        attendees={p.meeting.attendees ?? []}
        labels={p.labels}
        formatValue={p.formatValue}
      />
      <ScheduleJoinControl
        meeting={p.meeting}
        labels={p.labels}
        compact
        onJoinMeeting={p.onJoinMeeting}
      />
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
  title: string;
  subtitle?: string;
  timezoneLabel?: string;
  createLabel: string;
  onCreateMeeting?: () => void;
}) => (
  <div
    data-slot="schedule-top-bar"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <CalendarDays className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 shrink-0 text-[13px] font-semibold tracking-[-0.01em] text-foreground">
        {title}
      </h2>
      {subtitle && (
        <p className="m-0 hidden truncate text-xs text-muted-foreground @[680px]:block">
          {subtitle}
        </p>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-2">
      {timezoneLabel && (
        <span className="hidden items-center rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground @[560px]:inline-flex">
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
  <header className="flex shrink-0 flex-col bg-card">
    <ScheduleTopBar
      title={p.title ?? p.labels.defaultTitle ?? "日程安排"}
      subtitle={p.subtitle}
      timezoneLabel={p.timezoneLabel}
      createLabel={p.labels.createMeetingAction}
      onCreateMeeting={p.onCreateMeeting}
    />
    <section className="flex flex-col gap-2 border-b border-border/60 bg-card px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-[11px] font-semibold text-muted-foreground">
          {p.labels.upcomingHeading}
        </h3>
        {p.upcomingMeetings.length > 0 && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
            {p.labels.meetingCountLabel(
              formatScheduleNumber(p.upcomingMeetings.length, p.formatValue),
            )}
          </span>
        )}
      </div>
      {p.upcomingMeetings.length === 0 ? (
        <p className="m-0 rounded-xl border border-dashed border-border/70 bg-secondary/30 px-3 py-2 text-xs text-muted-foreground">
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
