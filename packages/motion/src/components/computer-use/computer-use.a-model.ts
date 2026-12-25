import type { ComponentProps } from "react";
import type {
  ComputerUseAgent,
  ComputerUseControl,
  ComputerUseCursor,
  ComputerUseData,
  ComputerUseLabels,
  ComputerUseProgress,
  ComputerUseProps,
  ComputerUseSessionStatus,
  ComputerUseStatusTone,
  ComputerUseStep,
} from "./computer-use.types.js";

export const DEFAULT_COMPUTER_USE_LABELS: ComputerUseLabels = {
  loading: "加载中",
  empty: "暂无浏览器智能体会话",
  error: "智能体控屏会话加载失败",
  retry: "重试",
  defaultAgentName: "浏览器智能体",
  defaultUrl: "app.studio.example/setup",
  statusRunning: "运行中",
  statusYou: "由你接管",
  statusDone: "已完成",
  statusFailed: "已停止",
  takeOver: "接管屏幕",
  handBack: "交还智能体",
  paused: "已暂停",
  allStepsDone: "全部步骤已完成",
  regionAria: (agentName: string) => `${agentName}控屏视口`,
  addressBarAria: "模拟浏览器地址栏",
  viewportAria: (url: string) => `正在浏览 ${url}`,
  stepProgressAria: (current: number, total: number) => `第 ${current} 步，共 ${total} 步`,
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
export const buildCpuPixelGrid = (seedKey: string): readonly boolean[] => {
  const seed = hashSeed(seedKey || "computer-use");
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

export const clampPercent = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
};

export const resolveCursorBadgeMaxWidth = (clampedX: number): string | undefined => {
  if (clampedX <= 52) return undefined;
  const remaining = Math.max(14, Math.round((96 - clampedX) * 10) / 10);
  return `max(56px, calc(${remaining}cqw - 14px))`;
};

export interface NormalizedStepProgress {
  current: number;
  total: number;
  ratio: number;
}

export const normalizeStepProgress = (
  progress: ComputerUseProgress | undefined,
  sessionStatus: ComputerUseSessionStatus,
): NormalizedStepProgress => {
  const rawTotal = progress?.total ?? 0;
  const total = Number.isFinite(rawTotal) ? Math.max(0, Math.floor(rawTotal)) : 0;
  if (total === 0) return { current: 0, total: 0, ratio: sessionStatus === "done" ? 1 : 0 };
  const rawCurrent = progress?.current ?? 0;
  const clamped = Number.isFinite(rawCurrent)
    ? Math.min(total, Math.max(0, Math.floor(rawCurrent)))
    : 0;
  const current = sessionStatus === "done" ? total : clamped;
  return { current, total, ratio: Math.min(1, Math.max(0, current / total)) };
};

export const resolveStatusPillTone = (
  sessionStatus: ComputerUseSessionStatus,
  control: ComputerUseControl,
): ComputerUseStatusTone => {
  if (sessionStatus === "done") return "done";
  if (sessionStatus === "failed") return "failed";
  if (control === "you") return "you";
  return "running";
};

export const resolveStatusPillText = (
  tone: ComputerUseStatusTone,
  labels: ComputerUseLabels,
): string => {
  if (tone === "done") return labels.statusDone;
  if (tone === "failed") return labels.statusFailed;
  if (tone === "you") return labels.statusYou;
  return labels.statusRunning;
};

export interface ComputerUseDirectInputs {
  agent?: ComputerUseAgent;
  url?: string;
  sessionStatus?: ComputerUseSessionStatus;
  control?: ComputerUseControl;
  cursor?: ComputerUseCursor;
  step?: ComputerUseStep;
  progress?: ComputerUseProgress;
}

const hasDirectInput = (direct: ComputerUseDirectInputs): boolean =>
  direct.agent !== undefined ||
  direct.url !== undefined ||
  direct.sessionStatus !== undefined ||
  direct.control !== undefined ||
  direct.cursor !== undefined ||
  direct.step !== undefined ||
  direct.progress !== undefined;

const pickValue = <T>(primary: T | undefined, fallback: T | undefined): T | undefined =>
  primary !== undefined ? primary : fallback;

export const resolveComputerUseData = (
  direct: ComputerUseDirectInputs,
  adapted: ComputerUseData | undefined,
): ComputerUseData | undefined => {
  if (!adapted && !hasDirectInput(direct)) return undefined;
  const base = adapted ?? {};
  return {
    agent: pickValue(direct.agent, base.agent),
    url: pickValue(direct.url, base.url),
    status: pickValue(direct.sessionStatus, base.status),
    control: pickValue(direct.control, base.control),
    cursor: pickValue(direct.cursor, base.cursor),
    step: pickValue(direct.step, base.step),
    progress: pickValue(direct.progress, base.progress),
  };
};

export const isComputerUseEmpty = (
  resolved: ComputerUseData | undefined,
  hasChildren: boolean,
): boolean => {
  if (!resolved) return true;
  const hasPayload =
    Boolean(resolved.agent) ||
    Boolean(resolved.url) ||
    Boolean(resolved.status) ||
    Boolean(resolved.cursor) ||
    Boolean(resolved.step) ||
    Boolean(resolved.progress);
  return !hasPayload && !hasChildren;
};

export const omitComputerUseProps = (
  props: ComputerUseProps<unknown>,
): Omit<ComponentProps<"div">, "children"> => {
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
    url: _u,
    sessionStatus: _ss,
    control: _ct,
    defaultControl: _dc,
    cursor: _cu,
    step: _sp,
    progress: _pg,
    surface: _sf,
    onTakeOver: _to,
    onHandBack: _hb,
    labels: _lb,
    children: _ch,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
