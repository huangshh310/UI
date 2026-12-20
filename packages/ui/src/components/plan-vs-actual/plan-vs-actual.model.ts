/**
 * PlanVsActual 的排期推导、默认格式与默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { PlanVsActualItem, PlanVsActualLabels } from "./plan-vs-actual.types.js";

export const DEFAULT_PLAN_VS_ACTUAL_LABELS: PlanVsActualLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无步骤",
  title: "计划与实际",
  steps: "步骤",
  stepList: "执行步骤",
  time: "时间",
  cost: "费用",
  budget: (cost) => `预算 ${cost}`,
  onSchedule: "按计划",
  behind: (difference) => `+${difference} 落后`,
  ahead: (difference) => `−${difference} 提前`,
  planned: (time) => `计划 ${time}`,
  expected: (time) => `预计 ${time}`,
  actual: (time) => `实际 ${time}`,
  legendPlan: "计划",
  legendActual: "实际",
  legendOver: "超时",
  stepPlan: (time) => `计划耗时 ${time}`,
  stepWaiting: (time) => `等待中，预计 ${time} 开始`,
  stepRunning: (elapsed) => `运行中，已用 ${elapsed}`,
  stepDone: (elapsed) => `已完成，已用 ${elapsed}`,
  stepOver: (difference) => `超时 ${difference}`,
  stepAhead: (difference) => `提前 ${difference}`,
  stepCost: (cost) => `费用 ${cost}`,
  dependsOn: (titles) => `依赖 ${titles.join("、")}`,
  followedBy: (titles) => `后续 ${titles.join("、")}`,
  separator: "，",
};

export interface PlanRow {
  step: PlanVsActualItem;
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
function scheduleRow(step: PlanVsActualItem, now: number, byId: Map<string, PlanRow>): PlanRow {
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

export function buildSchedule(steps: readonly PlanVsActualItem[], now: number) {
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
  labels: PlanVsActualLabels;
}
