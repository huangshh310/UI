import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ScheduleCalendarView = "day" | "week" | "month" | "year";
export type ScheduleCalendarSurface = "clean" | "classic";
export type ScheduleCalendarTone = "blue" | "orange" | "teal" | "red" | "violet" | "gray";

export interface ScheduleCalendarPerson {
  name: string;
  avatar?: string;
}

export interface ScheduleCalendarLink {
  label?: string;
  href: string;
  icon?: ReactNode;
}

export interface ScheduleCalendarEvent {
  id: string;
  title: string;
  /** YYYY-MM-DDTHH:mm */
  start: string;
  /** YYYY-MM-DDTHH:mm */
  end: string;
  tone?: ScheduleCalendarTone;
  people?: readonly ScheduleCalendarPerson[];
  link?: ScheduleCalendarLink;
}

/** 组件数据模型：日程事件列表 */
export type ScheduleCalendarData = readonly ScheduleCalendarEvent[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ScheduleCalendarLabels extends DataStateLabels {
  views: Record<ScheduleCalendarView, string>;
  viewSwitcher: string;
  dateNavigation: string;
  today: string;
  prevStep: Record<ScheduleCalendarView, string>;
  nextStep: Record<ScheduleCalendarView, string>;
  weekdaysShort: readonly [string, string, string, string, string, string, string];
  weekdaysNarrow: readonly [string, string, string, string, string, string, string];
  miniMonthPrev: string;
  miniMonthNext: string;
  joinMeeting: string;
  joinShort: string;
  noEventsDay: string;
  moreEvents: (count: number) => string;
  moreAttendees: (count: number) => string;
  monthTitle: (year: number, month: number) => string;
  yearTitle: (year: number) => string;
  monthShort: (month: number) => string;
  dayHeader: (year: number, month: number, day: number, weekday: string) => string;
  weekRangeSameMonth: (year: number, month: number, startDay: number, endDay: number) => string;
  weekRangeSameYear: (
    year: number,
    startMonth: number,
    startDay: number,
    endMonth: number,
    endDay: number,
  ) => string;
  weekRangeCrossYear: (
    startYear: number,
    startMonth: number,
    startDay: number,
    endYear: number,
    endMonth: number,
    endDay: number,
  ) => string;
  dayAriaLabel: (year: number, month: number, day: number, count?: number) => string;
  monthOutsideFirstDay: (month: number) => string;
  detailDateLine: (weekday: string, month: number, day: number, timeRange: string) => string;
}

export interface ScheduleCalendarBaseProps
  extends Omit<ComponentProps<"div">, "onChange" | "children">, DataStatusProps {
  /** 受控当前锚点日期（YYYY-MM-DD） */
  date?: string;
  /** 非受控初始日期（YYYY-MM-DD） */
  defaultDate?: string;
  onDateChange?: (date: string) => void;
  /** 受控视图模式 */
  view?: ScheduleCalendarView;
  /** 非受控初始视图模式，默认 week */
  defaultView?: ScheduleCalendarView;
  onViewChange?: (view: ScheduleCalendarView) => void;
  /** 受控当前选中事件 ID（日视图详情侧栏） */
  selectedEventId?: string | null;
  /** 非受控初始选中事件 ID */
  defaultSelectedEventId?: string | null;
  onSelectedEventIdChange?: (id: string | null) => void;
  /** 周视图展示天数：5（工作日）或 7（整周），默认 7 */
  days?: 5 | 7;
  /** 时间轴起始小时，默认 8 */
  startHour?: number;
  /** 时间轴结束小时，默认 18 */
  endHour?: number;
  /** 指定“今天”日期（YYYY-MM-DD），用于高亮今天与渲染当前时间线 */
  today?: string;
  /** 指定当前时间线的时刻（HH:mm），用于 SSR 确定性展示；默认 11:20 */
  currentTime?: string;
  /** 是否显示顶部工具栏，默认 true */
  bar?: boolean;
  /** 视觉表面风格：clean（极简卡片）或 classic（灰底托盘与胶囊控件），默认 clean */
  surface?: ScheduleCalendarSurface;
  /** 按 tone 覆盖事件配色 */
  palette?: Partial<Record<ScheduleCalendarTone, string>>;
  /** 覆盖工具栏日期标题格式化 */
  formatDate?: (isoDate: string, view: ScheduleCalendarView) => string;
  /** 覆盖事件与时间轴时间格式化（输入为自 00:00 起的分钟数） */
  formatTime?: (minutes: number) => string;
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<ScheduleCalendarLabels>;
  /** 点击事件标题回调；传入后周视图事件标题也会作为交互按钮渲染 */
  onEventClick?: (event: ScheduleCalendarEvent) => void;
}

export type ScheduleCalendarProps<TSource = ScheduleCalendarData> = ScheduleCalendarBaseProps &
  DataSourceProps<ScheduleCalendarData, TSource>;
