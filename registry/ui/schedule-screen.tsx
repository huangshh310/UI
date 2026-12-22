// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  ExternalLink,
  MapPin,
  Plus,
  ShieldAlert,
  Users,
  Video,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const scheduleRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[680px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const scheduleScrollAreaClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const scheduleUpcomingStripClass =
  "flex gap-3 overflow-x-auto pb-1 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const scheduleUpcomingCardVariants = cva(
  "box-border flex w-72 shrink-0 flex-col justify-between gap-3 rounded-2xl border bg-card p-3.5 transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      selected: {
        true: "border-ring/50 ring-2 ring-ring/25",
        false: "border-border hover:shadow-xs",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const scheduleViewButtonVariants = cva(
  "box-border cursor-pointer appearance-none rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const scheduleMeetingChipVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col items-start gap-0.5 rounded-lg border px-2 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      tone: {
        primary: "border-ring/50/25 bg-info/12 text-foreground hover:bg-info/12",
        success: "border-success/25 bg-success/12 text-foreground hover:bg-success/20",
        warning: "border-warning/30 bg-warning/14 text-foreground hover:bg-warning/20",
        muted: "border-border bg-muted text-foreground hover:bg-accent",
      },
      selected: {
        true: "ring-2 ring-ring",
        false: "",
      },
    },
    defaultVariants: { tone: "primary", selected: false },
  },
);

export const scheduleMeetingToneBarVariants = cva("h-full w-1 shrink-0 rounded-full", {
  variants: {
    tone: {
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      muted: "bg-muted-foreground",
    },
  },
  defaultVariants: { tone: "primary" },
});

export const scheduleAttendeeStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        accepted: "bg-success/12 text-success",
        pending: "bg-warning/14 text-warning",
        tentative: "bg-secondary text-foreground",
        declined: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const schedulePrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const scheduleOutlineButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const scheduleDetailDrawerClass =
  "box-border flex w-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[720px]:w-88 @[720px]:shrink-0";
export type ScheduleViewMode = "day" | "week" | "month" | "year";
export type ScheduleNavDirection = "prev" | "next" | "today";
export type ScheduleAttendeeStatus = "accepted" | "pending" | "tentative" | "declined";
export type ScheduleMeetingTone = "primary" | "success" | "warning" | "muted";

export interface ScheduleAttendee {
  id: string;
  name: string;
  role?: string;
  initials?: string;
  status?: ScheduleAttendeeStatus;
}

export interface ScheduleAgendaItem {
  id: string;
  title: string;
  duration?: string;
  owner?: string;
  completed?: boolean;
}

export interface ScheduleMeeting {
  id: string;
  title: string;
  /** ISO 日期字符串，格式为 YYYY-MM-DD */
  date: string;
  /** 24 小时制开始时间，格式为 HH:mm */
  startTime: string;
  /** 24 小时制结束时间，格式为 HH:mm */
  endTime: string;
  countdownLabel?: string;
  startsInMinutes?: number;
  upcoming?: boolean;
  location?: string;
  joinUrl?: string;
  summary?: string;
  category?: string;
  tone?: ScheduleMeetingTone;
  attendees?: readonly ScheduleAttendee[];
  agenda?: readonly ScheduleAgendaItem[];
}

export interface ScheduleScreenData {
  title?: string;
  subtitle?: string;
  timezoneLabel?: string;
  /** 默认定位的基准日期，格式为 YYYY-MM-DD */
  anchorDate?: string;
  meetings?: readonly ScheduleMeeting[];
}

export interface ScheduleScreenLabels extends DataStateLabels {
  upcomingHeading: string;
  upcomingEmpty: string;
  viewSelectorLabel: string;
  viewLabels: Record<ScheduleViewMode, string>;
  periodNavigationLabel: string;
  prevPeriodLabel: string;
  nextPeriodLabel: string;
  todayAction: string;
  createMeetingAction: string;
  joinMeetingAction: string;
  blockedLinkNotice: string;
  detailPanelLabel: string;
  closeDetailLabel: string;
  summaryHeading: string;
  attendeesHeading: string;
  agendaHeading: string;
  noMeetingsInRange: string;
  attendeeStatusLabels: Record<ScheduleAttendeeStatus, string>;
  startsInLabel: (minutes: string) => string;
  startingNowLabel: string;
  meetingCountLabel: (count: string) => string;
  moreMeetingsLabel: (count: string) => string;
  attendeeCountLabel: (count: string) => string;
  weekdayLabels: readonly [string, string, string, string, string, string, string];
  monthLabels: readonly [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ];
}

export interface ScheduleScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  view?: ScheduleViewMode;
  defaultView?: ScheduleViewMode;
  onViewChange?: (view: ScheduleViewMode) => void;
  anchorDate?: string;
  defaultAnchorDate?: string;
  onAnchorDateChange?: (date: string) => void;
  onNavigatePeriod?: (
    direction: ScheduleNavDirection,
    nextDate: string,
    view: ScheduleViewMode,
  ) => void;
  selectedMeetingId?: string | null;
  defaultSelectedMeetingId?: string | null;
  onSelectMeeting?: (meeting: ScheduleMeeting | null) => void;
  onJoinMeeting?: (meeting: ScheduleMeeting) => void;
  onCreateMeeting?: (contextDate: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<ScheduleScreenLabels>;
}

export type ScheduleScreenProps<TSource = ScheduleScreenData> = ScheduleScreenBaseProps &
  DataSourceProps<ScheduleScreenData, TSource>;
interface ScheduleDateParts {
  year: number;
  month: number;
  day: number;
}

interface ScheduleCalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
}

const SCHEDULE_VIEW_ORDER: readonly ScheduleViewMode[] = ["day", "week", "month", "year"];

const DEFAULT_SCHEDULE_LABELS: ScheduleScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  upcomingHeading: "即将开始",
  upcomingEmpty: "当前暂无即将开始的会议",
  viewSelectorLabel: "日程视图模式",
  viewLabels: { day: "日", week: "周", month: "月", year: "年" },
  periodNavigationLabel: "日程翻页导航",
  prevPeriodLabel: "上一周期",
  nextPeriodLabel: "下一周期",
  todayAction: "回到当前",
  createMeetingAction: "新建会议",
  joinMeetingAction: "一键入会",
  blockedLinkNotice: "入会链接协议受限",
  detailPanelLabel: "会议详情",
  closeDetailLabel: "关闭会议详情",
  summaryHeading: "会议说明",
  attendeesHeading: "参会成员",
  agendaHeading: "会议议程",
  noMeetingsInRange: "该时间范围内暂无会议安排",
  attendeeStatusLabels: {
    accepted: "已接受",
    pending: "待回复",
    tentative: "暂定",
    declined: "已谢绝",
  },
  startsInLabel: (minutes) => `${minutes} 分钟后开始`,
  startingNowLabel: "即将开始",
  meetingCountLabel: (count) => `${count} 场会议`,
  moreMeetingsLabel: (count) => `+${count} 场`,
  attendeeCountLabel: (count) => `${count} 人`,
  weekdayLabels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  monthLabels: [
    "1 月",
    "2 月",
    "3 月",
    "4 月",
    "5 月",
    "6 月",
    "7 月",
    "8 月",
    "9 月",
    "10 月",
    "11 月",
    "12 月",
  ],
};

const padTwo = (value: number): string => String(value).padStart(2, "0");

const formatScheduleNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isSafeScheduleHref = (href?: string): boolean => {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.length === 0 || trimmed.length > 2048) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const isScheduleDataEmpty = (data?: ScheduleScreenData): boolean => {
  if (!data) return true;
  return (data.meetings?.length ?? 0) === 0;
};

const parseScheduleDate = (iso?: string): ScheduleDateParts => {
  if (iso && iso.length <= 16) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        return { year, month, day };
      }
    }
  }
  return { year: 2026, month: 12, day: 22 };
};

const toScheduleIso = (date: Date): string =>
  `${date.getUTCFullYear()}-${padTwo(date.getUTCMonth() + 1)}-${padTwo(date.getUTCDate())}`;

const toUtcDate = (iso: string): Date => {
  const { year, month, day } = parseScheduleDate(iso);
  return new Date(Date.UTC(year, month - 1, day));
};

const addScheduleDays = (iso: string, deltaDays: number): string => {
  const next = toUtcDate(iso);
  next.setUTCDate(next.getUTCDate() + deltaDays);
  return toScheduleIso(next);
};

const shiftScheduleAnchor = (iso: string, view: ScheduleViewMode, direction: -1 | 1): string => {
  if (view === "day") return addScheduleDays(iso, direction);
  if (view === "week") return addScheduleDays(iso, direction * 7);
  const { year, month, day } = parseScheduleDate(iso);
  if (view === "year") {
    const maxDay = new Date(Date.UTC(year + direction, month, 0)).getUTCDate();
    return toScheduleIso(new Date(Date.UTC(year + direction, month - 1, Math.min(day, maxDay))));
  }
  const target = new Date(Date.UTC(year, month - 1 + direction, 1));
  const maxDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return toScheduleIso(
    new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), Math.min(day, maxDay))),
  );
};

const getScheduleWeekDates = (anchorIso: string): readonly string[] => {
  const utc = toUtcDate(anchorIso);
  const offsetToMonday = (utc.getUTCDay() + 6) % 7;
  const mondayIso = addScheduleDays(anchorIso, -offsetToMonday);
  return Array.from({ length: 7 }, (_, index) => addScheduleDays(mondayIso, index));
};

const getScheduleMonthCells = (anchorIso: string): readonly ScheduleCalendarCell[] => {
  const { year, month } = parseScheduleDate(anchorIso);
  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const lead = (firstDay.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const totalCells = lead + daysInMonth > 35 ? 42 : 35;
  const startIso = addScheduleDays(toScheduleIso(firstDay), -lead);
  return Array.from({ length: totalCells }, (_, index) => {
    const iso = addScheduleDays(startIso, index);
    const parts = parseScheduleDate(iso);
    return { iso, day: parts.day, inMonth: parts.month === month };
  });
};

const formatSchedulePeriodLabel = (
  anchorIso: string,
  view: ScheduleViewMode,
  monthLabels: readonly string[],
): string => {
  const { year, month, day } = parseScheduleDate(anchorIso);
  if (view === "year") return `${year} 年`;
  if (view === "month") return `${year} 年 ${monthLabels[month - 1] ?? `${month} 月`}`;
  if (view === "day") return `${year} 年 ${month} 月 ${day} 日`;
  const week = getScheduleWeekDates(anchorIso);
  const first = parseScheduleDate(week[0]);
  const last = parseScheduleDate(week[6]);
  return `${first.month}/${first.day} - ${last.month}/${last.day} · ${year}`;
};

const compareScheduleMeetings = (a: ScheduleMeeting, b: ScheduleMeeting): number =>
  a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);

const groupScheduleMeetingsByDate = (
  meetings: readonly ScheduleMeeting[],
): Map<string, ScheduleMeeting[]> => {
  const map = new Map<string, ScheduleMeeting[]>();
  const sorted = [...meetings];
  sorted.sort(compareScheduleMeetings);
  for (const meeting of sorted) {
    const bucket = map.get(meeting.date) ?? [];
    bucket.push(meeting);
    map.set(meeting.date, bucket);
  }
  return map;
};

const resolveUpcomingMeetings = (
  meetings: readonly ScheduleMeeting[],
): readonly ScheduleMeeting[] => {
  const flagged = meetings.filter(
    (item) => item.upcoming || item.countdownLabel || item.startsInMinutes !== undefined,
  );
  const source = flagged.length > 0 ? flagged : meetings;
  const sorted = [...source];
  sorted.sort(compareScheduleMeetings);
  return sorted.slice(0, 4);
};

const formatScheduleCountdown = (
  meeting: ScheduleMeeting,
  labels: ScheduleScreenLabels,
  formatter?: (value: number) => string,
): string => {
  if (meeting.countdownLabel) return meeting.countdownLabel;
  if (meeting.startsInMinutes === undefined) return `${meeting.startTime} - ${meeting.endTime}`;
  if (meeting.startsInMinutes <= 0) return labels.startingNowLabel;
  return labels.startsInLabel(formatScheduleNumber(meeting.startsInMinutes, formatter));
};

const resolveScheduleInitials = (name: string, initials?: string): string => {
  if (initials) return initials.slice(0, 2);
  const trimmed = name.trim();
  return trimmed.slice(0, 2).toUpperCase();
};

const useScheduleControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripScheduleScreenProps = (
  props: ScheduleScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    view: _vw,
    defaultView: _dvw,
    onViewChange: _ovc,
    anchorDate: _anc,
    defaultAnchorDate: _danc,
    onAnchorDateChange: _oadc,
    onNavigatePeriod: _onp,
    selectedMeetingId: _smi,
    defaultSelectedMeetingId: _dsmi,
    onSelectMeeting: _osm,
    onJoinMeeting: _ojm,
    onCreateMeeting: _ocm,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface ScheduleUpcomingHeaderProps {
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

const ScheduleJoinControl = ({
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

const ScheduleUpcomingHeader = (p: ScheduleUpcomingHeaderProps) => (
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
interface ScheduleCalendarToolbarProps {
  periodHeading: string;
  view: ScheduleViewMode;
  labels: ScheduleScreenLabels;
  onSelectView: (view: ScheduleViewMode) => void;
  onNavigate: (direction: ScheduleNavDirection) => void;
}

const SchedulePeriodNav = ({
  periodHeading,
  labels,
  onNavigate,
}: {
  periodHeading: string;
  labels: ScheduleScreenLabels;
  onNavigate: (direction: ScheduleNavDirection) => void;
}) => {
  const navLabelId = useId();
  return (
    <nav aria-labelledby={navLabelId} className="flex flex-wrap items-center gap-2">
      <span id={navLabelId} className="sr-only">
        {labels.periodNavigationLabel}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={labels.prevPeriodLabel}
          onClick={() => onNavigate("prev")}
          className={scheduleOutlineButtonClass}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate("today")}
          className={scheduleOutlineButtonClass}
        >
          {labels.todayAction}
        </button>
        <button
          type="button"
          aria-label={labels.nextPeriodLabel}
          onClick={() => onNavigate("next")}
          className={scheduleOutlineButtonClass}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      <h2 className="m-0 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
        <Calendar className="size-4 text-info" aria-hidden="true" />
        <span>{periodHeading}</span>
      </h2>
    </nav>
  );
};

const ScheduleCalendarToolbar = (p: ScheduleCalendarToolbarProps) => (
  <div
    data-slot="schedule-toolbar"
    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-3.5 py-2.5"
  >
    <SchedulePeriodNav
      periodHeading={p.periodHeading}
      labels={p.labels}
      onNavigate={p.onNavigate}
    />
    <fieldset className="m-0 flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted p-1">
      <legend className="sr-only">{p.labels.viewSelectorLabel}</legend>
      {SCHEDULE_VIEW_ORDER.map((mode) => (
        <button
          key={mode}
          type="button"
          aria-pressed={p.view === mode}
          onClick={() => p.onSelectView(mode)}
          className={scheduleViewButtonVariants({ active: p.view === mode })}
        >
          {p.labels.viewLabels[mode]}
        </button>
      ))}
    </fieldset>
  </div>
);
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

const ScheduleDayView = ({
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

const ScheduleWeekView = ({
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
interface ScheduleCalendarViewsProps {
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

const ScheduleCalendarViews = (p: ScheduleCalendarViewsProps) => {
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
interface ScheduleDetailDrawerProps {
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
    <section className="flex flex-col gap-2">
      <h3 className="m-0 text-xs font-semibold text-muted-foreground">{labels.attendeesHeading}</h3>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {attendees.map((person) => {
          const status = person.status ?? "pending";
          return (
            <li key={person.id} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-foreground">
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
    <section className="flex flex-col gap-2">
      <h3 className="m-0 text-xs font-semibold text-muted-foreground">{labels.agendaHeading}</h3>
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {agenda.map((item) => (
          <li
            key={item.id}
            className="flex items-start gap-2 rounded-xl border border-border bg-background p-2.5"
          >
            {item.completed ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            ) : (
              <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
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
  title,
  labels,
  onClose,
}: {
  headingId: string;
  title: string;
  labels: ScheduleScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
    <div className="min-w-0">
      <span className="text-[11px] font-medium text-muted-foreground">
        {labels.detailPanelLabel}
      </span>
      <h2 id={headingId} className="m-0 mt-0.5 text-base font-semibold text-foreground">
        {title}
      </h2>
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
    <div className="flex items-center gap-2">
      <Calendar className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      <span className="font-mono text-foreground">{meeting.date}</span>
      <span className="font-mono">
        {meeting.startTime} - {meeting.endTime}
      </span>
    </div>
    <div className="flex items-center gap-2">
      <Clock className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
      <span>{formatScheduleCountdown(meeting, labels, formatValue)}</span>
    </div>
    {meeting.location && (
      <div className="flex items-center gap-2">
        <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{meeting.location}</span>
      </div>
    )}
  </div>
);

const ScheduleDetailDrawer = ({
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
        title={meeting.title}
        labels={labels}
        onClose={onClose}
      />
      <ScheduleDetailMeta meeting={meeting} labels={labels} formatValue={formatValue} />
      <div className="flex flex-wrap items-center gap-2">
        <ScheduleJoinControl meeting={meeting} labels={labels} onJoinMeeting={onJoinMeeting} />
      </div>
      {meeting.summary && (
        <section className="flex flex-col gap-1">
          <h3 className="m-0 text-xs font-semibold text-muted-foreground">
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
const mergeScheduleLabels = (custom?: Partial<ScheduleScreenLabels>): ScheduleScreenLabels => ({
  ...DEFAULT_SCHEDULE_LABELS,
  ...custom,
  viewLabels: { ...DEFAULT_SCHEDULE_LABELS.viewLabels, ...custom?.viewLabels },
  attendeeStatusLabels: {
    ...DEFAULT_SCHEDULE_LABELS.attendeeStatusLabels,
    ...custom?.attendeeStatusLabels,
  },
});

const resolveInitialAnchor = (preferred: string | undefined, data?: ScheduleScreenData): string =>
  preferred ?? data?.anchorDate ?? data?.meetings?.[0]?.date ?? "2026-12-22";

const useScheduleNavigation = <TSource,>(
  props: ScheduleScreenProps<TSource>,
  baseAnchor: string,
) => {
  const [view, setView] = useScheduleControlledState<ScheduleViewMode>(
    props.view,
    props.defaultView ?? "week",
    props.onViewChange,
  );
  const [anchorDate, setAnchorDate] = useScheduleControlledState<string>(
    props.anchorDate,
    baseAnchor,
    props.onAnchorDateChange,
  );
  const onNavigate = (direction: ScheduleNavDirection) => {
    const nextDate =
      direction === "today"
        ? baseAnchor
        : shiftScheduleAnchor(anchorDate, view, direction === "prev" ? -1 : 1);
    setAnchorDate(nextDate);
    props.onNavigatePeriod?.(direction, nextDate, view);
  };
  const onJumpToMonth = (monthIso: string) => {
    setAnchorDate(monthIso);
    setView("month");
  };
  return { view, setView, anchorDate, onNavigate, onJumpToMonth };
};

const useScheduleScreenState = <TSource,>(props: ScheduleScreenProps<TSource>) => {
  const adapted = useAdaptedData<ScheduleScreenData, TSource>(props);
  const model = useMemo<ScheduleScreenData>(() => adapted ?? {}, [adapted]);
  const meetings = useMemo(() => model.meetings ?? [], [model.meetings]);
  const labels = useMemo(() => mergeScheduleLabels(props.labels), [props.labels]);
  const nav = useScheduleNavigation(props, resolveInitialAnchor(props.defaultAnchorDate, adapted));
  const [selectedId, setSelectedId] = useScheduleControlledState<string | null>(
    props.selectedMeetingId,
    props.defaultSelectedMeetingId ?? null,
  );
  const meetingsByDate = useMemo(() => groupScheduleMeetingsByDate(meetings), [meetings]);
  const upcomingMeetings = useMemo(() => resolveUpcomingMeetings(meetings), [meetings]);
  const selectedMeeting = useMemo(
    () => meetings.find((item) => item.id === selectedId) ?? null,
    [meetings, selectedId],
  );
  const onSelectMeeting = (meeting: ScheduleMeeting | null) => {
    setSelectedId(meeting?.id ?? null);
    props.onSelectMeeting?.(meeting);
  };
  return {
    model,
    meetings,
    meetingsByDate,
    upcomingMeetings,
    labels,
    nav,
    selectedMeeting,
    periodHeading: formatSchedulePeriodLabel(nav.anchorDate, nav.view, labels.monthLabels),
    onSelectMeeting,
    resolvedStatus: resolveDataStatus(props.status, isScheduleDataEmpty(adapted)),
  };
};

interface ScheduleBodyProps {
  state: ReturnType<typeof useScheduleScreenState>;
  formatValue?: (value: number) => string;
  onJoinMeeting?: (meeting: ScheduleMeeting) => void;
  onCreateMeeting?: (contextDate: string) => void;
}

const ScheduleCalendarWorkspace = ({
  state: s,
  formatValue,
  onJoinMeeting,
}: Omit<ScheduleBodyProps, "onCreateMeeting">) => (
  <div className="flex min-w-0 flex-1 flex-col gap-4 @[720px]:flex-row @[720px]:items-start">
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <ScheduleCalendarToolbar
        periodHeading={s.periodHeading}
        view={s.nav.view}
        labels={s.labels}
        onSelectView={s.nav.setView}
        onNavigate={s.nav.onNavigate}
      />
      <ScheduleCalendarViews
        view={s.nav.view}
        anchorDate={s.nav.anchorDate}
        meetings={s.meetings}
        meetingsByDate={s.meetingsByDate}
        selectedMeetingId={s.selectedMeeting?.id ?? null}
        labels={s.labels}
        formatValue={formatValue}
        onSelectMeeting={(meeting) => s.onSelectMeeting(meeting)}
        onJumpToMonth={s.nav.onJumpToMonth}
      />
    </div>
    {s.selectedMeeting && (
      <ScheduleDetailDrawer
        meeting={s.selectedMeeting}
        labels={s.labels}
        formatValue={formatValue}
        onJoinMeeting={onJoinMeeting}
        onClose={() => s.onSelectMeeting(null)}
      />
    )}
  </div>
);

const ScheduleScreenBody = ({
  state: s,
  formatValue,
  onJoinMeeting,
  onCreateMeeting,
}: ScheduleBodyProps) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={scheduleScrollAreaClass}
  >
    <ScheduleUpcomingHeader
      title={s.model.title}
      subtitle={s.model.subtitle}
      timezoneLabel={s.model.timezoneLabel}
      upcomingMeetings={s.upcomingMeetings}
      selectedMeetingId={s.selectedMeeting?.id ?? null}
      labels={s.labels}
      formatValue={formatValue}
      onSelectMeeting={(meeting) => s.onSelectMeeting(meeting)}
      onJoinMeeting={onJoinMeeting}
      onCreateMeeting={() => onCreateMeeting?.(s.nav.anchorDate)}
    />
    <ScheduleCalendarWorkspace state={s} formatValue={formatValue} onJoinMeeting={onJoinMeeting} />
  </div>
);

export const ScheduleScreen = <TSource = ScheduleScreenData,>(
  props: ScheduleScreenProps<TSource>,
) => {
  const state = useScheduleScreenState(props);
  const content = (
    <div
      {...stripScheduleScreenProps(props)}
      data-slot="schedule-screen"
      className={cn(scheduleRootVariants({ inShell: Boolean(props.shell) }), props.className)}
      style={props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <ScheduleScreenBody
          state={state}
          formatValue={props.formatValue}
          onJoinMeeting={props.onJoinMeeting}
          onCreateMeeting={props.onCreateMeeting}
        />
      </DataState>
    </div>
  );
  return props.shell ? (
    <AppShell frame={props.shell} data={props.shellData}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
