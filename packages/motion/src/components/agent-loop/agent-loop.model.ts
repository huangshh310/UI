import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AgentLoopLabels, LoopBack, LoopStatus, LoopStep } from "./agent-loop.types.js";

const statusOrder: LoopStatus[] = ["failed", "running", "done", "queued"];
const exactNumber = new Intl.NumberFormat();

export const DEFAULT_AGENT_LOOP_LABELS: AgentLoopLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "Agent loop",
  iteration: (count) => `Iteration ${count}`,
  tokens: (value) => `${value} tokens`,
  statusQueued: "排队中",
  statusRunning: "运行中",
  statusDone: "已完成",
  statusFailed: "失败",
  stepsRegion: "循环步骤",
  waitingSummary: "等待轮次",
  stepProgress: (label) => `${label} 进度`,
  stepPosition: (index, total) => `第 ${index} / ${total} 步`,
  stepRuns: (count) => `执行 ${count} 次`,
  loopRoute: (from, to) => `${from} 回到 ${to}`,
  loopCount: (count) => (count === 0 ? "未触发" : `${count} 次`),
  loopBadge: "回退",
  loopFallbackTitle: "回环",
  artifactsTitle: "产物",
  artifactScreenshot: "截图",
  artifactLog: "日志",
  artifactPending: "待处理",
  artifactPass: "通过",
  artifactFail: "失败",
  detailClose: "关闭详情",
  detailTitle: (name) => `${name} 详情`,
  metricTime: "耗时",
  metricTokens: "Token",
  metricRuns: "执行",
};

export function loopTime(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "";
  if (ms < 60_000) return `${Math.round(ms / 1000)}s`;
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

function trim(value: number): string {
  if (value >= 10) return String(Math.round(value));
  return String(Math.round(value * 10) / 10);
}

export function loopTokens(tokens: number | undefined): string {
  if (tokens === undefined || !Number.isFinite(tokens) || tokens <= 0) return "";
  if (tokens < 1000) return String(Math.round(tokens));
  if (tokens < 1_000_000) return `${trim(tokens / 1000)}K`;
  return `${trim(tokens / 1_000_000)}M`;
}

export function loopTokensExact(
  tokens: number | undefined,
  formatValue?: (value: number) => string,
): string {
  if (tokens === undefined || !Number.isFinite(tokens) || tokens <= 0) return "";
  const rounded = Math.round(tokens);
  return formatValue ? formatValue(rounded) : exactNumber.format(rounded);
}

export function loopTotals(steps: LoopStep[]): { time: number; tokens: number } {
  return steps.reduce(
    (sum, step) => ({
      time: sum.time + (step.time ?? 0),
      tokens: sum.tokens + (step.tokens ?? 0),
    }),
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
  return loop.id ?? `${loop.from}>${loop.to}`;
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

export function loopRoute(
  steps: LoopStep[],
  loop: LoopBack,
  labels: AgentLoopLabels = DEFAULT_AGENT_LOOP_LABELS,
): string {
  const from = steps.find((step) => step.id === loop.from)?.label ?? loop.from;
  const to = steps.find((step) => step.id === loop.to)?.label ?? loop.to;
  return labels.loopRoute(from, to);
}

export function loopArrowRoute(steps: LoopStep[], loop: LoopBack): string {
  const from = steps.find((step) => step.id === loop.from)?.label ?? loop.from;
  const to = steps.find((step) => step.id === loop.to)?.label ?? loop.to;
  return `${from} → ${to}`;
}

export function loopStatusText(
  status: LoopStatus,
  labels: AgentLoopLabels = DEFAULT_AGENT_LOOP_LABELS,
): string {
  return {
    queued: labels.statusQueued,
    running: labels.statusRunning,
    done: labels.statusDone,
    failed: labels.statusFailed,
  }[status];
}

export function loopStepExtra(
  step: LoopStep,
  at: number,
  total: number,
  runs: number,
  labels: AgentLoopLabels = DEFAULT_AGENT_LOOP_LABELS,
  formatTime: (ms: number) => string = loopTime,
): string {
  return [
    labels.stepPosition(at + 1, total),
    loopStatusText(step.status, labels),
    step.model,
    step.time ? formatTime(step.time) : undefined,
    runs > 0 ? labels.stepRuns(runs) : undefined,
  ]
    .filter(Boolean)
    .join("，");
}
