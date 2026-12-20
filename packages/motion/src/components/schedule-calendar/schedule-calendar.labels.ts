import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import {
  addDaysIso,
  formatMinuteTime,
  parseIsoDate,
  startOfWeekIso,
  TONE_VARS,
  weekdayMon0,
} from "./schedule-calendar.date.js";
import type {
  ScheduleCalendarLabels,
  ScheduleCalendarTone,
  ScheduleCalendarView,
} from "./schedule-calendar.types.js";

export const DEFAULT_SCHEDULE_CALENDAR_LABELS: ScheduleCalendarLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  views: { day: "日", week: "周", month: "月", year: "年" },
  viewSwitcher: "视图切换",
  dateNavigation: "日期导航",
  today: "今天",
  prevStep: { day: "上一日", week: "上一周", month: "上一月", year: "上一年" },
  nextStep: { day: "下一日", week: "下一周", month: "下一月", year: "下一年" },
  weekdaysShort: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  weekdaysNarrow: ["一", "二", "三", "四", "五", "六", "日"],
  miniMonthPrev: "迷你月历上一月",
  miniMonthNext: "迷你月历下一月",
  joinMeeting: "加入会议",
  joinShort: "加入",
  noEventsDay: "当日暂无日程安排",
  moreEvents: (count) => `+${count} 项`,
  moreAttendees: (count) => `+${count} 位参会人`,
  monthTitle: (year, month) => `${year} 年 ${month} 月`,
  yearTitle: (year) => `${year} 年`,
  monthShort: (month) => `${month} 月`,
  dayHeader: (year, month, day, weekday) => `${year} 年 ${month} 月 ${day} 日 ${weekday}`,
  weekRangeSameMonth: (year, month, startDay, endDay) =>
    `${year} 年 ${month} 月 ${startDay} – ${endDay} 日`,
  weekRangeSameYear: (year, sm, sd, em, ed) => `${year} 年 ${sm} 月 ${sd} 日 – ${em} 月 ${ed} 日`,
  weekRangeCrossYear: (sy, sm, sd, ey, em, ed) => `${sy}/${sm}/${sd} – ${ey}/${em}/${ed}`,
  dayAriaLabel: (year, month, day, count) => {
    const base = `${year}年${month}月${day}日`;
    if (count === undefined) return base;
    return count > 0 ? `${base}，${count} 项日程` : `${base}，无日程`;
  },
  monthOutsideFirstDay: (month) => `${month}月1日`,
  detailDateLine: (weekday, month, day, timeRange) =>
    `${weekday} · ${month} 月 ${day} 日 · ${timeRange}`,
};

export function formatCalendarToolbarTitle(
  view: ScheduleCalendarView,
  dateIso: string,
  days: 5 | 7,
  labels: ScheduleCalendarLabels,
  formatDate?: (isoDate: string, view: ScheduleCalendarView) => string,
): string {
  if (formatDate) return formatDate(dateIso, view);
  const { y, m, d } = parseIsoDate(dateIso);
  if (view === "year") return labels.yearTitle(y);
  if (view === "month") return labels.monthTitle(y, m);
  if (view === "day") return labels.dayHeader(y, m, d, labels.weekdaysShort[weekdayMon0(dateIso)]!);
  const start = startOfWeekIso(dateIso);
  const end = addDaysIso(start, days - 1);
  const s = parseIsoDate(start);
  const e = parseIsoDate(end);
  if (s.y === e.y && s.m === e.m) return labels.weekRangeSameMonth(s.y, s.m, s.d, e.d);
  if (s.y === e.y) return labels.weekRangeSameYear(s.y, s.m, s.d, e.m, e.d);
  return labels.weekRangeCrossYear(s.y, s.m, s.d, e.y, e.m, e.d);
}

export function formatCalendarTimeRange(
  startMin: number,
  endMin: number,
  formatTime?: (minutes: number) => string,
): string {
  const fmt = formatTime ?? formatMinuteTime;
  return `${fmt(startMin)} – ${fmt(endMin)}`;
}

export function resolveToneColors(
  palette?: Partial<Record<ScheduleCalendarTone, string>>,
): Record<ScheduleCalendarTone, string> {
  return palette ? { ...TONE_VARS, ...palette } : TONE_VARS;
}
