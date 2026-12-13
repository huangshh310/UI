import type { BlockedAgent, BlockedSpan } from "./blocked-on-you.types.js";

const minute = 60_000;
export function blockedTime(ms: number) {
  const t = new Date(ms);
  return `${t.getHours()}:${String(t.getMinutes()).padStart(2, "0")}`;
}
export function blockedDuration(ms: number) {
  const minutes = Math.floor(ms / minute);
  if (!minutes) return ms > 0 ? "<1m" : "0m";
  if (minutes < 60) return `${minutes}m`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)}h${rest ? ` ${rest}m` : ""}`;
}
export interface BlockedItem {
  span: BlockedSpan;
  start: number;
  stop: number;
  open: boolean;
  left: number;
  width: number;
}
export interface BlockedLane {
  agent: BlockedAgent;
  index: number;
  items: BlockedItem[];
  waited: number;
  pending: boolean;
  working: boolean;
}
function collectBlocked(
  agents: readonly BlockedAgent[],
  spans: readonly BlockedSpan[],
  now: number,
) {
  const lanes = agents.map<BlockedLane>((agent, index) => ({
    agent,
    index,
    items: [],
    waited: 0,
    pending: false,
    working: false,
  }));
  const map = new Map(lanes.map((lane) => [lane.agent.id, lane]));
  let earliest = now;
  for (const span of spans) {
    const lane = map.get(span.agent),
      start = +span.start,
      end = span.end === undefined ? Infinity : +span.end;
    if (!lane || !Number.isFinite(start) || start > now || !(end > start)) continue;
    earliest = Math.min(start, earliest);
    lane.items.push({ span, start, stop: Math.min(now, end), open: end > now, left: 0, width: 0 });
  }
  return { lanes, earliest };
}
function layoutBlockedLane(lane: BlockedLane, from: number, to: number, now: number) {
  let count = 0;
  const range = to - from;
  let visible = 0;
  for (const item of lane.items) {
    const start = Math.max(from, item.start),
      stop = Math.min(to, item.stop);
    if (stop <= start && !(start === now && item.open && now < to)) continue;
    item.left = (start - from) / range;
    item.width = (stop - start) / range;
    if (item.span.kind === "wait") {
      lane.waited += stop - start;
      if (item.open) {
        lane.pending = true;
        count++;
      }
    } else if (item.open) lane.working = true;
    lane.items[visible++] = item;
  }
  lane.items.length = visible;
  lane.items.sort((a, b) => a.start - b.start);
  return count;
}
export function blockedPlan(
  agents: readonly BlockedAgent[],
  spans: readonly BlockedSpan[],
  now: number,
  begin: number | Date | undefined,
  finish: number | Date | undefined,
) {
  const { lanes, earliest } = collectBlocked(agents, spans, now);
  const from = begin === undefined ? earliest : +begin;
  const to = finish === undefined ? now + Math.max(minute, (now - from) * 0.08) : +finish;
  let pending = 0,
    total = 0;
  for (const lane of lanes) {
    pending += layoutBlockedLane(lane, from, to, now);
    total += lane.waited;
  }
  const cursor = from <= now && now <= to && to > from ? (now - from) / (to - from) : undefined;
  return { lanes, from, to, cursor, pending, total };
}
export type BlockedPlan = ReturnType<typeof blockedPlan>;
const steps = [1, 2, 5, 10, 15, 30, 60, 120, 180, 360, 720, 1440, 2880, 7200, 10080];
function blockedInterval(target: number) {
  if (target < minute) return Math.max(1, Math.ceil(target / 1000)) * 1000;
  return (
    (steps.find((n) => n * minute >= target) ?? Math.ceil(target / (1440 * minute)) * 1440) * minute
  );
}
export function blockedTicks(
  { from, to }: BlockedPlan,
  width: number,
  nowX: number | undefined,
  formatTime: (t: number) => string,
) {
  const range = to - from;
  if (!Number.isFinite(range) || range <= 0 || !width) return [];
  const target = range / Math.max(1, Math.floor(width / 64));
  const step = blockedInterval(target);
  const ticks = [];
  let last = -Infinity,
    previous = "";
  for (let i = 0; i <= range / step; i++) {
    const time = from + i * step,
      x = (width * i * step) / range;
    const label = formatTime(time),
      half = label.length * 3.5;
    const visible =
      label !== previous &&
      x - half > last + 6 &&
      (nowX === undefined || Math.abs(x - nowX) > half + 26);
    if (visible) {
      last = x + half;
      previous = label;
    }
    ticks.push({ time, x, label: visible ? label : null });
  }
  return ticks;
}
