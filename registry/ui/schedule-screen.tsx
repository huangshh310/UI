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
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  ExternalLink,
  MapPin,
  Plus,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Video,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const scheduleRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "h-[720px] min-h-[580px] rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const scheduleScrollAreaClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const scheduleUpcomingStripClass =
  "flex gap-2.5 overflow-x-auto px-0.5 py-0.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const scheduleUpcomingCardVariants = cva(
  "box-border flex w-72 shrink-0 flex-col justify-between gap-2.5 rounded-xl border-0 bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)] transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-signal/[0.03] ring-1 ring-signal",
        false: "hover:bg-secondary/25 hover:shadow-[0_0_0_0.5px_var(--ui-border-strong)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const scheduleViewButtonVariants = cva(
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const scheduleMeetingChipVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col items-start gap-0.5 rounded-md border-0 border-l-[2.5px] px-2 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      tone: {
        primary: "border-l-signal bg-info/10 text-foreground hover:bg-info/16",
        success: "border-l-success bg-success/10 text-foreground hover:bg-success/16",
        warning: "border-l-warning bg-warning/12 text-foreground hover:bg-warning/18",
        muted: "border-l-muted-foreground bg-secondary/75 text-foreground hover:bg-secondary",
      },
      selected: {
        true: "ring-1 ring-signal",
        false: "",
      },
    },
    defaultVariants: { tone: "primary", selected: false },
  },
);

export const scheduleMeetingToneBarVariants = cva("w-[2.5px] shrink-0 self-stretch rounded-full", {
  variants: {
    tone: {
      primary: "bg-signal",
      success: "bg-success",
      warning: "bg-warning",
      muted: "bg-muted-foreground",
    },
  },
  defaultVariants: { tone: "primary" },
});

export const scheduleCountdownBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      tone: {
        primary: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "warning" },
  },
);

export const scheduleAvatarToneVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-1 ring-card",
  {
    variants: {
      tone: {
        primary: "bg-info/14 text-info",
        success: "bg-success/14 text-success",
        warning: "bg-warning/16 text-warning",
        muted: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const scheduleAttendeeStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      status: {
        accepted: "bg-success/12 text-success",
        pending: "bg-warning/14 text-warning",
        tentative: "bg-secondary text-muted-foreground",
        declined: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const schedulePrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const scheduleOutlineButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-xs font-medium text-foreground no-underline shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const scheduleJoinChipClass =
  "box-border inline-flex h-6.5 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-[11px] font-medium text-foreground no-underline shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const scheduleToolbarSelectClass =
  "box-border h-7 cursor-pointer rounded-md border-0 bg-card px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const scheduleDetailDrawerClass =
  "box-border flex w-full flex-col gap-4 overflow-y-auto border-t border-border/60 bg-card p-4 @[760px]:w-84 @[760px]:shrink-0 @[760px]:border-t-0 @[760px]:border-l";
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
  defaultTitle?: string;
  upcomingHeading: string;
  upcomingEmpty: string;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  clearSearchLabel?: string;
  filterAriaLabel?: string;
  filterAllLabel?: string;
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
  defaultTitle: "日程安排",
  upcomingHeading: "即将开始",
  upcomingEmpty: "当前暂无即将开始的会议",
  searchPlaceholder: "搜索会议、地点或参会人...",
  searchAriaLabel: "搜索日程",
  clearSearchLabel: "清空搜索",
  filterAriaLabel: "按分类筛选日程",
  filterAllLabel: "全部分类",
  viewSelectorLabel: "日程视图模式",
  viewLabels: { day: "日", week: "周", month: "月", year: "年" },
  periodNavigationLabel: "日程翻页导航",
  prevPeriodLabel: "上一周期",
  nextPeriodLabel: "下一周期",
  todayAction: "今天",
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
const SCHEDULE_AVATAR_TONES: readonly ScheduleMeetingTone[] = [
  "primary",
  "success",
  "warning",
  "muted",
];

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

const ScheduleJoinControl = ({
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

const ScheduleUpcomingHeader = (p: ScheduleUpcomingHeaderProps) => (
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
interface ScheduleCalendarToolbarProps {
  periodHeading: string;
  view: ScheduleViewMode;
  searchQuery: string;
  categoryFilter: string;
  categories: readonly string[];
  labels: ScheduleScreenLabels;
  onSearchChange: (query: string) => void;
  onCategoryFilterChange: (category: string) => void;
  onSelectView: (view: ScheduleViewMode) => void;
  onNavigate: (direction: ScheduleNavDirection) => void;
}

const ScheduleSearchInput = ({
  query,
  labels,
  onChange,
}: {
  query: string;
  labels: ScheduleScreenLabels;
  onChange: (value: string) => void;
}) => (
  <div className="box-border flex h-7 min-w-36 flex-1 items-center gap-1.5 rounded-md bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring)] @[760px]:w-48 @[760px]:flex-initial">
    <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      value={query}
      onChange={(event) => onChange(event.target.value)}
      placeholder={labels.searchPlaceholder ?? "搜索会议、地点或参会人..."}
      aria-label={labels.searchAriaLabel ?? "搜索日程"}
      className="box-border min-w-0 flex-1 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
    />
    {query.length > 0 && (
      <button
        type="button"
        aria-label={labels.clearSearchLabel ?? "清空搜索"}
        onClick={() => onChange("")}
        className="box-border inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const ScheduleViewSwitcher = ({
  view,
  labels,
  onSelectView,
}: {
  view: ScheduleViewMode;
  labels: ScheduleScreenLabels;
  onSelectView: (view: ScheduleViewMode) => void;
}) => (
  <fieldset className="m-0 flex items-center gap-0.5 rounded-md border-0 bg-secondary/60 p-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <legend className="sr-only">{labels.viewSelectorLabel}</legend>
    {SCHEDULE_VIEW_ORDER.map((mode) => (
      <button
        key={mode}
        type="button"
        aria-pressed={view === mode}
        onClick={() => onSelectView(mode)}
        className={scheduleViewButtonVariants({ active: view === mode })}
      >
        {labels.viewLabels[mode]}
      </button>
    ))}
  </fieldset>
);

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
    <nav aria-labelledby={navLabelId} className="flex items-center gap-1.5">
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
          <ChevronLeft className="size-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={labels.nextPeriodLabel}
          onClick={() => onNavigate("next")}
          className={scheduleOutlineButtonClass}
        >
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <h2 className="m-0 whitespace-nowrap font-mono text-xs font-semibold text-foreground tabular-nums">
        {periodHeading}
      </h2>
    </nav>
  );
};

const ScheduleCenterControls = (p: {
  periodHeading: string;
  view: ScheduleViewMode;
  labels: ScheduleScreenLabels;
  onSelectView: (view: ScheduleViewMode) => void;
  onNavigate: (direction: ScheduleNavDirection) => void;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <button
      type="button"
      onClick={() => p.onNavigate("today")}
      className={scheduleOutlineButtonClass}
    >
      {p.labels.todayAction}
    </button>
    <ScheduleViewSwitcher view={p.view} labels={p.labels} onSelectView={p.onSelectView} />
    <SchedulePeriodNav
      periodHeading={p.periodHeading}
      labels={p.labels}
      onNavigate={p.onNavigate}
    />
  </div>
);

const ScheduleCategoryFilter = ({
  categoryFilter,
  categories,
  labels,
  onChange,
}: {
  categoryFilter: string;
  categories: readonly string[];
  labels: ScheduleScreenLabels;
  onChange: (value: string) => void;
}) => (
  <div className="flex shrink-0 items-center gap-1.5">
    <SlidersHorizontal className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <select
      aria-label={labels.filterAriaLabel ?? "按分类筛选日程"}
      value={categoryFilter}
      onChange={(event) => onChange(event.target.value)}
      className={scheduleToolbarSelectClass}
    >
      <option value="">{labels.filterAllLabel ?? "全部分类"}</option>
      {categories.map((category) => (
        <option key={category} value={category}>
          {category}
        </option>
      ))}
    </select>
  </div>
);

const ScheduleCalendarToolbar = (p: ScheduleCalendarToolbarProps) => (
  <div
    data-slot="schedule-toolbar"
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-2"
  >
    <ScheduleSearchInput query={p.searchQuery} labels={p.labels} onChange={p.onSearchChange} />
    <ScheduleCenterControls
      periodHeading={p.periodHeading}
      view={p.view}
      labels={p.labels}
      onSelectView={p.onSelectView}
      onNavigate={p.onNavigate}
    />
    <ScheduleCategoryFilter
      categoryFilter={p.categoryFilter}
      categories={p.categories}
      labels={p.labels}
      onChange={p.onCategoryFilterChange}
    />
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

const collectScheduleCategories = (meetings: readonly ScheduleMeeting[]): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of meetings) {
    const category = item.category?.trim();
    if (category && !seen.has(category)) {
      seen.add(category);
      result.push(category);
    }
  }
  return result;
};

const filterScheduleMeetings = (
  meetings: readonly ScheduleMeeting[],
  query: string,
  categoryFilter: string,
): readonly ScheduleMeeting[] => {
  const q = query.trim().toLowerCase();
  if (!q && !categoryFilter) return meetings;
  return meetings.filter((item) => {
    if (categoryFilter && item.category !== categoryFilter) return false;
    if (!q) return true;
    const haystack = [
      item.title,
      item.location ?? "",
      item.category ?? "",
      item.summary ?? "",
      ...(item.attendees ?? []).map((person) => person.name),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
};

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
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [selectedId, setSelectedId] = useScheduleControlledState<string | null>(
    props.selectedMeetingId,
    props.defaultSelectedMeetingId ?? null,
  );
  const categories = useMemo(() => collectScheduleCategories(meetings), [meetings]);
  const filteredMeetings = useMemo(
    () => filterScheduleMeetings(meetings, searchQuery, categoryFilter),
    [meetings, searchQuery, categoryFilter],
  );
  const meetingsByDate = useMemo(
    () => groupScheduleMeetingsByDate(filteredMeetings),
    [filteredMeetings],
  );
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
    filteredMeetings,
    meetingsByDate,
    upcomingMeetings,
    categories,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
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
  <div className="flex min-h-0 min-w-0 flex-1 flex-col @[760px]:flex-row">
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <ScheduleCalendarToolbar
        periodHeading={s.periodHeading}
        view={s.nav.view}
        searchQuery={s.searchQuery}
        categoryFilter={s.categoryFilter}
        categories={s.categories}
        labels={s.labels}
        onSearchChange={s.setSearchQuery}
        onCategoryFilterChange={s.setCategoryFilter}
        onSelectView={s.nav.setView}
        onNavigate={s.nav.onNavigate}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={scheduleScrollAreaClass}
      >
        <ScheduleCalendarViews
          view={s.nav.view}
          anchorDate={s.nav.anchorDate}
          meetings={s.filteredMeetings}
          meetingsByDate={s.meetingsByDate}
          selectedMeetingId={s.selectedMeeting?.id ?? null}
          labels={s.labels}
          formatValue={formatValue}
          onSelectMeeting={(meeting) => s.onSelectMeeting(meeting)}
          onJumpToMonth={s.nav.onJumpToMonth}
        />
      </div>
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
  <div className="flex min-h-0 flex-1 flex-col bg-card">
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
        className="flex min-h-0 flex-1 flex-col"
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
    <AppShell frame={props.shell} data={props.shellData} showWorkspace={false} header={false}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
