/**
 * EventCalendar 的类型定义：日程条目、视图、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type EventCalendarView = "month" | "week" | "day" | "agenda";

export type EventCalendarTone = "signal" | "info" | "success" | "warning" | "destructive";

/** 日期格式：month 年月标题、day 完整日期、short 月日、badge 月日加星期、time 时刻 */
export type EventCalendarDateFormat = "month" | "day" | "short" | "badge" | "time";

/** 一条日程 */
export interface EventCalendarItem {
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

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface EventCalendarLabels extends DataStateLabels {
  /** 日历区域的可访问名称 */
  region: string;
  /** 回到今天按钮 */
  today: string;
  /** 上一期按钮的可访问名称 */
  previous: string;
  /** 下一期按钮的可访问名称 */
  next: string;
  /** 视图切换分组的说明 */
  viewGroup: string;
  /** 各视图按钮文字 */
  viewMonth: string;
  viewWeek: string;
  viewDay: string;
  viewAgenda: string;
  /** 新建日程按钮 */
  createEvent: string;
  /** 关闭详情按钮的可访问名称 */
  closeDetail: string;
  /** 全天日程的时间文案 */
  allDay: string;
  /** 周一至周日的星期名称 */
  weekdays: readonly [string, string, string, string, string, string, string];
  /** 日视图的日程计数 */
  dayCount: (count: number) => string;
  /** 日视图当日无日程 */
  dayEmpty: string;
  /** 议程视图当月无日程 */
  agendaEmpty: string;
  /** 月视图单元格溢出计数的可访问名称 */
  more: (count: number) => string;
}

export interface EventCalendarBaseProps
  extends Omit<ComponentProps<"article">, "defaultValue" | "children">, DataStatusProps {
  /** 受控视图模式 */
  view?: EventCalendarView;
  /** 非受控初始视图（默认 "month"） */
  defaultView?: EventCalendarView;
  /** 视图切换回调 */
  onViewChange?: (view: EventCalendarView) => void;
  /** 受控基准日期 */
  date?: Date;
  /** 非受控初始日期（默认 today） */
  defaultDate?: Date;
  /** 日期翻页或回到今天时的回调 */
  onDateChange?: (date: Date) => void;
  /** 参照「今天」的日期，用于高亮与回到今天；省略时取当前时间（SSR 场景建议显式传入避免水合差异） */
  today?: Date;
  /** 受控的选中日程 id；null 表示未选中 */
  selectedEventId?: string | null;
  /** 非受控的初始选中日程 id */
  defaultSelectedEventId?: string | null;
  /** 选中日程变化时触发；再次点击已选日程或关闭详情时为 null */
  onSelectedEventChange?: (id: string | null) => void;
  /** 点击日程时的回调 */
  onEventClick?: (event: EventCalendarItem) => void;
  /** 点击新建日程按钮时的回调（提供后显示新建按钮），回传当前基准日期 */
  onCreateEvent?: (date: Date) => void;
  /** 面板密度 */
  size?: "default" | "compact";
  /** 是否在底部展示选中日程的快速详情条（默认 true） */
  showDetailPanel?: boolean;
  /** 自定义标题（省略时按视图显示当前年月、周次或日期） */
  heading?: ReactNode;
  /** 覆盖日期与时刻格式化；默认实现不依赖运行环境地区 */
  formatDate?: (date: Date, format: EventCalendarDateFormat) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<EventCalendarLabels>;
}

export type EventCalendarProps<TSource = EventCalendarItem[]> = EventCalendarBaseProps &
  DataSourceProps<EventCalendarItem[], TSource>;
