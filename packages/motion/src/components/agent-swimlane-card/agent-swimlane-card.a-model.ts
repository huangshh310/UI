import type {
  AgentSwimlaneCardData,
  AgentSwimlaneCardLabels,
  ComputedSwimlaneAgent,
  ComputedSwimlaneHandoff,
  ComputedSwimlaneStep,
  SwimlaneAgentStatus,
  SwimlaneComputedModel,
  SwimlaneDirectInputs,
  SwimlaneFactItem,
  SwimlanePriority,
  SwimlaneStep,
  SwimlaneViewCtx,
} from "./agent-swimlane-card.types.js";
import { SWL_AGENT_PALETTE, SWL_LAYOUT } from "./agent-swimlane-card.variants.js";

export const DEFAULT_SWIMLANE_LABELS: AgentSwimlaneCardLabels = {
  loading: "加载中",
  empty: "暂无任务泳道数据",
  error: "任务泳道加载失败",
  retry: "重试",
  priorityLabel: "优先级",
  runtimeLabel: "运行时长",
  handoffsLabel: "交接次数",
  stepsLabel: "完成步骤",
  priorityUrgent: "紧急",
  priorityHigh: "高",
  priorityMedium: "中",
  priorityLow: "低",
  expandLabel: "展开多泳道进度",
  collapseLabel: "折叠任务卡片",
  menuLabel: "更多操作",
  idleAgent: "待命中",
  completedSummary: "全部步骤已完成",
  progressAria: (percent) => `当前进度 ${percent}%`,
  foldedAriaSummary: (title, percent, activeSummary, runtime) =>
    `${title}，进度 ${percent}%，${activeSummary}，已运行 ${runtime}。展开多泳道进度`,
};

export const formatSwimlaneTime = (seconds: number): string => {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
};

/** 生成左右对称的 3×3 像素矩阵，确保各智能体图标具有稳定辨识度 */
export const buildSwimlanePixelGrid = (id: string): readonly boolean[] => {
  let seed = 2166136261;
  const text = id || "agent";
  for (let i = 0; i < text.length; i += 1) seed = Math.imul(seed ^ text.charCodeAt(i), 16777619);
  const u = seed >>> 0;
  const cells = Array.from({ length: 9 }, () => false);
  for (let r = 0; r < 3; r += 1) {
    const outer = Boolean((u >>> (r * 2)) & 1);
    cells[r * 3] = outer;
    cells[r * 3 + 2] = outer;
    cells[r * 3 + 1] = Boolean((u >>> (r * 2 + 1)) & 1);
  }
  cells[4] = true;
  if (cells.filter(Boolean).length < 4) {
    cells[0] = cells[2] = cells[7] = true;
  }
  return cells;
};

const buildOrthogonalPath = (x1: number, y1: number, x2: number, y2: number): string => {
  const dy = y2 - y1;
  if (Math.abs(dy) < 0.5) return `M ${x1} ${y1} L ${x2} ${y2}`;
  const sy = dy > 0 ? 1 : -1;
  const dx = x2 - x1;
  if (dx >= 4) {
    const mx = (x1 + x2) / 2;
    const r = Math.min(5, dx / 2, Math.abs(dy) / 2);
    return `M ${x1} ${y1} H ${mx - r} Q ${mx} ${y1} ${mx} ${y1 + sy * r} V ${y2 - sy * r} Q ${mx} ${y2} ${mx + r} ${y2} H ${x2}`;
  }
  const my = (y1 + y2) / 2;
  const [ox, ix, r] = [x1 + 6, x2 - 6, Math.min(4, Math.abs(dy) / 4)];
  return `M ${x1} ${y1} H ${ox - r} Q ${ox} ${y1} ${ox} ${y1 + sy * r} V ${my - sy * r} Q ${ox} ${my} ${ox - r} ${my} H ${ix + r} Q ${ix} ${my} ${ix} ${my + sy * r} V ${y2 - sy * r} Q ${ix} ${y2} ${ix + r} ${y2} H ${x2}`;
};

const buildComputedSteps = (
  steps: readonly SwimlaneStep[],
  agentMap: ReadonlyMap<string, { laneIndex: number; color: string }>,
  time: number,
): ComputedSwimlaneStep[] =>
  steps.map((step) => {
    const { laneIndex, color } = agentMap.get(step.agent) ?? {
      laneIndex: 0,
      color: SWL_AGENT_PALETTE[0],
    };
    const start = Math.max(0, step.start);
    const end = step.end !== undefined ? Math.max(start + 0.5, step.end) : start + 6;
    const x = SWL_LAYOUT.leftPad + start * SWL_LAYOUT.pxPerSec + SWL_LAYOUT.barInset;
    const planWidth = Math.max(12, (end - start) * SWL_LAYOUT.pxPerSec - SWL_LAYOUT.barInset * 2);
    const ratio = Math.max(0, Math.min(1, (time - start) / (end - start)));
    const state = time >= end ? "done" : time >= start ? "active" : "pending";
    const fromIds = !step.from ? [] : typeof step.from === "string" ? [step.from] : [...step.from];
    const liveWidth = ratio > 0 ? Math.max(6, planWidth * ratio) : 0;
    return { ...step, start, end, laneIndex, color, fromIds, x, planWidth, liveWidth, state };
  });

const buildComputedHandoffs = (
  steps: readonly ComputedSwimlaneStep[],
  rowHeight: number,
  time: number,
): ComputedSwimlaneHandoff[] => {
  const byId = new Map(steps.map((s) => [s.id, s]));
  const result: ComputedSwimlaneHandoff[] = [];
  for (const target of steps) {
    for (const fromId of target.fromIds) {
      const src = byId.get(fromId);
      if (!src) continue;
      const [x1, y1] = [src.x + src.planWidth, src.laneIndex * rowHeight + rowHeight / 2];
      const [x2, y2] = [target.x, target.laneIndex * rowHeight + rowHeight / 2];
      result.push({
        id: `${src.id}->${target.id}`,
        path: buildOrthogonalPath(x1, y1, x2, y2),
        x1,
        y1,
        x2,
        y2,
        triggered: time >= target.start,
      });
    }
  }
  return result;
};

const computeAgentStatus = (
  agentId: string,
  steps: readonly ComputedSwimlaneStep[],
): SwimlaneAgentStatus => {
  const owned = steps.filter((s) => s.agent === agentId);
  if (owned.some((s) => s.state === "active")) return "working";
  return owned.some((s) => s.state === "done") ? "done" : "idle";
};

const computeStepProgress = (
  steps: readonly ComputedSwimlaneStep[],
  clampedTime: number,
  totalDuration: number,
): number => {
  let covered = 0;
  let spanSum = 0;
  for (const s of steps) {
    const dur = Math.max(0.001, s.end - s.start);
    spanSum += dur;
    covered += Math.max(0, Math.min(dur, clampedTime - s.start));
  }
  return spanSum > 0 ? Math.min(1, covered / spanSum) : Math.min(1, clampedTime / totalDuration);
};

export const resolveSwimlaneDuration = (data: AgentSwimlaneCardData | undefined): number => {
  if (!data) return 1;
  if (data.duration !== undefined) return Math.max(1, data.duration);
  return Math.max(
    1,
    data.steps.reduce((max, s) => Math.max(max, s.end ?? s.start + 6), 1),
  );
};

const buildWindowMetrics = (totalDuration: number, clampedTime: number, windowSpan: number) => {
  const maxTick = Math.max(35, Math.ceil(totalDuration / 5) * 5);
  const span = Math.max(10, windowSpan);
  const maxScroll = Math.max(0, totalDuration - span + 3);
  const scrollSec = Math.max(0, Math.min(maxScroll, clampedTime - span / 2));
  return {
    ticks: Array.from({ length: Math.floor(maxTick / 5) + 1 }, (_, i) => i * 5),
    scrollX: scrollSec * SWL_LAYOUT.pxPerSec,
    nowX: SWL_LAYOUT.leftPad + clampedTime * SWL_LAYOUT.pxPerSec,
    trackWidth: SWL_LAYOUT.leftPad * 2 + maxTick * SWL_LAYOUT.pxPerSec + 24,
  };
};

export const computeSwimlaneModel = (
  data: AgentSwimlaneCardData,
  time: number,
  windowSpan: number,
): SwimlaneComputedModel => {
  const agentMap = new Map(
    data.agents.map((a, i) => [
      a.id,
      { laneIndex: i, color: a.color ?? SWL_AGENT_PALETTE[i % SWL_AGENT_PALETTE.length]! },
    ]),
  );
  const totalDuration = resolveSwimlaneDuration(data);
  const clampedTime = Math.max(0, Math.min(totalDuration, Number.isFinite(time) ? time : 0));
  const rowHeight = Math.floor(SWL_LAYOUT.lanesBodyH / Math.max(1, data.agents.length));
  const steps = buildComputedSteps(data.steps, agentMap, clampedTime);
  const agents: ComputedSwimlaneAgent[] = data.agents.map((a, i) => ({
    id: a.id,
    name: a.name,
    color: agentMap.get(a.id)!.color,
    laneIndex: i,
    status: computeAgentStatus(a.id, steps),
  }));
  const handoffs = buildComputedHandoffs(steps, rowHeight, clampedTime);
  const progress = computeStepProgress(steps, clampedTime, totalDuration);
  const stepsDone = steps.filter((s) => s.state === "done").length;
  const activeStep = steps.find((s) => s.state === "active");
  return {
    agents,
    steps,
    handoffs,
    rowHeight,
    totalDuration,
    clampedTime,
    progress,
    percent: Math.round(progress * 100),
    stepsDone,
    stepsTotal: steps.length,
    handoffsDone: handoffs.filter((e) => e.triggered).length,
    handoffsTotal: handoffs.length,
    activeAgent: activeStep ? agents.find((a) => a.id === activeStep.agent) : undefined,
    allDone: steps.length > 0 && stepsDone === steps.length,
    ...buildWindowMetrics(totalDuration, clampedTime, windowSpan),
  };
};

export const buildSwimlaneFacts = ({
  data,
  model,
  labels,
}: SwimlaneViewCtx): SwimlaneFactItem[] => {
  const p: SwimlanePriority = data.priority ?? "medium";
  const pText: Record<SwimlanePriority, string> = {
    urgent: labels.priorityUrgent,
    high: labels.priorityHigh,
    medium: labels.priorityMedium,
    low: labels.priorityLow,
  };
  return [
    { kind: "priority", label: labels.priorityLabel, value: pText[p] },
    { kind: "runtime", label: labels.runtimeLabel, value: formatSwimlaneTime(model.clampedTime) },
    {
      kind: "handoffs",
      label: labels.handoffsLabel,
      value: `${model.handoffsDone}/${model.handoffsTotal}`,
    },
    { kind: "steps", label: labels.stepsLabel, value: `${model.stepsDone}/${model.stepsTotal}` },
  ];
};

export const resolveFoldedSummary = ({ data, model, labels }: SwimlaneViewCtx) => {
  const accent = data.accentColor ?? model.agents[0]?.color ?? "#0190fe";
  const runtime = formatSwimlaneTime(model.clampedTime);
  const badge = model.activeAgent ?? model.agents[0];
  const isLive = Boolean(model.activeAgent);
  const activeText = model.allDone
    ? labels.completedSummary
    : (model.activeAgent?.name ?? labels.idleAgent);
  return {
    accent,
    runtime,
    badge,
    isLive,
    activeText,
    ariaLabel: labels.foldedAriaSummary(data.title, model.percent, activeText, runtime),
  };
};

export const resolveSwimlaneData = (
  direct: SwimlaneDirectInputs,
  adapted: AgentSwimlaneCardData | undefined,
): AgentSwimlaneCardData | undefined => {
  const merged: Partial<AgentSwimlaneCardData> = { ...adapted };
  for (const [key, value] of Object.entries(direct)) {
    if (value !== undefined) (merged as Record<string, unknown>)[key] = value;
  }
  if (!merged.agents?.length || !merged.steps) return undefined;
  return {
    ...merged,
    title: merged.title ?? "",
    priority: merged.priority ?? "medium",
    agents: merged.agents,
    steps: merged.steps,
  };
};
