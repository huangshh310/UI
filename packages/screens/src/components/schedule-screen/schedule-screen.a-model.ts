import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  ScheduleMeeting,
  ScheduleScreenBaseProps,
  ScheduleScreenData,
  ScheduleScreenLabels,
  ScheduleViewMode,
} from "./schedule-screen.types.js";

export interface ScheduleDateParts {
  year: number;
  month: number;
  day: number;
}

export interface ScheduleCalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
}

export const SCHEDULE_VIEW_ORDER: readonly ScheduleViewMode[] = ["day", "week", "month", "year"];

export const DEFAULT_SCHEDULE_LABELS: ScheduleScreenLabels = {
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

export const formatScheduleNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isSafeScheduleHref = (href?: string): boolean => {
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

export const isScheduleDataEmpty = (data?: ScheduleScreenData): boolean => {
  if (!data) return true;
  return (data.meetings?.length ?? 0) === 0;
};

export const parseScheduleDate = (iso?: string): ScheduleDateParts => {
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

export const toScheduleIso = (date: Date): string =>
  `${date.getUTCFullYear()}-${padTwo(date.getUTCMonth() + 1)}-${padTwo(date.getUTCDate())}`;

const toUtcDate = (iso: string): Date => {
  const { year, month, day } = parseScheduleDate(iso);
  return new Date(Date.UTC(year, month - 1, day));
};

export const addScheduleDays = (iso: string, deltaDays: number): string => {
  const next = toUtcDate(iso);
  next.setUTCDate(next.getUTCDate() + deltaDays);
  return toScheduleIso(next);
};

export const shiftScheduleAnchor = (
  iso: string,
  view: ScheduleViewMode,
  direction: -1 | 1,
): string => {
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

export const getScheduleWeekDates = (anchorIso: string): readonly string[] => {
  const utc = toUtcDate(anchorIso);
  const offsetToMonday = (utc.getUTCDay() + 6) % 7;
  const mondayIso = addScheduleDays(anchorIso, -offsetToMonday);
  return Array.from({ length: 7 }, (_, index) => addScheduleDays(mondayIso, index));
};

export const getScheduleMonthCells = (anchorIso: string): readonly ScheduleCalendarCell[] => {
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

export const formatSchedulePeriodLabel = (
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

export const compareScheduleMeetings = (a: ScheduleMeeting, b: ScheduleMeeting): number =>
  a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);

export const groupScheduleMeetingsByDate = (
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

export const resolveUpcomingMeetings = (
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

export const formatScheduleCountdown = (
  meeting: ScheduleMeeting,
  labels: ScheduleScreenLabels,
  formatter?: (value: number) => string,
): string => {
  if (meeting.countdownLabel) return meeting.countdownLabel;
  if (meeting.startsInMinutes === undefined) return `${meeting.startTime} - ${meeting.endTime}`;
  if (meeting.startsInMinutes <= 0) return labels.startingNowLabel;
  return labels.startsInLabel(formatScheduleNumber(meeting.startsInMinutes, formatter));
};

export const resolveScheduleInitials = (name: string, initials?: string): string => {
  if (initials) return initials.slice(0, 2);
  const trimmed = name.trim();
  return trimmed.slice(0, 2).toUpperCase();
};

export const useScheduleControlledState = <T>(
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

export const stripScheduleScreenProps = (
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
