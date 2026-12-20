import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  CriticalLane,
  CriticalPathEdits,
  CriticalPathLabels,
  CriticalSpan,
  CriticalWhatIf,
} from "./critical-path.types.js";

export const DEFAULT_CRITICAL_PATH_LABELS: CriticalPathLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  loading: "Loading run",
  empty: "No spans to schedule",
  error: "Could not load the run",
  retry: "Retry",
  title: "Agent run",
  summary: (count, total, end) =>
    `Critical path · ${count} ${count === 1 ? "span" : "spans"} · ${total} of ${end}`,
  reset: "Reset",
  laneHeader: "AGENT",
  hint: "Drag the end of a span to change its duration",
  difference: (delta, duration) =>
    delta === 0
      ? "Run ends at the same time"
      : `Run ends ${duration} ${delta < 0 ? "earlier" : "later"}`,
  announce: (change, critical) => `${change}. Critical path: ${critical.join(", ")}.`,
  was: (duration) => `was ${duration}`,
  failed: "failed",
  onCriticalPath: "on the critical path",
  slack: (duration) => `${duration} slack`,
  kinds: { llm: "LLM call", tool: "Tool call", agent: "Agent" },
  durationTerm: "Duration",
  slackTerm: "Slack",
  noSlack: "None – it is on the critical path",
  slackDetail: (duration) => `Could take ${duration} longer without delaying the run`,
  after: "After",
  unblocks: "Unblocks",
};

export interface ScheduledSpan {
  span: CriticalSpan;
  row: number;
  duration: number;
  start: number;
  end: number;
  wait: number;
  slack: number;
  deps: ScheduledSpan[];
  next: ScheduledSpan[];
  previous?: ScheduledSpan;
}

export type Adjustments = ReadonlyMap<string, { duration: number; row: number }>;

interface BaselineTask {
  span: CriticalSpan;
  row: number;
  deps: string[];
  wait: number;
  start: number;
  end: number;
}
export interface Run {
  lanes: readonly CriticalLane[];
  ordered: BaselineTask[];
  baseEnd: number;
}
export interface Timeline {
  items: ScheduledSpan[];
  rows: ScheduledSpan[][];
  byId: Map<string, ScheduledSpan>;
  end: number;
  critical: ScheduledSpan[];
}

export function buildRun(lanes: readonly CriticalLane[], spans: readonly CriticalSpan[]): Run {
  const rows = new Map(lanes.map((lane, index) => [lane.id, index]));
  const known = new Map(spans.filter((s) => rows.has(s.lane)).map((s) => [s.id, s]));
  const visited = new Set<string>();
  const tasks = new Map<string, BaselineTask>();
  const free = lanes.map(() => 0);

  function visit(span: CriticalSpan) {
    if (visited.has(span.id)) return;
    visited.add(span.id);
    const row = rows.get(span.lane)!;
    const deps: string[] = [];
    let ready = 0;
    for (const id of span.deps ?? []) {
      const parent = known.get(id);
      if (!parent) continue;
      visit(parent);
      const task = tasks.get(id);
      if (!task) continue;
      deps.push(id);
      ready = Math.max(ready, task.end);
    }
    ready = Math.max(ready, free[row]!);
    const start = Math.max(ready, span.start ?? 0);
    const end = start + span.duration;
    tasks.set(span.id, { span, row, deps, wait: start - ready, start, end });
    free[row] = end;
  }
  const sorted = [...known.values()];
  sorted.sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  for (const span of sorted) visit(span);
  // 同一时刻的任务保留拓扑顺序，跨泳道移动后仍不会反转依赖。
  const ordered = [...tasks.values()];
  ordered.sort((a, b) => a.start - b.start);
  return { lanes, ordered, baseEnd: Math.max(0, ...free) };
}

function computeSlack(items: ScheduledSpan[], end: number) {
  // 等待间隔随前置任务平移，不能计入可延长的时间。
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i]!;
    item.slack = Math.min(item.slack, end - item.end);
    const deadline = item.start - item.wait + item.slack;
    for (const dep of item.deps) dep.slack = Math.min(dep.slack, deadline - dep.end);
    if (item.previous)
      item.previous.slack = Math.min(item.previous.slack, deadline - item.previous.end);
  }
}

export function schedule(run: Run, edits: Adjustments): Timeline {
  const byId = new Map<string, ScheduledSpan>();
  const rows = run.lanes.map((): ScheduledSpan[] => []);
  const items: ScheduledSpan[] = [];
  let end = 0;
  for (const task of run.ordered) {
    const { span, wait } = task;
    const edit = edits.get(span.id);
    const row = edit?.row ?? task.row;
    const duration = edit?.duration ?? span.duration;
    const previous = rows[row]!.at(-1);
    const deps = task.deps.map((id) => byId.get(id)!);
    let ready = previous?.end ?? 0;
    for (const dep of deps) ready = Math.max(ready, dep.end);
    const start = ready + wait;
    const item: ScheduledSpan = {
      span,
      row,
      duration,
      wait,
      start,
      end: start + duration,
      slack: Infinity,
      previous,
      deps,
      next: [],
    };
    for (const dep of deps) dep.next.push(item);
    byId.set(span.id, item);
    rows[row]!.push(item);
    items.push(item);
    end = Math.max(end, item.end);
  }
  computeSlack(items, end);
  const critical = items.filter((item) => item.slack <= 0);
  return { items, rows, byId, end, critical };
}

export function resultFor(run: Run, timeline: Timeline): CriticalWhatIf {
  const durations: Record<string, number> = Object.create(null);
  const lanes: Record<string, string> = Object.create(null);
  for (const { span, duration, row } of timeline.items) {
    if (duration !== span.duration) durations[span.id] = duration;
    if (run.lanes[row]!.id !== span.lane) lanes[span.id] = run.lanes[row]!.id;
  }
  return {
    durations,
    lanes,
    baseEnd: run.baseEnd,
    end: timeline.end,
    critical: timeline.critical.map((item) => item.span.id),
  };
}

export function navigate(rows: ScheduledSpan[][], item: ScheduledSpan, key: string) {
  const current = rows[item.row]!;
  switch (key) {
    case "Home":
      return current[0];
    case "End":
      return current.at(-1);
    case "ArrowLeft":
      return current[current.indexOf(item) - 1];
    case "ArrowRight":
      return current[current.indexOf(item) + 1];
    default: {
      const delta = key === "ArrowUp" ? -1 : 1;
      let row = item.row + delta;
      while (rows[row]?.length === 0) row += delta;
      const distance = (s: ScheduledSpan) => Math.abs(s.start + s.end - item.start - item.end);
      return rows[row]?.reduce((a, b) => (distance(a) <= distance(b) ? a : b));
    }
  }
}

export function durationText(ms: number) {
  if (ms < 60000) return ms > 0 && ms < 100 ? `${ms} ms` : `${Math.round(ms / 100) / 10} s`;
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

export function difference(
  delta: number,
  format: (ms: number) => string,
  labels: Pick<CriticalPathLabels, "difference">,
) {
  return labels.difference(delta, format(Math.abs(delta)));
}

/** 把公开的假设调整转换为排程使用的内部结构；未知任务与泳道被忽略 */
export function toAdjustments(run: Run, edits: CriticalPathEdits | undefined): Adjustments {
  const result = new Map<string, { duration: number; row: number }>();
  if (!edits) return result;
  const rows = new Map(run.lanes.map((lane, index) => [lane.id, index]));
  for (const { span, row } of run.ordered) {
    const duration = Object.hasOwn(edits.durations, span.id) ? edits.durations[span.id] : undefined;
    const lane = Object.hasOwn(edits.lanes, span.id) ? edits.lanes[span.id] : undefined;
    const nextRow = lane === undefined ? row : (rows.get(lane) ?? row);
    const nextDuration = duration === undefined ? span.duration : Math.max(1, duration);
    if (nextDuration !== span.duration || nextRow !== row) {
      result.set(span.id, { duration: nextDuration, row: nextRow });
    }
  }
  return result;
}
