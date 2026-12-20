/**
 * EventCalendar 的默认文案与默认日期格式化；组件内部把两者合并为渲染层共用的 EventCalendarText。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  EventCalendarDateFormat,
  EventCalendarItem,
  EventCalendarLabels,
  EventCalendarView,
} from "./event-calendar.types.js";

export const DEFAULT_EVENT_CALENDAR_LABELS: EventCalendarLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无日程",
  region: "事件日程表",
  today: "今天",
  previous: "上一期",
  next: "下一期",
  viewGroup: "切换日程视图",
  viewMonth: "月",
  viewWeek: "周",
  viewDay: "日",
  viewAgenda: "议程",
  createEvent: "新建日程",
  closeDetail: "关闭日程详情",
  allDay: "全天",
  weekdays: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  dayCount: (count) => `${count} 项日程`,
  dayEmpty: "当日暂无排期。",
  agendaEmpty: "本月暂无日程安排。",
  more: (count) => `还有 ${count} 项日程`,
};

/** 渲染层共用的文案与格式化函数 */
export interface EventCalendarText {
  labels: EventCalendarLabels;
  formatDate: (date: Date, format: EventCalendarDateFormat) => string;
}

const padTwo = (n: number): string => String(n).padStart(2, "0");

/** 周一为 0 的星期序号 */
export const ecWeekdayIndex = (date: Date): number => (date.getDay() + 6) % 7;

/** 默认日期格式：与运行环境地区无关的固定中文样式 */
export const createDefaultFormatDate =
  (weekdays: EventCalendarLabels["weekdays"]) =>
  (date: Date, format: EventCalendarDateFormat): string => {
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    switch (format) {
      case "month":
        return `${y}年${m}月`;
      case "day":
        return `${y}年${m}月${d}日`;
      case "short":
        return `${m}月${d}日`;
      case "badge":
        return `${m}月${d}日 ${weekdays[ecWeekdayIndex(date)] ?? ""}`;
      default:
        return `${padTwo(date.getHours())}:${padTwo(date.getMinutes())}`;
    }
  };

export const ecViewOptions = (
  labels: EventCalendarLabels,
): ReadonlyArray<{ id: EventCalendarView; label: string }> => [
  { id: "month", label: labels.viewMonth },
  { id: "week", label: labels.viewWeek },
  { id: "day", label: labels.viewDay },
  { id: "agenda", label: labels.viewAgenda },
];

export function ecFormatTimeRange(event: EventCalendarItem, text: EventCalendarText): string {
  if (event.allDay) return text.labels.allDay;
  const startText = text.formatDate(event.start, "time");
  if (!event.end) return startText;
  return `${startText} – ${text.formatDate(event.end, "time")}`;
}
