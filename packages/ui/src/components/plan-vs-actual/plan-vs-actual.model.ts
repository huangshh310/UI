import type { PlanStep } from "./plan-vs-actual.types.js";

export interface PlanRow {
  step: PlanStep;
  index: number;
  before: PlanRow[];
  after: PlanRow[];
  planStart: number;
  start: number;
  finish: number;
  elapsed: number;
  delta: number;
  state: "waiting" | "running" | "done";
}

export function planClock(ms: number) {
  if (ms > 0 && ms < 1_000) return `${Math.round(ms)}ms`;
  const seconds = Math.floor(ms / 1_000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function planDollars(usd: number) {
  return `$${usd.toFixed(usd > 0 && usd < 0.01 ? 3 : 2)}`;
}

export function planDifference(delta: number, formatTime: (ms: number) => string) {
  const ms = Math.abs(delta);
  if (formatTime !== planClock || ms < 1_000) return formatTime(ms);
  return `${Math.round(ms / 1_000)}s`;
}

// 计划沿依赖的计划终点排布，预测则沿真实或预计终点排布，二者互不覆盖。
function scheduleRow(step: PlanStep, now: number, byId: Map<string, PlanRow>): PlanRow {
  let planStart = 0;
  let ready = now;
  const before: PlanRow[] = [];
  for (const id of step.deps ?? []) {
    const previous = byId.get(id);
    if (!previous) continue;
    before.push(previous);
    planStart = Math.max(planStart, previous.planStart + previous.step.plan);
    ready = Math.max(ready, previous.finish);
  }
  const start = step.start ?? ready;
  const elapsed = Math.max(0, (step.end ?? now) - start);
  const finish = step.end ?? Math.max(now, start + step.plan);
  const delta = elapsed - step.plan;
  return {
    step,
    index: byId.size,
    before,
    after: [],
    planStart,
    start,
    finish,
    elapsed,
    delta: step.end === undefined ? Math.max(0, delta) : delta,
    state: step.start === undefined ? "waiting" : step.end === undefined ? "running" : "done",
  };
}

const tickIntervals = [
  1, 2, 5, 10, 20, 50, 100, 200, 500, 1_000, 2_000, 5_000, 10_000, 15_000, 20_000, 30_000, 60_000,
  120_000, 300_000, 600_000, 900_000, 1_800_000, 3_600_000,
];

function planAxis(span: number) {
  const target = span / 7;
  const interval =
    tickIntervals.find((ms) => ms >= target) ?? Math.ceil(target / 3_600_000) * 3_600_000;
  // 末端给时长及偏差值留出空间，刻度只在跨过完整间隔时移动。
  const count = Math.max(2, Math.ceil((span * 1.25) / interval));
  const range = count * interval;
  return {
    ticks: Array.from({ length: count - 1 }, (_, i) => (i + 1) * interval),
    percent: (ms: number) => `${(ms / range) * 100}%`,
    range,
  };
}

export function buildSchedule(steps: readonly PlanStep[], now: number) {
  const byId = new Map<string, PlanRow>();
  let plan = 0;
  let finish = 0;
  let done = true;
  let cost: number | undefined;
  let planCost: number | undefined;
  const rows = steps.map((step) => {
    const row = scheduleRow(step, now, byId);
    byId.set(step.id, row);
    for (const previous of row.before) previous.after.push(row);
    plan = Math.max(plan, row.planStart + step.plan);
    finish = Math.max(finish, row.finish);
    if (row.state !== "done") done = false;
    if (step.cost !== undefined) cost = (cost ?? 0) + step.cost;
    if (step.planCost !== undefined) planCost = (planCost ?? 0) + step.planCost;
    return row;
  });
  return {
    rows,
    byId,
    plan,
    finish,
    done,
    time: done ? finish : now,
    delta: finish - plan,
    cost,
    planCost,
    ...planAxis(Math.max(plan, finish)),
  };
}

export interface PlanDisplay {
  schedule: ReturnType<typeof buildSchedule>;
  formatTime: (ms: number) => string;
  formatCost: (usd: number) => string;
}
