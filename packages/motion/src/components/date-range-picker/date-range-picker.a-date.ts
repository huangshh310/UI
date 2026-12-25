import type {
  DateRange,
  DateRangeCompareMode,
  DateRangePickerLabels,
  DateRangePreset,
} from "./date-range-picker.types.js";

const MS_PER_DAY = 86_400_000;
const WEEKDAYS_MONDAY: readonly string[] = ["一", "二", "三", "四", "五", "六", "日"];
const WEEKDAYS_SUNDAY: readonly string[] = ["日", "一", "二", "三", "四", "五", "六"];
const KEY_DELTAS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

const toUtcDayNumber = (date: Date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;

export const toDayStart = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export function addMonths(date: Date, months: number): Date {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), lastDay));
}

export const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
export const endOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);
export const startOfQuarter = (date: Date) =>
  new Date(date.getFullYear(), Math.floor(date.getMonth() / 3) * 3, 1);
export const startOfYear = (date: Date) => new Date(date.getFullYear(), 0, 1);
export const monthIndex = (date: Date) => date.getFullYear() * 12 + date.getMonth();
export const compareDays = (a: Date, b: Date) => toUtcDayNumber(a) - toUtcDayNumber(b);
export const diffDaysInclusive = (start: Date, end: Date) =>
  Math.abs(Math.round(toUtcDayNumber(end) - toUtcDayNumber(start))) + 1;

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isBetweenInclusive(date: Date, start: Date, end: Date): boolean {
  const target = toUtcDayNumber(date);
  const left = toUtcDayNumber(start);
  const right = toUtcDayNumber(end);
  return target >= Math.min(left, right) && target <= Math.max(left, right);
}

export function clampDate(date: Date, min?: Date, max?: Date): Date {
  const day = toDayStart(date);
  if (min && compareDays(day, min) < 0) return toDayStart(min);
  if (max && compareDays(day, max) > 0) return toDayStart(max);
  return day;
}

export function isOutOfBounds(day: Date, min?: Date, max?: Date): boolean {
  if (min && compareDays(day, min) < 0) return true;
  return Boolean(max && compareDays(day, max) > 0);
}

export function normalizeRange(a: Date, b: Date): DateRange {
  const first = toDayStart(a);
  const second = toDayStart(b);
  return compareDays(first, second) <= 0
    ? { start: first, end: second }
    : { start: second, end: first };
}

export const clampRange = (range: DateRange, min?: Date, max?: Date): DateRange =>
  normalizeRange(clampDate(range.start, min, max), clampDate(range.end, min, max));

function shiftYearBack(date: Date): Date {
  const year = date.getFullYear() - 1;
  const month = date.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(date.getDate(), lastDay));
}

export function computeCompareRange(
  range: DateRange,
  mode: DateRangeCompareMode,
): DateRange | null {
  if (mode === "off") return null;
  const { start, end } = normalizeRange(range.start, range.end);
  if (mode === "previous") {
    const days = diffDaysInclusive(start, end);
    return { start: addDays(start, -days), end: addDays(start, -1) };
  }
  return { start: shiftYearBack(start), end: shiftYearBack(end) };
}

export function getNavigationTarget(key: string, day: Date, weekStartsOn: 0 | 1): Date | null {
  if (Object.hasOwn(KEY_DELTAS, key)) return addDays(day, KEY_DELTAS[key]!);
  if (key === "PageUp") return addMonths(day, -1);
  if (key === "PageDown") return addMonths(day, 1);
  const offset = (day.getDay() - weekStartsOn + 7) % 7;
  if (key === "Home") return addDays(day, -offset);
  if (key === "End") return addDays(day, 6 - offset);
  return null;
}

export function toDateKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export const formatDateFull = (date: Date) =>
  `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;

export function formatDateRange(range: DateRange): string {
  const { start, end } = normalizeRange(range.start, range.end);
  if (isSameDay(start, end)) return formatDateFull(start);
  if (start.getFullYear() === end.getFullYear()) {
    return `${formatDateFull(start)} – ${end.getMonth() + 1}月${end.getDate()}日`;
  }
  return `${formatDateFull(start)} – ${formatDateFull(end)}`;
}

export const formatMonthTitle = (date: Date) => `${date.getFullYear()}年${date.getMonth() + 1}月`;

export const getWeekdayLabels = (weekStartsOn: 0 | 1): readonly string[] =>
  weekStartsOn === 1 ? WEEKDAYS_MONDAY : WEEKDAYS_SUNDAY;

export function buildMonthMatrix(
  monthDate: Date,
  weekStartsOn: 0 | 1,
): readonly (readonly (Date | null)[])[] {
  const first = startOfMonth(monthDate);
  const totalDays = endOfMonth(monthDate).getDate();
  const leading = (first.getDay() - weekStartsOn + 7) % 7;
  const cells: (Date | null)[] = Array.from({ length: leading }, () => null);
  for (let d = 1; d <= totalDays; d += 1) {
    cells.push(new Date(first.getFullYear(), first.getMonth(), d));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let idx = 0; idx < cells.length; idx += 7) weeks.push(cells.slice(idx, idx + 7));
  return weeks;
}

const sameDayRange = (d: Date): DateRange => ({ start: d, end: d });

export const DEFAULT_DATE_RANGE_PRESETS: readonly DateRangePreset[] = [
  { id: "today", label: "今天", range: (t) => sameDayRange(toDayStart(t)) },
  { id: "yesterday", label: "昨天", range: (t) => sameDayRange(addDays(t, -1)) },
  {
    id: "last-7-days",
    label: "最近 7 天",
    range: (t) => ({ start: addDays(t, -6), end: toDayStart(t) }),
  },
  {
    id: "last-30-days",
    label: "最近 30 天",
    range: (t) => ({ start: addDays(t, -29), end: toDayStart(t) }),
  },
  {
    id: "last-90-days",
    label: "最近 90 天",
    range: (t) => ({ start: addDays(t, -89), end: toDayStart(t) }),
  },
  {
    id: "this-month",
    label: "本月",
    range: (t) => ({ start: startOfMonth(t), end: toDayStart(t) }),
  },
  {
    id: "last-month",
    label: "上月",
    range: (t) => {
      const prev = addMonths(startOfMonth(t), -1);
      return { start: startOfMonth(prev), end: endOfMonth(prev) };
    },
  },
  {
    id: "this-quarter",
    label: "本季度",
    range: (t) => ({ start: startOfQuarter(t), end: toDayStart(t) }),
  },
  {
    id: "year-to-date",
    label: "今年以来",
    range: (t) => ({ start: startOfYear(t), end: toDayStart(t) }),
  },
];

export const DEFAULT_DATE_RANGE_PICKER_LABELS: DateRangePickerLabels = {
  dialogAria: "选择日期范围",
  presetsAria: "快捷日期范围",
  custom: "自定义",
  prevMonth: "上个月",
  nextMonth: "下个月",
  compareLabel: "对比",
  compareAria: "对比周期",
  compareOff: "关闭",
  comparePrevious: "上一周期",
  compareYear: "去年同期",
  cancel: "取消",
  apply: "应用",
  today: "今天",
  daysCount: (days) => (days === 1 ? "1 天" : `共 ${days} 天`),
  pendingEnd: (startLabel) => `${startLabel} – 请选择结束日期`,
  comparePrefix: "对比",
};

export const getDefaultDateRange = (today: Date, min?: Date, max?: Date): DateRange =>
  clampRange({ start: addDays(today, -29), end: toDayStart(today) }, min, max);

export function resolveInitialLeftMonth(range: DateRange, max?: Date): Date {
  const endMonth = startOfMonth(range.end);
  if (monthIndex(range.start) < monthIndex(range.end)) return addMonths(endMonth, -1);
  if (max && monthIndex(endMonth) >= monthIndex(max)) return addMonths(endMonth, -1);
  return endMonth;
}

export function resolveFocusKey(
  focusedDate: Date,
  viewMonth: Date,
  min?: Date,
  max?: Date,
): string {
  const idx = monthIndex(focusedDate);
  const leftIdx = monthIndex(viewMonth);
  if (idx >= leftIdx && idx <= leftIdx + 1) return toDateKey(focusedDate);
  return toDateKey(clampDate(viewMonth, min, max));
}

export function findActivePresetId(
  range: DateRange,
  presets: readonly DateRangePreset[],
  today: Date,
  min?: Date,
  max?: Date,
): string | null {
  for (const preset of presets) {
    const candidate = clampRange(preset.range(today), min, max);
    if (isSameDay(candidate.start, range.start) && isSameDay(candidate.end, range.end)) {
      return preset.id;
    }
  }
  return null;
}
