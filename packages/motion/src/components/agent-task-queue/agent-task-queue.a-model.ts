import type { ComponentProps } from "react";
import type {
  AgentTaskQueueData,
  AgentTaskQueueLabels,
  AgentTaskQueueProps,
  TaskQueueAgent,
  TaskQueueCardMotion,
  TaskQueueJob,
} from "./agent-task-queue.types.js";

export const ATQ_CARD_HEIGHT = 108;
export const ATQ_CARD_GAP = 8;
export const ATQ_STACK_STEP = 12;
export const ATQ_STACK_VISIBLE = 3;

export const DEFAULT_AGENT_TASK_QUEUE_LABELS: AgentTaskQueueLabels = {
  loading: "加载中",
  empty: "暂无排队任务",
  error: "任务队列加载失败",
  retry: "重试",
  defaultAgentName: "流光助手",
  waitingSuffix: "等待中",
  showAll: "展开全部",
  collapseStack: "收起叠卡",
  expandStage: "展开任务队列",
  workingNow: "执行中",
  completed: "已完成",
  upNext: "下一项",
  queuedAt: (rank: number) => `排队中 · #${rank}`,
  prioritize: "优先执行",
  remove: "移除",
  doneTodaySuffix: "今日完成",
  serialExecution: "串行逐项执行",
  pausedWhileBrowsing: "浏览时已暂停",
  queueRegionLabel: (agentName: string) => `${agentName}任务队列`,
  taskListLabel: "智能体任务列表",
  durationAria: (text: string) => `耗时 ${text}`,
  toolsAria: (count: number) => `调用 ${count} 个工具`,
};

const hashSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** 基于智能体标识生成左右对称的确定性 3×3 像素矩阵 */
export const buildTaskQueuePixelGrid = (seedKey: string): readonly boolean[] => {
  const seed = hashSeed(seedKey || "agent-task-queue");
  const cells = Array.from({ length: 9 }, () => false);

  for (let row = 0; row < 3; row += 1) {
    const outerOn = Boolean((seed >>> (row * 2)) & 1);
    const centerOn = Boolean((seed >>> (row * 2 + 1)) & 1);
    cells[row * 3] = outerOn;
    cells[row * 3 + 2] = outerOn;
    cells[row * 3 + 1] = centerOn;
  }

  cells[4] = true;
  if (cells.filter(Boolean).length < 4) {
    cells[0] = true;
    cells[2] = true;
    cells[7] = true;
  }
  return cells;
};

export const clampTaskProgress = (progress?: number): number | undefined => {
  if (typeof progress !== "number" || !Number.isFinite(progress)) return undefined;
  return Math.min(1, Math.max(0, progress));
};

export const formatTaskDuration = (job: TaskQueueJob, isActive: boolean): string => {
  if (job.durationLabel && job.durationLabel.trim().length > 0) {
    return job.durationLabel.trim();
  }
  if (typeof job.durationSec !== "number" || !Number.isFinite(job.durationSec)) {
    return "";
  }
  const sec = Math.max(0, Math.round(job.durationSec));
  const prefix = isActive ? "" : "~";
  if (sec < 60) return `${prefix}${sec}s`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return rem === 0 ? `${prefix}${mins}m` : `${prefix}${mins}m ${rem}s`;
};

export const computeStageHeight = (jobCount: number, isOpen: boolean): number => {
  if (jobCount <= 0) return 0;
  if (isOpen) {
    return jobCount * ATQ_CARD_HEIGHT + (jobCount - 1) * ATQ_CARD_GAP;
  }
  const layers = Math.min(jobCount - 1, ATQ_STACK_VISIBLE - 1);
  return ATQ_CARD_HEIGHT + layers * ATQ_STACK_STEP;
};

const STACK_LAYERS: readonly TaskQueueCardMotion[] = [
  { y: 0, scale: 1, opacity: 1, zIndex: 3, hiddenInStack: false },
  { y: 12, scale: 0.96, opacity: 0.85, zIndex: 2, hiddenInStack: true },
  { y: 24, scale: 0.92, opacity: 0.6, zIndex: 1, hiddenInStack: true },
];

const STACK_HIDDEN_LAYER: TaskQueueCardMotion = {
  y: 24,
  scale: 0.88,
  opacity: 0,
  zIndex: 0,
  hiddenInStack: true,
};

export const computeCardMotion = (
  index: number,
  total: number,
  isOpen: boolean,
): TaskQueueCardMotion => {
  if (isOpen) {
    return {
      y: index * (ATQ_CARD_HEIGHT + ATQ_CARD_GAP),
      scale: 1,
      opacity: 1,
      zIndex: Math.max(1, total - index),
      hiddenInStack: false,
    };
  }
  return STACK_LAYERS[index] ?? STACK_HIDDEN_LAYER;
};

export const prioritizeTaskJob = (jobs: readonly TaskQueueJob[], jobId: string): TaskQueueJob[] => {
  const index = jobs.findIndex((item) => item.id === jobId);
  const first = jobs[0];
  const target = jobs[index];
  if (index < 2 || !first || !target) return [...jobs];
  return [first, target, ...jobs.slice(1, index), ...jobs.slice(index + 1)];
};

export const removeTaskJob = (jobs: readonly TaskQueueJob[], jobId: string): TaskQueueJob[] =>
  jobs.filter((item) => item.id !== jobId);

export interface TaskQueueDirectInputs {
  agent?: TaskQueueAgent;
  jobs?: readonly TaskQueueJob[];
  completedToday?: number;
}

const hasDirectInput = (direct: TaskQueueDirectInputs): boolean =>
  direct.agent !== undefined || direct.jobs !== undefined || direct.completedToday !== undefined;

const EMPTY_QUEUE_DATA: AgentTaskQueueData = { jobs: [], completedToday: 0 };

export const resolveAgentTaskQueueData = (
  direct: TaskQueueDirectInputs,
  adapted: AgentTaskQueueData | undefined,
): AgentTaskQueueData | undefined => {
  if (!adapted && !hasDirectInput(direct)) return undefined;
  const base = adapted ?? EMPTY_QUEUE_DATA;
  return {
    agent: direct.agent ?? base.agent,
    jobs: direct.jobs ?? base.jobs,
    completedToday: direct.completedToday ?? base.completedToday ?? 0,
  };
};

export const omitAgentTaskQueueProps = (
  props: AgentTaskQueueProps<unknown>,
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
    agent: _ag,
    jobs: _j,
    completedToday: _ct,
    surface: _sf,
    open: _op,
    defaultOpen: _do,
    onOpenChange: _ooc,
    onJobsChange: _ojc,
    onHoldChange: _ohc,
    labels: _lbs,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
