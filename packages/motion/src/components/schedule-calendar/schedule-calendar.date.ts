import type { ScheduleCalendarEvent, ScheduleCalendarTone } from "./schedule-calendar.types.js";

export interface ParsedIsoDate {
  y: number;
  m: number;
  d: number;
}

export interface ParsedEvent extends ScheduleCalendarEvent {
  dateKey: string;
  startMin: number;
  endMin: number;
  durationMin: number;
  toneKey: ScheduleCalendarTone;
}

export interface PositionedEvent {
  event: ParsedEvent;
  col: number;
  colCount: number;
}

export const TONE_VARS: Record<ScheduleCalendarTone, string> = {
  blue: "var(--ui-trail)",
  orange: "var(--ui-conflict)",
  teal: "var(--ui-context-tool)",
  red: "var(--ui-destructive)",
  violet: "var(--ui-context-file)",
  gray: "var(--ui-commit-docs)",
};

export const WEEKDAYS_SHORT = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"] as const;
export const WEEKDAYS_NARROW = ["一", "二", "三", "四", "五", "六", "日"] as const;

const pad2 = (n: number) => String(n).padStart(2, "0");

export function formatIsoDate(y: number, m: number, d: number): string {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

export function parseIsoDate(iso: string): ParsedIsoDate {
  const [yStr, mStr, dStr] = iso.slice(0, 10).split("-");
  const y = Number(yStr) || 2026;
  const m = Math.min(12, Math.max(1, Number(mStr) || 1));
  const d = Math.min(31, Math.max(1, Number(dStr) || 1));
  return { y, m, d };
}

export function toUtcDate(iso: string): Date {
  const { y, m, d } = parseIsoDate(iso);
  return new Date(Date.UTC(y, m - 1, d));
}

export function fromUtcDate(dt: Date): string {
  return formatIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function addDaysIso(iso: string, delta: number): string {
  const dt = toUtcDate(iso);
  dt.setUTCDate(dt.getUTCDate() + delta);
  return fromUtcDate(dt);
}

export function addMonthsIso(iso: string, delta: number): string {
  const { y, m, d } = parseIsoDate(iso);
  const targetFirst = new Date(Date.UTC(y, m - 1 + delta, 1));
  const lastDay = new Date(
    Date.UTC(targetFirst.getUTCFullYear(), targetFirst.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return formatIsoDate(
    targetFirst.getUTCFullYear(),
    targetFirst.getUTCMonth() + 1,
    Math.min(d, lastDay),
  );
}

export function addYearsIso(iso: string, delta: number): string {
  return addMonthsIso(iso, delta * 12);
}

/** 返回 0=周一 .. 6=周日 */
export function weekdayMon0(iso: string): number {
  const dow = toUtcDate(iso).getUTCDay();
  return (dow + 6) % 7;
}

export function startOfWeekIso(iso: string): string {
  return addDaysIso(iso, -weekdayMon0(iso));
}

export function getMonthGridDates(y: number, m: number): string[] {
  const first = formatIsoDate(y, m, 1);
  const start = addDaysIso(first, -weekdayMon0(first));
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const totalCells = weekdayMon0(first) + daysInMonth > 35 ? 42 : 35;
  return Array.from({ length: totalCells }, (_, i) => addDaysIso(start, i));
}

export function parseTimeMinutes(timePart: string): number {
  const [hStr, mStr] = timePart.split(":");
  const h = Math.min(24, Math.max(0, Number(hStr) || 0));
  const m = Math.min(59, Math.max(0, Number(mStr) || 0));
  return h * 60 + m;
}

export function parseEvent(raw: ScheduleCalendarEvent): ParsedEvent {
  const [datePart = "2026-02-04", startTime = "09:00"] = raw.start.split("T");
  const [, endTime = "10:00"] = raw.end.split("T");
  const startMin = parseTimeMinutes(startTime);
  const endMin = Math.max(startMin + 15, parseTimeMinutes(endTime));
  return {
    ...raw,
    dateKey: datePart.slice(0, 10),
    startMin,
    endMin,
    durationMin: endMin - startMin,
    toneKey: raw.tone ?? "blue",
  };
}

export function formatHourLabel(hour: number): string {
  return `${pad2(hour)}:00`;
}

export function formatMinuteTime(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

export function formatTimeRange(startMin: number, endMin: number): string {
  return `${formatMinuteTime(startMin)} – ${formatMinuteTime(endMin)}`;
}

export function formatToolbarTitle(
  view: "day" | "week" | "month" | "year",
  dateIso: string,
  days: 5 | 7,
): string {
  const { y, m, d } = parseIsoDate(dateIso);
  if (view === "year") return `${y} 年`;
  if (view === "month") return `${y} 年 ${m} 月`;
  if (view === "day") return `${y} 年 ${m} 月 ${d} 日 ${WEEKDAYS_SHORT[weekdayMon0(dateIso)]}`;
  const start = startOfWeekIso(dateIso);
  const end = addDaysIso(start, days - 1);
  const s = parseIsoDate(start);
  const e = parseIsoDate(end);
  if (s.y === e.y && s.m === e.m) return `${s.y} 年 ${s.m} 月 ${s.d} – ${e.d} 日`;
  if (s.y === e.y) return `${s.y} 年 ${s.m} 月 ${s.d} 日 – ${e.m} 月 ${e.d} 日`;
  return `${s.y}/${s.m}/${s.d} – ${e.y}/${e.m}/${e.d}`;
}

export function isSamePeriod(
  view: "day" | "week" | "month" | "year",
  aIso: string,
  bIso: string,
): boolean {
  const a = parseIsoDate(aIso);
  const b = parseIsoDate(bIso);
  if (view === "year") return a.y === b.y;
  if (view === "month") return a.y === b.y && a.m === b.m;
  if (view === "day") return aIso === bIso;
  return startOfWeekIso(aIso) === startOfWeekIso(bIso);
}

/** 校验外链协议白名单，拦截 javascript:/vbscript:/data: 等危险协议 */
export function getSafeHref(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw, "https://example.invalid");
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return raw;
    return null;
  } catch {
    return null;
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "?";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? "";
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

/** 将同一天中时间重叠的事件按簇分列，返回每张卡片的列索引与簇列数 */
export function layoutDayEvents(dayEvents: readonly ParsedEvent[]): PositionedEvent[] {
  const sorted = dayEvents
    .slice()
    // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 目标不含 toSorted
    .sort((a, b) => a.startMin - b.startMin || b.durationMin - a.durationMin);

  const clusters: ParsedEvent[][] = [];
  let current: ParsedEvent[] = [];
  let clusterEnd = -1;

  for (const ev of sorted) {
    if (current.length > 0 && ev.startMin >= clusterEnd) {
      clusters.push(current);
      current = [];
      clusterEnd = -1;
    }
    current.push(ev);
    clusterEnd = Math.max(clusterEnd, ev.endMin);
  }
  if (current.length > 0) clusters.push(current);

  return clusters.flatMap(assignClusterCols);
}

function assignClusterCols(cluster: readonly ParsedEvent[]): PositionedEvent[] {
  const colEnds: number[] = [];
  const placed: { event: ParsedEvent; col: number }[] = [];

  for (const ev of cluster) {
    let col = colEnds.findIndex((end) => end <= ev.startMin);
    if (col === -1) {
      col = colEnds.length;
      colEnds.push(ev.endMin);
    } else {
      colEnds[col] = ev.endMin;
    }
    placed.push({ event: ev, col });
  }
  const colCount = Math.max(1, colEnds.length);
  return placed.map((item) => ({ ...item, colCount }));
}
