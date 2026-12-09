import type { CalendarEvent, EventCalendarView } from "./event-calendar.types.js";

export const CALENDAR_WEEKDAYS = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"] as const;

export const EVENT_VIEW_OPTIONS: ReadonlyArray<{ id: EventCalendarView; label: string }> = [
  { id: "month", label: "月" },
  { id: "week", label: "周" },
  { id: "day", label: "日" },
  { id: "agenda", label: "议程" },
];

export function ecStartOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function ecIsSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function ecAddDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

export function ecAddMonths(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

export function ecShiftDate(date: Date, view: EventCalendarView, step: -1 | 1): Date {
  if (view === "month" || view === "agenda") return ecAddMonths(date, step);
  if (view === "week") return ecAddDays(date, step * 7);
  return ecAddDays(date, step);
}

/** 返回以周一为首日的 6 周（42 格）月视图日期网格 */
export function ecGetMonthGridDays(anchor: Date): Date[] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const mondayIndex = (first.getDay() + 6) % 7;
  const gridStart = ecAddDays(first, -mondayIndex);
  return Array.from({ length: 42 }, (_, idx) => ecAddDays(gridStart, idx));
}

/** 返回锚点日期所在自然周（周一至周日）的 7 天 */
export function ecGetWeekDays(anchor: Date): Date[] {
  const mondayIndex = (anchor.getDay() + 6) % 7;
  const monday = ecAddDays(ecStartOfDay(anchor), -mondayIndex);
  return Array.from({ length: 7 }, (_, idx) => ecAddDays(monday, idx));
}

export function ecEventCoversDay(event: CalendarEvent, day: Date): boolean {
  const target = ecStartOfDay(day).getTime();
  const start = ecStartOfDay(event.start).getTime();
  const end = ecStartOfDay(event.end ?? event.start).getTime();
  return target >= start && target <= end;
}

export function ecSortEvents(events: CalendarEvent[]): CalendarEvent[] {
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig lib 目标为 ES2022，克隆后使用 sort 保持兼容
  return [...events].sort((a, b) => {
    const dayDiff = ecStartOfDay(a.start).getTime() - ecStartOfDay(b.start).getTime();
    if (dayDiff !== 0) return dayDiff;
    if (a.allDay && !b.allDay) return -1;
    if (!a.allDay && b.allDay) return 1;
    return a.start.getTime() - b.start.getTime();
  });
}

function ecPadTwo(n: number): string {
  return String(n).padStart(2, "0");
}

export function ecFormatTime(date: Date): string {
  return `${ecPadTwo(date.getHours())}:${ecPadTwo(date.getMinutes())}`;
}

export function ecFormatTimeRange(event: CalendarEvent): string {
  if (event.allDay) return "全天";
  const startText = ecFormatTime(event.start);
  if (!event.end) return startText;
  return `${startText} – ${ecFormatTime(event.end)}`;
}

export function ecFormatHeaderTitle(anchor: Date, view: EventCalendarView): string {
  const y = anchor.getFullYear();
  const m = anchor.getMonth() + 1;
  const d = anchor.getDate();
  if (view === "day") return `${y}年${m}月${d}日`;
  if (view === "week") {
    const days = ecGetWeekDays(anchor);
    const first = days[0];
    const last = days[6];
    if (!first || !last) return `${y}年${m}月`;
    return `${y}年${first.getMonth() + 1}月${first.getDate()}日 – ${last.getMonth() + 1}月${last.getDate()}日`;
  }
  return `${y}年${m}月`;
}

export function ecFormatDayBadge(date: Date): string {
  const weekday = CALENDAR_WEEKDAYS[(date.getDay() + 6) % 7] ?? "";
  return `${date.getMonth() + 1}月${date.getDate()}日 ${weekday}`;
}
