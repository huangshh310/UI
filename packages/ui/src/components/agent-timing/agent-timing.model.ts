import type {
  AgentTimingProps,
  TimingParticipant,
  TimingSegment,
  TimingHandoff,
} from "./agent-timing.types.js";
import { timingColor, timingStates } from "./agent-timing.variants.js";

export const timingRowHeight = 64;
const two = (n: number) => String(n).padStart(2, "0");
export function timingClock(seconds: number) {
  const s = Math.floor(seconds),
    minutes = Math.floor(s / 60);
  const prefix =
    minutes < 60 ? String(minutes) : `${Math.floor(minutes / 60)}:${two(minutes % 60)}`;
  return `${prefix}:${two(s % 60)}`;
}
export function timingLength(seconds: number) {
  return seconds >= 60 ? timingClock(seconds) : `${Math.round(seconds * 10) / 10} 秒`;
}
const intervals = [
  0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 20, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600,
  43200, 86400,
];
export function timingTicks(duration: number, width: number) {
  const goal = duration / Math.max(1, width / 90);
  const interval = intervals.find((n) => n >= goal) ?? Math.ceil(goal / 86400) * 86400;
  return Array.from({ length: Math.floor(duration / interval) + 1 }, (_, i) => {
    const at = i * interval;
    return {
      at,
      ratio: at / duration,
      label: interval < 1 ? `${at.toFixed(1)}s` : timingClock(at),
    };
  });
}
export interface TimingRow {
  person: TimingParticipant;
  index: number;
  baseline: number;
  color: string;
  active?: TimingStep;
}
interface TimingEvent {
  key: string;
  row: TimingRow;
  at: number;
  label: string;
  name: string;
}
export interface TimingStep extends TimingEvent {
  state: TimingSegment["state"];
  end: number;
  running: boolean;
}
export interface TimingLink extends TimingEvent {
  target: TimingRow;
}
export type TimingItem = TimingStep | TimingLink;
function timingRows(participants: AgentTimingProps["participants"]) {
  let agent = 0;
  const rows = new Map<string, TimingRow>();
  for (const person of participants) {
    if (rows.has(person.id)) continue;
    const index = rows.size;
    const color =
      person.kind === "person"
        ? "var(--ui-card-foreground,var(--foreground))"
        : timingColor(agent++);
    rows.set(person.id, {
      person,
      index,
      baseline: (index + 1) * timingRowHeight - 12,
      color: person.color ?? color,
    });
  }
  return rows;
}
function timingStep(
  segment: TimingSegment,
  row: TimingRow,
  limit: number,
  live: boolean,
): TimingStep {
  const { state, start: at } = segment;
  const end = Math.min(segment.end ?? limit, limit);
  const running = live && (segment.end === undefined || segment.end > limit);
  const label = segment.label || timingStates[state];
  const name = [
    row.person.name,
    timingStates[state],
    segment.label,
    `从 ${timingClock(at)} 开始`,
    timingLength(end - at),
    running ? "进行中" : null,
  ]
    .filter(Boolean)
    .join("，");
  const key = `step:${segment.id ?? JSON.stringify([segment.who, at, state])}`;
  return { key, row, label, name, at, end, state, running };
}
function timingLink(h: TimingHandoff, row: TimingRow, target: TimingRow): TimingLink {
  const label = h.label || "任务交接";
  const name = `${row.person.name} → ${target.person.name}，${label}，${timingClock(h.at)}`;
  const key = `link:${h.id ?? JSON.stringify([h.from, h.to, h.at])}`;
  return { row, target, at: h.at, key, label, name };
}
function timingRange(
  steps: readonly TimingSegment[],
  links: readonly TimingHandoff[],
  now: number | undefined,
  duration: number | undefined,
) {
  let extent = 0;
  for (const s of steps) extent = Math.max(extent, s.end ?? s.start);
  for (const h of links) extent = Math.max(extent, h.at);
  const live = now !== undefined && Number.isFinite(now);
  const elapsed = live ? Math.max(0, now) : extent;
  const span =
    duration !== undefined && Number.isFinite(duration) && duration > 0
      ? duration
      : Math.max(1, extent, elapsed) * 1.04;
  return { live, elapsed, span, limit: live ? Math.min(span, elapsed) : span };
}
export function timingPlan({
  participants,
  segments,
  handoffs = [],
  now,
  duration,
}: AgentTimingProps) {
  const rows = timingRows(participants);
  const events: TimingItem[] = [];
  const validSteps = segments.filter(
    (s) =>
      rows.has(s.who) &&
      Number.isFinite(s.start) &&
      s.start >= 0 &&
      (s.end === undefined || (Number.isFinite(s.end) && s.end > s.start)),
  );
  const valid = handoffs.filter(
    (h) =>
      h.from !== h.to && rows.has(h.from) && rows.has(h.to) && Number.isFinite(h.at) && h.at >= 0,
  );
  const { live, elapsed, span, limit } = timingRange(validSteps, valid, now, duration);
  for (const s of validSteps) {
    if (s.start > limit) continue;
    const row = rows.get(s.who)!;
    const step = timingStep(s, row, limit, live);
    if (!(step.end > step.at || step.running)) continue;
    if (step.running) row.active = step;
    events.push(step);
  }
  for (const h of valid)
    if (h.at <= limit) events.push(timingLink(h, rows.get(h.from)!, rows.get(h.to)!));
  events.sort((a, b) => a.at - b.at);
  return { rows: Array.from(rows.values()), events, elapsed, span, live };
}
export type TimingPlan = ReturnType<typeof timingPlan>;
