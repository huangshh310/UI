import { BLOCK_GAP, RULER_WIDTH } from "./agent-circuit.geometry.js";
import type {
  AgentCircuitData,
  AgentCircuitLabels,
  AgentCircuitRunPhase,
  AgentCircuitStep,
  AgentCircuitTool,
} from "./agent-circuit.types.js";
import { DEFAULT_TOOL_COLORS } from "./agent-circuit.variants.js";

export const DEFAULT_AGENT_CIRCUIT_LABELS: AgentCircuitLabels = {
  title: "智能体调用电路",
  loading: "正在加载调用电路",
  empty: "暂无智能体运行记录",
  error: "调用电路加载失败",
  retry: "重试",
  ready: "就绪",
  thinking: "思考中",
  calling: (toolName) => `调用 ${toolName}`,
  retrying: (toolName, attempt, total) => `重试 ${toolName} · ${attempt}/${total}`,
  waitingPerson: (personName) => `等待 ${personName}`,
  done: "已完成",
  stopped: "已中止",
  retryRun: "重试运行",
  startedFrom: (time) => `始于 ${time}`,
  callsSummary: (count, total) => `${count} 次 · ${total}`,
  stepProgress: (completed, total) => `已完成 ${completed}/${total} 次调用`,
  callAriaLabel: (toolName, latency, kind) => {
    const label = kind === "fail" ? "失败" : kind === "write" ? "写入" : "读取";
    return `${toolName} ${label}调用，耗时 ${latency}`;
  },
};

export interface ScheduledStep {
  index: number;
  id: string;
  step: AgentCircuitStep;
  preCompleted: boolean;
  thinkStart: number;
  callStart: number;
  callEnd: number;
  retryAttempt: number;
  retryTotal: number;
}

export interface CircuitCallBlock {
  stepId: string;
  stepIndex: number;
  step: AgentCircuitStep;
  x: number;
  width: number;
  running: boolean;
  write: boolean;
  fail: boolean;
  showLabel: boolean;
}

export interface ComputedToolView {
  tool: AgentCircuitTool;
  color: string;
  calls: CircuitCallBlock[];
  totalLatency: number;
  active: boolean;
  failed: boolean;
  activeArg?: string;
}

export interface ComputedCircuitState {
  phase: AgentCircuitRunPhase;
  activeStep: ScheduledStep | null;
  activeToolId: string | null;
  completedCount: number;
  totalSteps: number;
  elapsedLatency: number;
  tools: ComputedToolView[];
  totalDurationMs: number;
  checkpoints: number[];
}

function defaultStepDuration(step: AgentCircuitStep): number {
  if (typeof step.duration === "number" && step.duration > 0) return step.duration;
  const log = Math.log10(Math.max(10, step.latency));
  return Math.round(360 + Math.min(3, Math.max(0, log - 1)) * 110);
}

function isSameToolFailure(steps: AgentCircuitStep[], index: number, toolId: string): boolean {
  const step = steps[index];
  return Boolean(step && step.tool === toolId && step.fail);
}

function computeRetryInfo(
  steps: AgentCircuitStep[],
  index: number,
): { attempt: number; total: number } {
  const current = steps[index];
  if (!current) return { attempt: 0, total: 0 };
  const followsFailure = isSameToolFailure(steps, index - 1, current.tool);
  if (!current.fail && !followsFailure) return { attempt: 0, total: 0 };

  let start = index;
  while (isSameToolFailure(steps, start - 1, current.tool)) start -= 1;
  let end = index;
  while (isSameToolFailure(steps, end + 1, current.tool)) end += 1;

  const total = end - start + 1;
  return total > 1 ? { attempt: index - start + 1, total } : { attempt: 0, total: 0 };
}

function buildScheduledEntry(
  steps: AgentCircuitStep[],
  index: number,
  preCompleted: boolean,
  cursor: number,
): ScheduledStep {
  const step = steps[index]!;
  const id = step.id ?? `step-${index}`;
  const retry = computeRetryInfo(steps, index);
  if (preCompleted) {
    return {
      index,
      id,
      step,
      preCompleted: true,
      thinkStart: 0,
      callStart: 0,
      callEnd: 0,
      retryAttempt: retry.attempt,
      retryTotal: retry.total,
    };
  }
  const thinkMs = step.thinkingMs ?? 220;
  const callStart = cursor + thinkMs;
  const callEnd = callStart + defaultStepDuration(step);
  return {
    index,
    id,
    step,
    preCompleted: false,
    thinkStart: cursor,
    callStart,
    callEnd,
    retryAttempt: retry.attempt,
    retryTotal: retry.total,
  };
}

export function buildCircuitSchedule(
  steps: AgentCircuitStep[],
  from = 0,
): { scheduled: ScheduledStep[]; totalDurationMs: number; checkpoints: number[] } {
  const safeFrom = Math.max(0, Math.min(steps.length, Math.floor(from)));
  const scheduled: ScheduledStep[] = [];
  const checkpoints: number[] = [];
  let cursor = 0;

  for (let i = 0; i < steps.length; i += 1) {
    const entry = buildScheduledEntry(steps, i, i < safeFrom, cursor);
    scheduled.push(entry);
    if (!entry.preCompleted) {
      checkpoints.push(entry.callStart, entry.callEnd);
      cursor = entry.callEnd;
    }
  }

  return {
    scheduled,
    totalDurationMs: cursor,
    checkpoints,
  };
}

function rawBlockWidth(latency: number): number {
  const clamped = Math.max(5, latency);
  return Math.max(12, Math.min(72, Math.round(11 * Math.log10(clamped) + 2)));
}

function layoutToolBlocks(
  items: { scheduled: ScheduledStep; running: boolean }[],
): CircuitCallBlock[] {
  if (items.length === 0) return [];
  const raw = items.map((item) => rawBlockWidth(item.scheduled.step.latency));
  const available = RULER_WIDTH - Math.max(0, items.length - 1) * BLOCK_GAP;
  const sum = raw.reduce((acc, w) => acc + w, 0);
  const scale = sum > available ? available / sum : 1;

  let cursor = 0;
  return items.map((item, idx) => {
    const width = Math.max(8, Math.floor(raw[idx]! * scale));
    const block: CircuitCallBlock = {
      stepId: item.scheduled.id,
      stepIndex: item.scheduled.index,
      step: item.scheduled.step,
      x: cursor,
      width,
      running: item.running,
      write: Boolean(item.scheduled.step.write),
      fail: Boolean(item.scheduled.step.fail),
      showLabel: width >= 34,
    };
    cursor += width + BLOCK_GAP;
    return block;
  });
}

function resolveRunPhase(
  scheduled: ScheduledStep[],
  atMs: number | null,
  totalDurationMs: number,
): { phase: AgentCircuitRunPhase; activeStep: ScheduledStep | null } {
  if (scheduled.length === 0) return { phase: "done", activeStep: null };
  if (atMs === null) return { phase: "ready", activeStep: null };

  for (const item of scheduled) {
    if (item.preCompleted) continue;
    if (atMs < item.callStart) return { phase: "thinking", activeStep: item };
    if (atMs < item.callEnd) return { phase: "calling", activeStep: item };
  }
  const last = scheduled[scheduled.length - 1];
  const stopped = atMs >= totalDurationMs && Boolean(last?.step.fail);
  return { phase: stopped ? "stopped" : "done", activeStep: null };
}

function collectVisibleCalls(
  scheduled: ScheduledStep[],
  phase: AgentCircuitRunPhase,
  activeStep: ScheduledStep | null,
  atMs: number | null,
) {
  const byTool = new Map<string, { scheduled: ScheduledStep; running: boolean }[]>();
  let completedCount = 0;
  let elapsedLatency = 0;

  for (const item of scheduled) {
    const isDone = item.preCompleted || (atMs !== null && atMs >= item.callEnd);
    const isRunning = phase === "calling" && activeStep?.index === item.index;
    if (!isDone && !isRunning) continue;
    if (isDone) {
      completedCount += 1;
      elapsedLatency += Math.max(0, item.step.latency);
    }
    const list = byTool.get(item.step.tool) ?? [];
    list.push({ scheduled: item, running: isRunning });
    byTool.set(item.step.tool, list);
  }
  return { byTool, completedCount, elapsedLatency };
}

function buildToolView(
  tool: AgentCircuitTool,
  idx: number,
  entries: { scheduled: ScheduledStep; running: boolean }[],
  phase: AgentCircuitRunPhase,
  activeStep: ScheduledStep | null,
): ComputedToolView {
  const calls = layoutToolBlocks(entries);
  const totalLatency = entries.reduce((acc, e) => acc + Math.max(0, e.scheduled.step.latency), 0);
  const active = phase === "calling" && activeStep?.step.tool === tool.id;
  const lastEntry = entries[entries.length - 1];
  const failed = Boolean(lastEntry?.scheduled.step.fail) && !active;
  return {
    tool,
    color: tool.color ?? DEFAULT_TOOL_COLORS[idx % DEFAULT_TOOL_COLORS.length]!,
    calls,
    totalLatency,
    active,
    failed,
    activeArg: active ? activeStep?.step.arg : undefined,
  };
}

export function evaluateCircuitState(
  data: AgentCircuitData,
  from: number,
  atMs: number | null,
): ComputedCircuitState {
  const { scheduled, totalDurationMs, checkpoints } = buildCircuitSchedule(data.steps, from);
  const { phase, activeStep } = resolveRunPhase(scheduled, atMs, totalDurationMs);
  const { byTool, completedCount, elapsedLatency } = collectVisibleCalls(
    scheduled,
    phase,
    activeStep,
    atMs,
  );
  const tools = data.tools.map((tool, idx) =>
    buildToolView(tool, idx, byTool.get(tool.id) ?? [], phase, activeStep),
  );

  return {
    phase,
    activeStep,
    activeToolId: phase === "calling" ? (activeStep?.step.tool ?? null) : null,
    completedCount,
    totalSteps: scheduled.length,
    elapsedLatency,
    tools,
    totalDurationMs,
    checkpoints,
  };
}
