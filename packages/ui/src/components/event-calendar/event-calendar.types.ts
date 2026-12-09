import type { ComponentProps } from "react";

export type EventCalendarView = "month" | "week" | "day" | "agenda";

export type EventCalendarTone = "signal" | "info" | "success" | "warning" | "destructive";

export interface CalendarEvent {
  /** 唯一标识 */
  id: string;
  /** 日程标题 */
  title: string;
  /** 开始时间 */
  start: Date;
  /** 结束时间（省略时默认与开始时间同日） */
  end?: Date;
  /** 是否为全天日程 */
  allDay?: boolean;
  /** 色调标识 */
  tone?: EventCalendarTone;
  /** 地点或房间 */
  location?: string;
  /** 分类标签 */
  category?: string;
  /** 详细说明 */
  description?: string;
}

export interface EventCalendarProps extends Omit<ComponentProps<"section">, "defaultValue"> {
  /** 日程事件列表 */
  events: CalendarEvent[];
  /** 受控视图模式 */
  view?: EventCalendarView;
  /** 非受控初始视图（默认 "month"） */
  defaultView?: EventCalendarView;
  /** 视图切换回调 */
  onViewChange?: (view: EventCalendarView) => void;
  /** 受控基准日期 */
  date?: Date;
  /** 非受控初始日期（默认 2026-05-12 或首个事件日期） */
  defaultDate?: Date;
  /** 日期翻页或回到今天时的回调 */
  onDateChange?: (date: Date) => void;
  /** 参照“今天”的日期（用于高亮与跳转，避免 SSR 水合不一致） */
  today?: Date;
  /** 点击日程胶囊时的回调 */
  onEventClick?: (event: CalendarEvent) => void;
  /** 点击新建日程按钮时的回调（提供后显示新建按钮） */
  onCreateEvent?: (date: Date) => void;
  /** 面板密度 */
  size?: "default" | "compact";
  /** 是否在底部展示选中日程的快速详情条（默认 true） */
  showDetailPanel?: boolean;
  /** 自定义标题文案（省略时自动显示当前年月/周次） */
  heading?: string;
}
