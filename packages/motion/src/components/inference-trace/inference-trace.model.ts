import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  InferenceTraceLabels,
  InferenceTraceStep,
  InferenceTraceStepKind,
  InferenceTraceStepState,
} from "./inference-trace.types.js";

export interface AxisTick {
  ms: number;
  label: string;
  pct: number;
}

export interface ComputedStep {
  step: InferenceTraceStep;
  kind: InferenceTraceStepKind;
  state: InferenceTraceStepState;
  elapsedMs: number;
  leftPct: number;
  widthPct: number;
}

export interface InferenceTraceComputed {
  axisSpan: number;
  ticks: AxisTick[];
  steps: ComputedStep[];
  totalEnd: number;
  effectiveNow: number;
  done: boolean;
  badgeMs: number;
  firstTokenPct: number | null;
  firstTokenReached: boolean;
}

const NICE_TICK_STEPS = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 15000, 30000];

export function formatTraceDuration(ms: number): string {
  const safe = Math.max(0, ms);
  if (safe < 1000) return `${Math.round(safe)} ms`;
  return `${(safe / 1000).toFixed(2)} s`;
}

export function formatAxisTick(ms: number): string {
  if (ms === 0) return "0";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const sec = ms / 1000;
  return Number.isInteger(sec) ? `${sec} s` : `${sec.toFixed(1)} s`;
}

export const DEFAULT_INFERENCE_TRACE_LABELS: InferenceTraceLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无推理轨迹",
  title: "推理轨迹",
  done: "已完成",
  running: "生成中",
  firstToken: "首字延迟",
  tokens: "输出 Token",
  speed: (value) => `${value} tok/s`,
};

/** 默认数值格式：千分位分组并固定小数位，可经 formatValue 覆盖 */
export function formatTraceValue(value: number, decimals = 0): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.max(0, value));
}

function pickTickInterval(targetMax: number): number {
  const raw = Math.max(1, targetMax) / 3;
  for (const candidate of NICE_TICK_STEPS) {
    if (candidate >= raw) return candidate;
  }
  return Math.ceil(raw / 10000) * 10000;
}

export function computeAxisMetrics(
  steps: readonly InferenceTraceStep[],
  span?: number,
  firstToken?: number,
): { axisSpan: number; ticks: AxisTick[] } {
  const dataMax = Math.max(
    100,
    firstToken ?? 0,
    ...steps.map((step) => Math.max(step.start, step.end)),
  );
  const interval = pickTickInterval(span && span > 0 ? span : dataMax);
  const axisSpan =
    span && span > 0 ? span : Math.max(interval, Math.ceil(dataMax / interval) * interval);

  const ticks: AxisTick[] = [];
  const stepSize = pickTickInterval(axisSpan);
  for (let ms = 0; ms < axisSpan; ms += stepSize) {
    ticks.push({ ms, label: formatAxisTick(ms), pct: (ms / axisSpan) * 100 });
  }
  const last = ticks.at(-1);
  if (!last || last.ms < axisSpan) {
    ticks.push({ ms: axisSpan, label: formatAxisTick(axisSpan), pct: 100 });
  }
  return { axisSpan, ticks };
}

function computeStepItem(step: InferenceTraceStep, now: number, axisSpan: number): ComputedStep {
  const kind: InferenceTraceStepKind = step.kind ?? "other";
  const safeStart = Math.max(0, step.start);
  const safeEnd = Math.max(safeStart, step.end);
  let state: InferenceTraceStepState = "done";
  if (now < safeStart) state = "waiting";
  else if (now < safeEnd) state = "running";

  const reachedEnd = Math.min(now, safeEnd);
  const elapsedMs = state === "waiting" ? 0 : Math.max(0, reachedEnd - safeStart);
  const leftPct = Math.min(100, (safeStart / axisSpan) * 100);
  const widthPct = state === "waiting" ? 0 : Math.min(100 - leftPct, (elapsedMs / axisSpan) * 100);

  return { step, kind, state, elapsedMs, leftPct, widthPct };
}

export function buildInferenceTraceModel(params: {
  steps: readonly InferenceTraceStep[];
  now?: number;
  span?: number;
  firstToken?: number;
}): InferenceTraceComputed {
  const { steps, now, span, firstToken } = params;
  const totalEnd = steps.reduce((acc, s) => Math.max(acc, s.end), 0);
  const effectiveNow = now ?? totalEnd;
  const done = steps.length > 0 && effectiveNow >= totalEnd;
  const badgeMs = done ? totalEnd : Math.max(0, effectiveNow);
  const { axisSpan, ticks } = computeAxisMetrics(steps, span, firstToken);
  const computedSteps = steps.map((step) => computeStepItem(step, effectiveNow, axisSpan));
  const firstTokenPct =
    firstToken !== undefined && firstToken >= 0
      ? Math.min(100, (firstToken / axisSpan) * 100)
      : null;
  const firstTokenReached = firstToken !== undefined && effectiveNow >= firstToken;

  return {
    axisSpan,
    ticks,
    steps: computedSteps,
    totalEnd,
    effectiveNow,
    done,
    badgeMs,
    firstTokenPct,
    firstTokenReached,
  };
}
