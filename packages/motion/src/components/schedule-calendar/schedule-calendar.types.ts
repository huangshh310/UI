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

export interface ScheduleCalendarProps extends Omit<ComponentProps<"div">, "onChange"> {
  events: readonly ScheduleCalendarEvent[];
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
  /** 点击事件标题回调；传入后周视图事件标题也会作为交互按钮渲染 */
  onEventClick?: (event: ScheduleCalendarEvent) => void;
}
