/**
 * AgentTiming 的时序计算、刻度生成、事件转换与默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentTimingData,
  AgentTimingEvent,
  AgentTimingLabels,
  TimingHandoff,
  TimingParticipant,
  TimingSegment,
  TimingSegmentState,
} from "./agent-timing.types.js";
import { timingColor } from "./agent-timing.variants.js";

export const timingRowHeight = 64;

export const DEFAULT_AGENT_TIMING_LABELS: AgentTimingLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无运行记录",
  title: "智能体运行时序",
  thinking: "思考中",
  tool: "工具调用",
  waiting: "等待确认",
  waitingForYou: "等待你的确认",
  idle: "空闲",
  handoff: "任务交接",
  inProgress: "进行中",
  now: "现在",
  toolCalls: (count) => `${count} 次工具调用`,
  handoffAt: (time) => `交接于 ${time}`,
  startedAt: (time) => `从 ${time} 开始`,
  timeRange: (start, end, duration) => `${start} 至 ${end} · ${duration}`,
  durationSeconds: (seconds) => `${Math.round(seconds * 10) / 10} 秒`,
};

export function stateLabel(state: TimingSegmentState, labels: AgentTimingLabels): string {
  if (state === "thinking") return labels.thinking;
  if (state === "tool") return labels.tool;
  return labels.waiting;
}

const two = (n: number) => String(n).padStart(2, "0");

export function timingClock(seconds: number) {
  const s = Math.floor(seconds);
  const minutes = Math.floor(s / 60);
  const prefix =
    minutes < 60 ? String(minutes) : `${Math.floor(minutes / 60)}:${two(minutes % 60)}`;
  return `${prefix}:${two(s % 60)}`;
}

export function timingLength(
  seconds: number,
  labels: AgentTimingLabels,
  format: (seconds: number) => string,
) {
  return seconds >= 60 ? format(seconds) : labels.durationSeconds(seconds);
}

const INTERVALS = [
  0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 20, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600,
  43200, 86400,
];

export function timingTicks(duration: number, width: number, format: (seconds: number) => string) {
  const goal = duration / Math.max(1, width / 90);
  const interval = INTERVALS.find((n) => n >= goal) ?? Math.ceil(goal / 86400) * 86400;
  return Array.from({ length: Math.floor(duration / interval) + 1 }, (_, i) => {
    const at = i * interval;
    return {
      at,
      ratio: at / duration,
      label: interval < 1 ? `${at.toFixed(1)}s` : format(at),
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

interface TimingEventBase {
  key: string;
  row: TimingRow;
  at: number;
  label: string;
  name: string;
}

export interface TimingStep extends TimingEventBase {
  state: TimingSegmentState;
  end: number;
  running: boolean;
  segment: TimingSegment;
}

export interface TimingLink extends TimingEventBase {
  target: TimingRow;
  handoff: TimingHandoff;
}

export type TimingItem = TimingStep | TimingLink;

export function toTimingEvent(item: TimingItem): AgentTimingEvent {
  if ("target" in item) {
    return {
      kind: "handoff",
      key: item.key,
      from: item.row.person,
      to: item.target.person,
      handoff: item.handoff,
    };
  }
  return {
    kind: "segment",
    key: item.key,
    participant: item.row.person,
    segment: item.segment,
  };
}

function buildRows(participants: readonly TimingParticipant[], palette?: readonly string[]) {
  let agent = 0;
  const rows = new Map<string, TimingRow>();
  for (const person of participants) {
    if (rows.has(person.id)) continue;
    const index = rows.size;
    const fallback =
      person.kind === "person"
        ? "var(--ui-card-foreground,var(--foreground))"
        : (palette?.[agent % palette.length] ?? timingColor(agent));
    if (person.kind !== "person") agent++;
    rows.set(person.id, {
      person,
      index,
      baseline: (index + 1) * timingRowHeight - 12,
      color: person.color ?? fallback,
    });
  }
  return rows;
}

interface PlanFormatContext {
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
}

function buildStep(
  segment: TimingSegment,
  row: TimingRow,
  limit: number,
  live: boolean,
  ctx: PlanFormatContext,
): TimingStep {
  const { state, start: at } = segment;
  const end = Math.min(segment.end ?? limit, limit);
  const running = live && (segment.end === undefined || segment.end > limit);
  const stateText = stateLabel(state, ctx.labels);
  const label = segment.label || stateText;
  const name = [
    row.person.name,
    stateText,
    segment.label,
    ctx.labels.startedAt(ctx.format(at)),
    timingLength(end - at, ctx.labels, ctx.format),
    running ? ctx.labels.inProgress : null,
  ]
    .filter(Boolean)
    .join("，");
  const key = `step:${segment.id ?? JSON.stringify([segment.who, at, state])}`;
  return { key, row, label, name, at, end, state, running, segment };
}

function buildLink(
  handoff: TimingHandoff,
  row: TimingRow,
  target: TimingRow,
  ctx: PlanFormatContext,
): TimingLink {
  const label = handoff.label || ctx.labels.handoff;
  const name = `${row.person.name} → ${target.person.name}，${label}，${ctx.format(handoff.at)}`;
  const key = `link:${handoff.id ?? JSON.stringify([handoff.from, handoff.to, handoff.at])}`;
  return { row, target, at: handoff.at, key, label, name, handoff };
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

const isValidSegment = (rows: Map<string, TimingRow>, s: TimingSegment) =>
  rows.has(s.who) &&
  Number.isFinite(s.start) &&
  s.start >= 0 &&
  (s.end === undefined || (Number.isFinite(s.end) && s.end > s.start));

const isValidHandoff = (rows: Map<string, TimingRow>, h: TimingHandoff) =>
  h.from !== h.to && rows.has(h.from) && rows.has(h.to) && Number.isFinite(h.at) && h.at >= 0;

export interface TimingPlanOptions {
  data: AgentTimingData;
  now?: number;
  duration?: number;
  palette?: readonly string[];
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
}

export function timingPlan({ data, now, duration, palette, labels, format }: TimingPlanOptions) {
  const rows = buildRows(data.participants, palette);
  const validSteps = data.segments.filter((s) => isValidSegment(rows, s));
  const validLinks = (data.handoffs ?? []).filter((h) => isValidHandoff(rows, h));
  const { live, elapsed, span, limit } = timingRange(validSteps, validLinks, now, duration);
  const ctx: PlanFormatContext = { labels, format };
  const events: TimingItem[] = [];

  for (const s of validSteps) {
    if (s.start > limit) continue;
    const row = rows.get(s.who)!;
    const step = buildStep(s, row, limit, live, ctx);
    if (!(step.end > step.at || step.running)) continue;
    if (step.running) row.active = step;
    events.push(step);
  }
  for (const h of validLinks) {
    if (h.at <= limit) events.push(buildLink(h, rows.get(h.from)!, rows.get(h.to)!, ctx));
  }
  events.sort((a, b) => a.at - b.at);
  return { rows: Array.from(rows.values()), events, elapsed, span, live };
}

export type TimingPlan = ReturnType<typeof timingPlan>;
