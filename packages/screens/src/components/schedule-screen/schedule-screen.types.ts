import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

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
