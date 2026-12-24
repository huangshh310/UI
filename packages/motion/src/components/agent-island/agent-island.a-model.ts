import type { ComponentProps } from "react";
import type {
  AgentIslandAriaParams,
  AgentIslandData,
  AgentIslandLabels,
  AgentIslandProps,
  IslandAgent,
  IslandStatus,
  IslandStep,
} from "./agent-island.types.js";

export const ISL_VISIBLE_ROWS = 3;

const formatCollapsedAria = (params: AgentIslandAriaParams): string => {
  const parts = [`${params.agentName}：${params.statusText}`];
  if (params.stepLabel && params.stepLabel !== params.statusText) {
    parts.push(params.stepLabel);
  }
  if (params.elapsedText) {
    parts.push(`耗时 ${params.elapsedText}`);
  }
  return `${parts.join("，")}。${params.expandAction}`;
};

export const DEFAULT_AGENT_ISLAND_LABELS: AgentIslandLabels = {
  loading: "加载中",
  empty: "暂无灵动岛任务数据",
  error: "智能体状态加载失败",
  retry: "重试",
  ready: "就绪",
  working: "工作中",
  paused: "已暂停",
  done: "已完成",
  noSteps: "暂无执行步骤",
  pause: "暂停",
  resume: "继续",
  stop: "停止",
  expandAction: "展开步骤控制面板",
  collapseAction: "收起步骤控制面板",
  defaultAgentName: "智能体",
  stepsListLabel: "最近执行步骤",
  collapsedAriaSummary: formatCollapsedAria,
};

const hashSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** 按智能体标识生成左右对称的确定性 3×3 像素矩阵 */
export const buildIslandPixelGrid = (seedKey: string): readonly boolean[] => {
  const seed = hashSeed(seedKey || "agent-island");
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

export const formatIslandElapsed = (elapsed?: number): string => {
  if (typeof elapsed !== "number" || !Number.isFinite(elapsed) || elapsed < 0) {
    return "";
  }
  const totalSeconds = Math.floor(elapsed);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

export const clampIslandProgress = (progress?: number): number | undefined => {
  if (typeof progress !== "number" || !Number.isFinite(progress)) return undefined;
  return Math.min(1, Math.max(0, progress));
};

export const resolveIslandStatus = (data: AgentIslandData): IslandStatus => {
  if (data.runStatus) return data.runStatus;
  return data.steps.length > 0 ? "working" : "idle";
};

export const resolveStatusWord = (status: IslandStatus, labels: AgentIslandLabels): string => {
  if (status === "working") return labels.working;
  if (status === "paused") return labels.paused;
  if (status === "done") return labels.done;
  return labels.ready;
};

const firstText = (...candidates: readonly string[]): string =>
  candidates.find((item) => item.length > 0) ?? "";

export const resolvePillHeadline = (
  data: AgentIslandData,
  runStatus: IslandStatus,
  labels: AgentIslandLabels,
): string => {
  const summary = data.summary ? data.summary.trim() : "";
  const lastStep = data.steps[data.steps.length - 1];
  const latestLabel = lastStep ? lastStep.label : "";
  if (runStatus === "done") return firstText(summary, latestLabel, labels.done);
  if (runStatus === "idle") return firstText(summary, labels.ready);
  return firstText(latestLabel, summary, labels.noSteps);
};

export type VisibleStepSlot =
  | { type: "step"; key: string; step: IslandStep; current: boolean; completed: boolean }
  | { type: "empty"; key: string }
  | { type: "spacer"; key: string };

/** 固定切片并补足 3 行，避免步骤条数变化时展开面板高度跳动 */
export const buildVisibleStepSlots = (
  steps: readonly IslandStep[],
  runStatus: IslandStatus,
): readonly VisibleStepSlot[] => {
  if (runStatus === "idle" || steps.length === 0) {
    return [
      { type: "empty", key: "empty-0" },
      { type: "spacer", key: "spacer-1" },
      { type: "spacer", key: "spacer-2" },
    ];
  }

  const recent = steps.slice(-ISL_VISIBLE_ROWS);
  const isLive = runStatus === "working" || runStatus === "paused";
  const slots: VisibleStepSlot[] = recent.map((step, idx) => {
    const isLast = idx === recent.length - 1;
    const current = isLive && isLast;
    return { type: "step", key: step.id, step, current, completed: !current };
  });

  while (slots.length < ISL_VISIBLE_ROWS) {
    slots.push({ type: "spacer", key: `spacer-${slots.length}` });
  }
  return slots;
};

export interface IslandDirectInputs {
  steps?: readonly IslandStep[];
  agent?: IslandAgent;
  runStatus?: IslandStatus;
  progress?: number;
  elapsed?: number;
  summary?: string;
}

const hasDirectInput = (direct: IslandDirectInputs): boolean =>
  Object.values(direct).some((value) => value !== undefined);

const pickDefined = <T>(primary: T | undefined, fallback: T | undefined): T | undefined =>
  primary !== undefined ? primary : fallback;

const EMPTY_ISLAND_DATA: AgentIslandData = { steps: [] };

export const resolveAgentIslandData = (
  direct: IslandDirectInputs,
  adapted: AgentIslandData | undefined,
): AgentIslandData | undefined => {
  if (!adapted && !hasDirectInput(direct)) return undefined;
  const base = adapted ?? EMPTY_ISLAND_DATA;
  return {
    steps: direct.steps ?? base.steps,
    agent: pickDefined(direct.agent, base.agent),
    runStatus: pickDefined(direct.runStatus, base.runStatus),
    progress: pickDefined(direct.progress, base.progress),
    elapsed: pickDefined(direct.elapsed, base.elapsed),
    summary: pickDefined(direct.summary, base.summary),
  };
};

export interface DerivedIslandDisplay {
  progress?: number;
  elapsedText: string;
  headline: string;
  agentName: string;
  statusWord: string;
  collapsedAria: string;
  liveText: string;
}

export const deriveIslandDisplay = (
  data: AgentIslandData,
  runStatus: IslandStatus,
  labels: AgentIslandLabels,
  labelOverride?: string,
): DerivedIslandDisplay => {
  const progress = clampIslandProgress(data.progress);
  const elapsedText = runStatus === "idle" ? "" : formatIslandElapsed(data.elapsed);
  const headline = resolvePillHeadline(data, runStatus, labels);
  const agentName = labelOverride ?? data.agent?.name ?? labels.defaultAgentName;
  const statusWord = resolveStatusWord(runStatus, labels);
  const collapsedAria = labels.collapsedAriaSummary({
    agentName,
    statusText: statusWord,
    stepLabel: headline,
    elapsedText,
    expandAction: labels.expandAction,
  });
  return {
    progress,
    elapsedText,
    headline,
    agentName,
    statusWord,
    collapsedAria,
    liveText: `${agentName}：${statusWord}，${headline}`,
  };
};

export const attachIslandDismissEvents = (
  getContainer: () => HTMLElement | null,
  onEscapeClose: () => void,
  onOutsideClose: () => void,
): (() => void) => {
  const onPointerDown = (event: PointerEvent) => {
    const root = getContainer();
    const target = event.target as Node | null;
    if (!root || !target || root.contains(target)) return;
    onOutsideClose();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    onEscapeClose();
  };
  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("keydown", onKeyDown);
  return () => {
    document.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("keydown", onKeyDown);
  };
};

export const omitAgentIslandProps = (props: AgentIslandProps<unknown>): ComponentProps<"div"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    steps: _steps,
    agent: _ag,
    runStatus: _rs,
    progress: _pg,
    elapsed: _el,
    summary: _sm,
    open: _op,
    defaultOpen: _do,
    onOpenChange: _ooc,
    onPauseChange: _opc,
    onStop: _os,
    label: _lbl,
    surface: _sf,
    labels: _lbs,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
