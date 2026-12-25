import type { ComponentProps } from "react";
import type {
  MultiAgentBadgeMark,
  MultiAgentIdentity,
  MultiAgentRunData,
  MultiAgentRunGroup,
  MultiAgentRunLabels,
  MultiAgentRunMetrics,
  MultiAgentRunProps,
  MultiAgentRunStat,
  MultiAgentRunState,
  MultiAgentSubagentState,
} from "./multi-agent-run.types.js";

export const MAR_DEFAULT_HEIGHT = 336;
export const MAR_MIN_HEIGHT = 120;
export const MAR_BOTTOM_TOLERANCE = 12;

export const DEFAULT_MULTI_AGENT_RUN_LABELS: MultiAgentRunLabels = {
  loading: "加载中",
  empty: "暂无执行任务",
  error: "多智能体执行记录加载失败",
  retry: "重试",
  emptyAgentsSummary: "暂无智能体",
  agentsSummary: (leadCount: number, subagentCount: number) =>
    `${leadCount} 个主智能体 · ${subagentCount} 个子智能体`,
  planning: "拆解任务中",
  planningDetail: "正在分析目标并编排主智能体与专员队列",
  runningCount: (count: number) => `${count} 个执行中`,
  done: "已完成",
  stopped: "已停止",
  leadSubagents: (leadName: string, count: number) => `${leadName} 带领 ${count} 个子智能体`,
  elapsedLabel: "耗时",
  stop: "停止",
  restart: "重新运行",
  jumpToLatest: "跳转至最新进展",
  regionLabel: (goal: string) => `${goal} 多智能体执行面板`,
  listLabel: "多智能体执行列表",
  toggleGroup: (title: string, expanded: boolean) =>
    `${expanded ? "折叠" : "展开"} ${title} 子智能体列表`,
};

const MAR_MARK_POOL: readonly MultiAgentBadgeMark[] = [
  "prism",
  "grid",
  "orbit",
  "spark",
  "compass",
  "hex",
  "layers",
  "pulse",
];

const MAR_COLOR_POOL: readonly string[] = [
  "var(--ui-palette-blue)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-orange)",
  "var(--ui-palette-green)",
  "var(--ui-palette-cyan)",
  "var(--ui-palette-pink)",
  "var(--ui-palette-amber)",
];

const marHashSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

export const resolveAgentMark = (agent: MultiAgentIdentity): MultiAgentBadgeMark => {
  if (agent.mark) return agent.mark;
  const seed = marHashSeed(agent.id ?? agent.name);
  return MAR_MARK_POOL[seed % MAR_MARK_POOL.length] ?? "prism";
};

export const resolveAgentColor = (agent: MultiAgentIdentity): string => {
  if (agent.color) return agent.color;
  const seed = marHashSeed(agent.id ?? agent.name);
  return MAR_COLOR_POOL[seed % MAR_COLOR_POOL.length] ?? "var(--ui-palette-blue)";
};

export const clampRunHeight = (height?: number): number => {
  if (typeof height !== "number" || !Number.isFinite(height)) return MAR_DEFAULT_HEIGHT;
  return Math.max(MAR_MIN_HEIGHT, Math.round(height));
};

export const resolveSubagentState = (
  subState: MultiAgentSubagentState,
  runState: MultiAgentRunState,
): MultiAgentSubagentState => {
  if (runState === "stopped" && (subState === "working" || subState === "queued")) {
    return "stopped";
  }
  return subState;
};

export const countGroupSubagents = (
  group: MultiAgentRunGroup,
  runState: MultiAgentRunState,
): { workingCount: number; allDone: boolean } => {
  let workingCount = 0;
  let doneCount = 0;
  for (const sub of group.subagents) {
    const eff = resolveSubagentState(sub.state, runState);
    if (eff === "working") workingCount += 1;
    if (eff === "done") doneCount += 1;
  }
  return {
    workingCount,
    allDone: group.subagents.length > 0 && doneCount === group.subagents.length,
  };
};

const inferRunState = (
  runs: readonly MultiAgentRunGroup[],
  explicitState?: MultiAgentRunState,
): MultiAgentRunState => {
  if (explicitState) return explicitState;
  if (runs.length === 0) return "running";
  let hasActive = false;
  let hasStopped = false;
  for (const group of runs) {
    for (const sub of group.subagents) {
      if (sub.state === "working" || sub.state === "queued") hasActive = true;
      if (sub.state === "stopped") hasStopped = true;
    }
  }
  if (hasActive) return "running";
  return hasStopped ? "stopped" : "done";
};

const resolvePillInfo = (
  runState: MultiAgentRunState,
  leadCount: number,
  workingCount: number,
  labels: MultiAgentRunLabels,
): Pick<MultiAgentRunMetrics, "pillState" | "pillLabel"> => {
  if (runState === "stopped") return { pillState: "stopped", pillLabel: labels.stopped };
  if (runState === "done") return { pillState: "done", pillLabel: labels.done };
  if (leadCount === 0) return { pillState: "planning", pillLabel: labels.planning };
  const activeCount = workingCount > 0 ? workingCount : leadCount;
  return { pillState: "running", pillLabel: labels.runningCount(activeCount) };
};

export const computeRunMetrics = (
  data: MultiAgentRunData,
  labels: MultiAgentRunLabels,
): MultiAgentRunMetrics => {
  const leadCount = data.runs.length;
  const runState = inferRunState(data.runs, data.state);
  let subagentCount = 0;
  let workingCount = 0;

  for (const group of data.runs) {
    subagentCount += group.subagents.length;
    workingCount += countGroupSubagents(group, runState).workingCount;
  }

  const pill = resolvePillInfo(runState, leadCount, workingCount, labels);
  return {
    leadCount,
    subagentCount,
    workingCount: runState === "running" ? workingCount : 0,
    runState,
    ...pill,
  };
};

export interface MultiAgentRunDirectInputs {
  goal?: string;
  runs?: readonly MultiAgentRunGroup[];
  state?: MultiAgentRunState;
  elapsed?: string;
  stats?: readonly MultiAgentRunStat[];
}

const EMPTY_RUN_DATA: MultiAgentRunData = { goal: "", runs: [] };

const hasDirectRunInput = (direct: MultiAgentRunDirectInputs): boolean =>
  Object.values(direct).some((value) => value !== undefined);

export const resolveMultiAgentRunData = (
  direct: MultiAgentRunDirectInputs,
  adapted: MultiAgentRunData | undefined,
): MultiAgentRunData | undefined => {
  if (!adapted && !hasDirectRunInput(direct)) return undefined;
  const base = adapted ?? EMPTY_RUN_DATA;
  return {
    goal: direct.goal ?? base.goal,
    runs: direct.runs ?? base.runs,
    state: direct.state ?? base.state,
    elapsed: direct.elapsed ?? base.elapsed,
    stats: direct.stats ?? base.stats,
  };
};

export const buildFooterStats = (
  data: MultiAgentRunData,
  labels: MultiAgentRunLabels,
): readonly MultiAgentRunStat[] => {
  const list: MultiAgentRunStat[] = [];
  if (data.elapsed !== undefined && data.elapsed.trim().length > 0) {
    list.push({
      id: "elapsed",
      label: labels.elapsedLabel,
      value: data.elapsed.trim(),
      icon: "clock",
    });
  }
  if (data.stats) {
    for (const item of data.stats) {
      list.push(item);
    }
  }
  return list;
};

export const omitMultiAgentRunProps = (
  props: MultiAgentRunProps<unknown>,
): ComponentProps<"div"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    goal: _g,
    runs: _rn,
    state: _s,
    elapsed: _el,
    stats: _sts,
    surface: _sf,
    height: _h,
    onStop: _ost,
    onRestart: _ors,
    labels: _lbs,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
