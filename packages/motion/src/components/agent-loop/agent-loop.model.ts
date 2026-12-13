import type { LoopBack, LoopStep, LoopStatus } from "./agent-loop.types.js";

const statusOrder: LoopStatus[] = ["failed", "running", "done", "queued"];
const exactTokens = new Intl.NumberFormat("en-US");

export function loopTime(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "";
  if (ms < 60_000) return Math.round(ms / 1000) + "s";
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return minutes + "m " + String(seconds).padStart(2, "0") + "s";
}

export function loopTokens(tokens: number | undefined): string {
  if (tokens === undefined || !Number.isFinite(tokens) || tokens <= 0) return "";
  if (tokens < 1000) return String(Math.round(tokens));
  if (tokens < 1_000_000) return trim(tokens / 1000) + "K";
  return trim(tokens / 1_000_000) + "M";
}

export function loopTokensExact(tokens: number | undefined): string {
  if (tokens === undefined || !Number.isFinite(tokens) || tokens <= 0) return "";
  return exactTokens.format(Math.round(tokens));
}

function trim(value: number): string {
  if (value >= 10) return String(Math.round(value));
  return String(Math.round(value * 10) / 10);
}

export function loopTotals(steps: LoopStep[]): { time: number; tokens: number } {
  return steps.reduce(
    (sum, step) => ({ time: sum.time + (step.time ?? 0), tokens: sum.tokens + (step.tokens ?? 0) }),
    { time: 0, tokens: 0 },
  );
}

export function loopRunStatus(steps: LoopStep[]): LoopStatus {
  if (steps.length > 0 && steps.every((step) => step.status === "done")) return "done";
  return statusOrder.find((status) => steps.some((step) => step.status === status)) ?? "queued";
}

export function loopRunningStep(steps: LoopStep[]): LoopStep | undefined {
  return steps.find((step) => step.status === "running");
}

export function loopSummary(steps: LoopStep[]) {
  return {
    totals: loopTotals(steps),
    status: loopRunStatus(steps),
    running: loopRunningStep(steps),
  };
}

export function loopId(loop: LoopBack): string {
  return loop.id ?? loop.from + ">" + loop.to;
}

export function loopCount(loop: LoopBack): number {
  return loop.count ?? 1;
}

export function validLoops(steps: LoopStep[], loops: LoopBack[]): LoopBack[] {
  const index = new Map(steps.map((step, at) => [step.id, at]));
  const seen = new Set<string>();
  return loops.filter((loop) => {
    const from = index.get(loop.from);
    const to = index.get(loop.to);
    if (from === undefined || to === undefined || to > from) return false;
    const id = loopId(loop);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

export function loopIteration(loops: LoopBack[]): number {
  return 1 + loops.reduce((sum, loop) => sum + loopCount(loop), 0);
}

export function loopRoute(steps: LoopStep[], loop: LoopBack): string {
  const from = steps.find((step) => step.id === loop.from)?.label ?? loop.from;
  const to = steps.find((step) => step.id === loop.to)?.label ?? loop.to;
  return from + " 回到 " + to;
}

export function loopArrowRoute(steps: LoopStep[], loop: LoopBack): string {
  const from = steps.find((step) => step.id === loop.from)?.label ?? loop.from;
  const to = steps.find((step) => step.id === loop.to)?.label ?? loop.to;
  return from + " → " + to;
}

export function loopStatusText(status: LoopStatus): string {
  return { queued: "排队中", running: "运行中", done: "已完成", failed: "失败" }[status];
}

export function loopStepExtra(step: LoopStep, at: number, total: number, runs: number): string {
  return [
    "第 " + (at + 1) + " / " + total + " 步",
    loopStatusText(step.status),
    step.model,
    step.time ? loopTime(step.time) : undefined,
    runs > 0 ? "执行 " + runs + " 次" : undefined,
  ]
    .filter(Boolean)
    .join("，");
}
