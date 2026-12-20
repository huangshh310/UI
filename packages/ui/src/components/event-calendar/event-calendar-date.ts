import type { EventCalendarItem, EventCalendarView } from "./event-calendar.types.js";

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

export function ecEventCoversDay(event: EventCalendarItem, day: Date): boolean {
  const target = ecStartOfDay(day).getTime();
  const start = ecStartOfDay(event.start).getTime();
  const end = ecStartOfDay(event.end ?? event.start).getTime();
  return target >= start && target <= end;
}

export function ecSortEvents(events: EventCalendarItem[]): EventCalendarItem[] {
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig lib 目标为 ES2022，克隆后使用 sort 保持兼容
  return [...events].sort((a, b) => {
    const dayDiff = ecStartOfDay(a.start).getTime() - ecStartOfDay(b.start).getTime();
    if (dayDiff !== 0) return dayDiff;
    if (a.allDay && !b.allDay) return -1;
    if (!a.allDay && b.allDay) return 1;
    return a.start.getTime() - b.start.getTime();
  });
}

export function ecFormatHeaderTitle(
  anchor: Date,
  view: EventCalendarView,
  formatDate: (date: Date, format: "month" | "day" | "short") => string,
): string {
  if (view === "day") return formatDate(anchor, "day");
  if (view === "week") {
    const days = ecGetWeekDays(anchor);
    const first = days[0];
    const last = days[6];
    if (!first || !last) return formatDate(anchor, "month");
    return `${formatDate(first, "day")} – ${formatDate(last, "short")}`;
  }
  return formatDate(anchor, "month");
}
