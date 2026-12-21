// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentCircuit：以工程电路原理图呈现 AI 智能体的工具调用全链路。
 * 数据由使用者提供（data，可经 adapter 转换），播放推进仅在离散步骤切换点更新状态，
 * 脉冲传导、斜纹流动与耗时块展开全部在图形与合成层驱动。
 */

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Cpu, RotateCcw, ShieldCheck, UserRound, Wrench } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const acircRoot = [
  "group/acirc @container/acirc relative box-border w-full min-w-0 max-w-[40rem] overflow-hidden rounded-[14px] bg-card p-3.5 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-2xl data-[surface=classic]:p-4",
  "data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.06)] dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_4px_12px_rgba(0,0,0,0.5)]",
].join(" ");

export const acircStage = [
  "relative z-10 grid min-w-0 grid-cols-1 gap-3",
  "@min-[34rem]/acirc:grid-cols-[12.25rem_minmax(4.5rem,1fr)_15.625rem] @min-[34rem]/acirc:items-stretch @min-[34rem]/acirc:gap-0",
].join(" ");

export const acircChipColumn = [
  "relative flex flex-col justify-center",
  "@min-[34rem]/acirc:items-stretch",
].join(" ");

export const acircChip = [
  "relative flex min-h-[154px] flex-col justify-between rounded-[10px] border border-border bg-card px-3.5 py-3 text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-(--ui-duration-fast)",
  "group-data-[surface=classic]/acirc:rounded-[14px] group-data-[surface=classic]/acirc:shadow-[0_2px_6px_rgba(0,0,0,0.06)]",
  "dark:border-white/10 dark:shadow-[0_2px_10px_rgba(0,0,0,0.35)]",
].join(" ");

export const acircRetryButton = [
  "mt-2.5 inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 self-start rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  "group-data-[surface=classic]/acirc:rounded-full group-data-[surface=classic]/acirc:px-3",
  "dark:border-white/12",
].join(" ");

export const acircToolList = "m-0 flex min-w-0 list-none flex-col gap-2.5 p-0";

export const acircToolCard = [
  "relative flex h-[66px] min-w-0 flex-col justify-between rounded-[10px] border border-border bg-card px-3 pt-2 pb-1.5 transition-colors duration-(--ui-duration-fast)",
  "group-data-[surface=classic]/acirc:rounded-[14px]",
  "dark:border-white/10",
].join(" ");

export const acircToolBadge =
  "inline-flex h-[18px] shrink-0 items-center justify-center rounded-[4px] border border-border bg-muted/75 px-1.5 font-mono text-[11px] font-medium leading-none text-foreground";

export const acircToolAvatar =
  "size-[18px] shrink-0 overflow-hidden rounded-full border border-border bg-muted object-cover";

export const acircCallHitButton = [
  "absolute top-0 h-[15px] cursor-pointer rounded-[2px] border-0 bg-transparent p-0 transition-opacity",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
].join(" ");

/** 工具缺省强调色板，全部来自仓库语义 Token */
export const DEFAULT_TOOL_COLORS: readonly string[] = [
  "var(--ui-trail)",
  "var(--ui-primary)",
  "var(--ui-muted-foreground)",
  "var(--ui-warning)",
  "var(--ui-signal)",
];
export type AgentCircuitSurface = "clean" | "classic";

export type AgentCircuitToolKind = "service" | "rule" | "person";

export type AgentCircuitRunPhase = "ready" | "thinking" | "calling" | "done" | "stopped";

export interface AgentCircuitModel {
  /** 模型标识名称，如 claude-opus-4 */
  name: string;
  /** 模型强调色，用于思考中斜纹进度条 */
  color?: string;
  /** 模型品牌图标 */
  icon?: ReactNode;
}

export interface AgentCircuitTool {
  /** 工具唯一标识，与步骤中的 tool 字段对应 */
  id: string;
  /** 工具显示名称 */
  name: string;
  /** 工具类型：外部服务、规则策略、人工审批 */
  kind?: AgentCircuitToolKind;
  /** 走线与耗时块强调色；缺省时由内置色板按顺序分配 */
  color?: string;
  /** 服务图标（kind="service"）或自定义前置标识 */
  icon?: ReactNode;
  /** 规则徽章文本或节点（kind="rule"） */
  badge?: ReactNode;
  /** 审批人头像地址（仅允许安全协议或相对路径） */
  avatar?: string;
  /** 审批人头像替代文本 */
  avatarAlt?: string;
}

export interface AgentCircuitStep {
  /** 步骤唯一标识；缺省时自动按索引生成 */
  id?: string;
  /** 目标工具 id */
  tool: string;
  /** 操作名称（如 get_ticket、create_refund） */
  op?: string;
  /** 参数摘要，调用进行中时展示在工具卡片右上角 */
  arg?: string;
  /** 回放演示时的动画时长（毫秒），用于视觉节奏控制 */
  duration?: number;
  /** 该次调用的真实延迟（毫秒），决定耗时块宽度与尺寸标注线数值 */
  latency: number;
  /** 调用返回结果摘要，悬停或选中时展示在工具卡片右上角 */
  result?: string;
  /** 是否为写入/副作用操作：true 为实心块，false 为 45° 斜纹块 */
  write?: boolean;
  /** 是否失败或超时：true 为危险红交叉网格块 */
  fail?: boolean;
  /** 调用前芯片思考时长（毫秒） */
  thinkingMs?: number;
}

export interface AgentCircuitOutcome {
  /** 全部调用顺利完成时的结果文案 */
  done: string;
  /** 因步骤失败而中止时的结果文案 */
  stopped: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有日志结构转换 */
export interface AgentCircuitData {
  /** 智能体名称 */
  agent: string;
  /** 当前任务说明 */
  task?: ReactNode;
  /** 使用的模型信息 */
  model: AgentCircuitModel;
  /** 连接到芯片的工具列表 */
  tools: AgentCircuitTool[];
  /** 按执行顺序排列的工具调用步骤 */
  steps: AgentCircuitStep[];
  /** 运行开始时刻（自午夜起的秒数），用于格式化起始时间 */
  startedAt?: number;
  /** 运行结束时的芯片结果文案 */
  outcome?: AgentCircuitOutcome;
}

/** 组件内部生成的全部用户可见文案 */
export interface AgentCircuitLabels extends DataStateLabels {
  /** 区域无障碍名称，无数据时也作为标题展示 */
  title: string;
  /** autoplay=false 且尚未开始时的状态文案 */
  ready: string;
  /** 调用前芯片思考状态文案 */
  thinking: string;
  /** 调用工具时的状态文案 */
  calling: (toolName: string) => string;
  /** 同一工具连续失败后重试时的状态文案 */
  retrying: (toolName: string, attempt: number, total: number) => string;
  /** 调用人工审批节点时的状态文案 */
  waitingPerson: (personName: string) => string;
  /** 默认完成态文案（未提供 data.outcome.done 时生效） */
  done: string;
  /** 默认失败中止文案（未提供 data.outcome.stopped 时生效） */
  stopped: string;
  /** 运行失败中止时，芯片下方重试按钮文案 */
  retryRun: string;
  /** 起始时间前缀（参数为已格式化的时钟字符串） */
  startedFrom: (time: string) => string;
  /** 多次调用汇总文案（次数与总耗时） */
  callsSummary: (count: number, totalDuration: string) => string;
  /** 屏幕阅读器步骤进度说明 */
  stepProgress: (completed: number, total: number) => string;
  /** 读/写/失败语义的读屏标签 */
  callAriaLabel: (toolName: string, latency: string, kind: "read" | "write" | "fail") => string;
}

export interface AgentCircuitBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 断点续跑起始索引：该索引之前的步骤视为已完成，运行从此索引继续 */
  from?: number;
  /** 挂载后是否自动播放运行动画；为 false 且未传 at 时停留在就绪态 */
  autoplay?: boolean;
  /** 将运行定格在指定回放时刻（毫秒）；传入 Infinity 可直接定格在完成态 */
  at?: number;
  /** 视觉表面风格：clean 为紧凑工程线框，classic 为柔和圆润卡片 */
  surface?: AgentCircuitSurface;
  /** 受控：当前选中的步骤 id */
  selectedStepId?: string | null;
  /** 非受控：默认选中的步骤 id */
  defaultSelectedStepId?: string | null;
  /** 选中或取消选中步骤时的回调 */
  onStepSelect?: (step: AgentCircuitStep | null, index: number) => void;
  /** 覆盖时长格式化（芯片总耗时、工具汇总与尺寸标注线） */
  formatDuration?: (ms: number) => string;
  /** 覆盖起始时刻格式化（输入为自午夜起的秒数） */
  formatStartTime?: (seconds: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentCircuitLabels>;
  /** 运行结束时触发一次的回调；因失败中止时 stopped 为 true */
  onFinish?: (stopped: boolean) => void;
}

export type AgentCircuitProps<TSource = AgentCircuitData> = AgentCircuitBaseProps &
  DataSourceProps<AgentCircuitData, TSource>;
interface CircuitViewContext {
  labels: AgentCircuitLabels;
  formatDuration: (ms: number) => string;
  formatStartTime: (seconds: number) => string;
  reducedMotion: boolean;
}

function resolveCallingStatus(
  data: AgentCircuitData,
  state: ComputedCircuitState,
  labels: AgentCircuitLabels,
): { text: string; toneClass: string } {
  const active = state.activeStep;
  const tool = data.tools.find((t) => t.id === active?.step.tool);
  const name = tool?.name ?? active?.step.tool ?? "";
  if (active && active.retryAttempt > 0) {
    return {
      text: labels.retrying(name, active.retryAttempt, active.retryTotal),
      toneClass: "text-foreground",
    };
  }
  const text = tool?.kind === "person" ? labels.waitingPerson(name) : labels.calling(name);
  return { text, toneClass: "text-foreground" };
}

function resolveChipStatus(
  data: AgentCircuitData,
  state: ComputedCircuitState,
  labels: AgentCircuitLabels,
): { text: string; toneClass: string } {
  if (state.phase === "ready") return { text: labels.ready, toneClass: "text-muted-foreground" };
  if (state.phase === "thinking") return { text: labels.thinking, toneClass: "text-foreground" };
  if (state.phase === "done") {
    return { text: data.outcome?.done ?? labels.done, toneClass: "text-success" };
  }
  if (state.phase === "stopped") {
    return { text: data.outcome?.stopped ?? labels.stopped, toneClass: "text-destructive" };
  }
  return resolveCallingStatus(data, state, labels);
}

function ChipIdentity({ data }: { data: AgentCircuitData }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <span className="inline-flex size-4 shrink-0 items-center justify-center text-foreground">
          {data.model.icon ?? <Cpu className="size-3.5" aria-hidden="true" />}
        </span>
        <span className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-foreground">
          {data.agent}
        </span>
      </div>
      <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
        {data.model.name}
      </p>
      {data.task && (
        <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-snug text-foreground/90">
          {data.task}
        </p>
      )}
    </div>
  );
}

function ChipFooter({
  data,
  state,
  view,
}: {
  data: AgentCircuitData;
  state: ComputedCircuitState;
  view: CircuitViewContext;
}) {
  const status = resolveChipStatus(data, state, view.labels);
  const modelColor = data.model.color ?? "var(--ui-primary)";
  const timingParts = [view.formatDuration(state.elapsedLatency)];
  if (typeof data.startedAt === "number") {
    timingParts.push(view.labels.startedFrom(view.formatStartTime(data.startedAt)));
  }

  return (
    <div className="mt-3 flex flex-col gap-1.5">
      <p
        data-slot="agent-circuit-status"
        aria-live="polite"
        className={`truncate text-[12.5px] font-semibold ${status.toneClass}`}
      >
        {status.text}
      </p>
      <p className="truncate font-mono text-[11px] text-muted-foreground">
        {timingParts.join(" · ")}
      </p>
      <span className="sr-only">
        {view.labels.stepProgress(state.completedCount, state.totalSteps)}
      </span>
      <div className="pt-1">
        <ChipStatusBar
          phase={state.phase}
          modelColor={modelColor}
          reducedMotion={view.reducedMotion}
        />
      </div>
    </div>
  );
}

/** 左侧 Agent 芯片与可选失败重试按钮 */
function AgentChipPanel({
  data,
  state,
  view,
  onRetry,
}: {
  data: AgentCircuitData;
  state: ComputedCircuitState;
  view: CircuitViewContext;
  onRetry?: () => void;
}) {
  return (
    <div className={acircChipColumn}>
      <div data-slot="agent-circuit-chip" className={acircChip}>
        <ChipIdentity data={data} />
        <ChipFooter data={data} state={state} view={view} />
      </div>

      {state.phase === "stopped" && onRetry && (
        <motion.button
          type="button"
          data-slot="agent-circuit-retry"
          initial={view.reducedMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: view.reducedMotion ? 0 : 0.18 }}
          onClick={onRetry}
          className={acircRetryButton}
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{view.labels.retryRun}</span>
        </motion.button>
      )}
    </div>
  );
}
const CARD_HEIGHT = 66;
const CARD_GAP = 10;
const RULER_WIDTH = 226;
const BLOCK_GAP = 3;
const CHIP_HEIGHT = 154;

function formatCircuitDuration(ms: number): string {
  const safe = Math.max(0, Math.round(ms));
  if (safe < 1000) return `${safe}ms`;
  const totalSeconds = Math.round(safe / 1000);
  if (totalSeconds < 60) {
    const exact = safe / 1000;
    const text = safe % 1000 === 0 ? String(totalSeconds) : exact.toFixed(1).replace(/\.0$/, "");
    return `${text}s`;
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return seconds === 0 ? `${minutes}m` : `${minutes}m ${seconds}s`;
}

function formatClockTime(secondsSinceMidnight: number): string {
  const normalized = ((Math.floor(secondsSinceMidnight) % 86400) + 86400) % 86400;
  const h = String(Math.floor(normalized / 3600)).padStart(2, "0");
  const m = String(Math.floor((normalized % 3600) / 60)).padStart(2, "0");
  const s = String(normalized % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

/** 校验头像 URL 协议白名单，拦截 javascript:/vbscript:/危险 data: */
function isSafeAvatarSrc(src?: string): boolean {
  if (!src) return false;
  const trimmed = src.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/** 计算桌面电路图的高度、端口纵坐标与卡片中点纵坐标 */
function computeCircuitGeometry(toolCount: number): {
  totalHeight: number;
  portYs: number[];
  cardYs: number[];
} {
  const count = Math.max(1, toolCount);
  const totalHeight = Math.max(CHIP_HEIGHT, count * CARD_HEIGHT + (count - 1) * CARD_GAP);
  const cardYs = Array.from(
    { length: count },
    (_, i) => i * (CARD_HEIGHT + CARD_GAP) + CARD_HEIGHT / 2,
  );
  const span = Math.min(CHIP_HEIGHT - 36, Math.max(0, (count - 1) * 22));
  const startY = totalHeight / 2 - span / 2;
  const portYs = Array.from({ length: count }, (_, i) =>
    count === 1 ? totalHeight / 2 : startY + (span * i) / (count - 1),
  );
  return { totalHeight, portYs, cardYs };
}

/** 生成从左侧芯片端口到右侧工具卡片的正交圆角贝塞尔路径 */
function buildOrthogonalWirePath(startY: number, endY: number, turnX: number, width = 100): string {
  const dy = endY - startY;
  if (Math.abs(dy) < 1) return `M 0 ${startY} L ${width} ${endY}`;
  const r = Math.min(8, Math.abs(dy) / 2, turnX - 4, width - 4 - turnX);
  const dir = dy > 0 ? 1 : -1;
  return [
    `M 0 ${startY}`,
    `L ${turnX - r} ${startY}`,
    `Q ${turnX} ${startY} ${turnX} ${startY + dir * r}`,
    `L ${turnX} ${endY - dir * r}`,
    `Q ${turnX} ${endY} ${turnX + r} ${endY}`,
    `L ${width} ${endY}`,
  ].join(" ");
}
const DEFAULT_AGENT_CIRCUIT_LABELS: AgentCircuitLabels = {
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

interface ScheduledStep {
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

interface CircuitCallBlock {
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

interface ComputedToolView {
  tool: AgentCircuitTool;
  color: string;
  calls: CircuitCallBlock[];
  totalLatency: number;
  active: boolean;
  failed: boolean;
  activeArg?: string;
}

interface ComputedCircuitState {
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

function buildCircuitSchedule(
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

function evaluateCircuitState(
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
function ToolLeadingMark({ tool }: { tool: AgentCircuitTool }) {
  if (tool.kind === "rule") {
    return (
      <span className={acircToolBadge}>
        {tool.badge ?? <ShieldCheck className="size-3" aria-hidden="true" />}
      </span>
    );
  }
  if (tool.kind === "person") {
    if (isSafeAvatarSrc(tool.avatar)) {
      return (
        <img
          src={tool.avatar}
          alt={tool.avatarAlt ?? tool.name}
          className={acircToolAvatar}
          width={18}
          height={18}
        />
      );
    }
    return (
      <span className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {tool.icon ?? <UserRound className="size-3" aria-hidden="true" />}
      </span>
    );
  }
  return (
    <span className="inline-flex size-[18px] shrink-0 items-center justify-center text-foreground">
      {tool.icon ?? <Wrench className="size-3.5 text-muted-foreground" aria-hidden="true" />}
    </span>
  );
}

function resolveToolMetaText({
  toolView,
  inspectedBlock,
  view,
}: {
  toolView: ComputedToolView;
  inspectedBlock: CircuitCallBlock | null;
  view: CircuitViewContext;
}): { text: string; toneClass: string } {
  if (inspectedBlock?.step.result) {
    return {
      text: inspectedBlock.step.result,
      toneClass: inspectedBlock.fail ? "text-destructive" : "text-foreground",
    };
  }
  if (toolView.active && toolView.activeArg) {
    return { text: toolView.activeArg, toneClass: "text-foreground" };
  }
  if (toolView.calls.length === 0) return { text: "", toneClass: "text-muted-foreground" };
  const total = view.formatDuration(toolView.totalLatency);
  const text =
    toolView.calls.length === 1 ? total : view.labels.callsSummary(toolView.calls.length, total);
  return {
    text,
    toneClass: toolView.failed ? "text-destructive" : "text-muted-foreground",
  };
}

function ToolCardHeader({
  toolView,
  inspectedBlock,
  view,
}: {
  toolView: ComputedToolView;
  inspectedBlock: CircuitCallBlock | null;
  view: CircuitViewContext;
}) {
  const meta = resolveToolMetaText({ toolView, inspectedBlock, view });
  return (
    <div className="flex min-w-0 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <ToolLeadingMark tool={toolView.tool} />
        <span className="truncate text-[12.5px] font-medium text-foreground">
          {toolView.tool.name}
        </span>
      </div>
      {meta.text && (
        <span
          data-slot="agent-circuit-tool-meta"
          title={meta.text}
          className={`max-w-[58%] truncate text-right font-mono text-[11px] ${meta.toneClass}`}
        >
          {meta.text}
        </span>
      )}
    </div>
  );
}

function ToolCardItem({
  toolView,
  hoveredStepId,
  selectedStepId,
  view,
  onHoverStep,
  onSelectStep,
}: {
  toolView: ComputedToolView;
  hoveredStepId: string | null;
  selectedStepId: string | null;
  view: CircuitViewContext;
  onHoverStep: (stepId: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
}) {
  const inspected =
    toolView.calls.find((c) => c.stepId === hoveredStepId) ??
    toolView.calls.find((c) => c.stepId === selectedStepId) ??
    null;
  const borderStyle: CSSProperties | undefined = toolView.failed
    ? { borderColor: "var(--ui-destructive)" }
    : toolView.active
      ? { borderColor: toolView.color }
      : undefined;

  return (
    <li
      data-slot="agent-circuit-tool"
      data-tool-id={toolView.tool.id}
      data-active={toolView.active || undefined}
      data-failed={toolView.failed || undefined}
      style={borderStyle}
      className={acircToolCard}
    >
      <ToolCardHeader toolView={toolView} inspectedBlock={inspected} view={view} />
      <ToolLatencyRuler
        toolView={toolView}
        selectedStepId={selectedStepId}
        reducedMotion={view.reducedMotion}
        formatDuration={view.formatDuration}
        labels={view.labels}
        onHoverStep={onHoverStep}
        onSelectStep={onSelectStep}
      />
    </li>
  );
}

/** 右侧工具卡片栈 */
function ToolCardStack({
  tools,
  hoveredStepId,
  selectedStepId,
  view,
  onHoverStep,
  onSelectStep,
}: {
  tools: ComputedToolView[];
  hoveredStepId: string | null;
  selectedStepId: string | null;
  view: CircuitViewContext;
  onHoverStep: (stepId: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
}) {
  return (
    <ul data-slot="agent-circuit-tools" className={acircToolList}>
      {tools.map((toolView) => (
        <ToolCardItem
          key={toolView.tool.id}
          toolView={toolView}
          hoveredStepId={hoveredStepId}
          selectedStepId={selectedStepId}
          view={view}
          onHoverStep={onHoverStep}
          onSelectStep={onSelectStep}
        />
      ))}
    </ul>
  );
}
const RULER_TICKS = Array.from({ length: Math.floor(RULER_WIDTH / 5) + 1 }, (_, i) => i * 5);
const DIM_STROKE = { stroke: "var(--ui-muted-foreground)", strokeOpacity: 0.45, strokeWidth: 0.9 };
const TICK_STROKE = { stroke: "var(--ui-muted-foreground)", strokeOpacity: 0.55, strokeWidth: 1 };
const MONO_FONT = "var(--font-mono, ui-monospace, SFMono-Regular, monospace)";

function DimensionLine({ block, label }: { block: CircuitCallBlock; label: string }) {
  const x1 = block.x + 1;
  const x2 = block.x + block.width - 1;
  const y = 23;
  const cx = (x1 + x2) / 2;
  const textHalf = Math.min((x2 - x1) / 2 - 4, label.length * 3.1 + 3);
  const textFill = block.fail ? "var(--ui-destructive)" : "var(--ui-muted-foreground)";

  return (
    <g aria-hidden="true">
      <line x1={x1 - 2} y1={y + 2.5} x2={x1 + 2} y2={y - 2.5} {...TICK_STROKE} />
      <line x1={x2 - 2} y1={y + 2.5} x2={x2 + 2} y2={y - 2.5} {...TICK_STROKE} />
      {block.showLabel && textHalf > 8 ? (
        <>
          <line x1={x1} y1={y} x2={cx - textHalf} y2={y} {...DIM_STROKE} />
          <line x1={cx + textHalf} y1={y} x2={x2} y2={y} {...DIM_STROKE} />
          <text
            x={cx}
            y={y + 3}
            textAnchor="middle"
            fill={textFill}
            fontSize="9.5"
            fontFamily={MONO_FONT}
          >
            {label}
          </text>
        </>
      ) : (
        <line x1={x1} y1={y} x2={x2} y2={y} {...DIM_STROKE} />
      )}
    </g>
  );
}

function RulerDefs({ uid, color }: { uid: string; color: string }) {
  return (
    <defs>
      <pattern
        id={`${uid}-read`}
        width="5"
        height="5"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <line x1="0" y1="0" x2="0" y2="5" stroke={color} strokeWidth="2.1" />
      </pattern>
      <pattern
        id={`${uid}-fail`}
        width="5"
        height="5"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <line x1="0" y1="0" x2="0" y2="5" stroke="var(--ui-destructive)" strokeWidth="1.5" />
        <line x1="0" y1="0" x2="5" y2="0" stroke="var(--ui-destructive)" strokeWidth="1.5" />
      </pattern>
    </defs>
  );
}

function RulerScaleTicks() {
  return (
    <g aria-hidden="true">
      <line x1="0" y1="14.5" x2={RULER_WIDTH} y2="14.5" stroke="var(--ui-border)" strokeWidth="1" />
      {RULER_TICKS.map((tx) => {
        const major = tx % 20 === 0;
        return (
          <line
            key={tx}
            x1={tx}
            y1={major ? 10 : 12}
            x2={tx}
            y2={14.5}
            stroke="var(--ui-muted-foreground)"
            strokeOpacity={major ? 0.3 : 0.16}
            strokeWidth="0.9"
          />
        );
      })}
    </g>
  );
}

function RulerBlockItem({
  uid,
  block,
  color,
  selected,
  reducedMotion,
  formatDuration,
}: {
  uid: string;
  block: CircuitCallBlock;
  color: string;
  selected: boolean;
  reducedMotion: boolean;
  formatDuration: (ms: number) => string;
}) {
  const fill = block.fail ? `url(#${uid}-fail)` : block.write ? color : `url(#${uid}-read)`;
  const stroke = block.fail ? "var(--ui-destructive)" : color;
  return (
    <g>
      <motion.g
        initial={reducedMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.24, ease: "easeOut" }}
        style={{ transformOrigin: `${block.x}px 8px` }}
      >
        <rect
          x={block.x}
          y={2}
          width={block.width}
          height={12}
          rx={2.5}
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? 1.6 : 1}
        />
      </motion.g>
      {!block.running && <DimensionLine block={block} label={formatDuration(block.step.latency)} />}
    </g>
  );
}

function RulerHitButtons({
  toolView,
  selectedStepId,
  formatDuration,
  labels,
  onHoverStep,
  onSelectStep,
}: {
  toolView: ComputedToolView;
  selectedStepId: string | null;
  formatDuration: (ms: number) => string;
  labels: AgentCircuitLabels;
  onHoverStep: (stepId: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
}) {
  return (
    <>
      {toolView.calls.map((block) => {
        const leftPct = (block.x / RULER_WIDTH) * 100;
        const widthPct = (block.width / RULER_WIDTH) * 100;
        const kind = block.fail ? "fail" : block.write ? "write" : "read";
        const isSelected = selectedStepId === block.stepId;
        return (
          <button
            key={block.stepId}
            type="button"
            data-slot="agent-circuit-call"
            data-kind={kind}
            data-selected={isSelected || undefined}
            aria-pressed={isSelected}
            aria-label={labels.callAriaLabel(
              toolView.tool.name,
              formatDuration(block.step.latency),
              kind,
            )}
            style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 6)}%` }}
            className={acircCallHitButton}
            onMouseEnter={() => onHoverStep(block.stepId)}
            onMouseLeave={() => onHoverStep(null)}
            onFocus={() => onHoverStep(block.stepId)}
            onBlur={() => onHoverStep(null)}
            onClick={() => onSelectStep(block)}
          />
        );
      })}
    </>
  );
}

/** 单张工具卡片下部的工程耗时刻度尺 + 读写/失败块 + 尺寸标注线 + 键盘交互热区 */
function ToolLatencyRuler({
  toolView,
  selectedStepId,
  reducedMotion,
  formatDuration,
  labels,
  onHoverStep,
  onSelectStep,
}: {
  toolView: ComputedToolView;
  selectedStepId: string | null;
  reducedMotion: boolean;
  formatDuration: (ms: number) => string;
  labels: AgentCircuitLabels;
  onHoverStep: (stepId: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
}) {
  const uid = useId();
  return (
    <div className="relative aspect-[226/30] max-h-[34px] w-full">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${RULER_WIDTH} 30`}
        className="block size-full overflow-visible"
      >
        <RulerDefs uid={uid} color={toolView.color} />
        <RulerScaleTicks />
        {toolView.calls.map((block) => (
          <RulerBlockItem
            key={block.stepId}
            uid={uid}
            block={block}
            color={toolView.color}
            selected={selectedStepId === block.stepId}
            reducedMotion={reducedMotion}
            formatDuration={formatDuration}
          />
        ))}
      </svg>
      <RulerHitButtons
        toolView={toolView}
        selectedStepId={selectedStepId}
        formatDuration={formatDuration}
        labels={labels}
        onHoverStep={onHoverStep}
        onSelectStep={onSelectStep}
      />
    </div>
  );
}
const WIRE_VIEW_WIDTH = 150;

/** 背景工程图纸 12×12 网格底纹，带径向边缘渐隐遮罩 */
function CircuitGridBackdrop() {
  const uid = useId();
  return (
    <svg
      aria-hidden="true"
      data-slot="agent-circuit-grid"
      className="pointer-events-none absolute inset-0 size-full text-foreground/[0.045] dark:text-foreground/[0.06]"
    >
      <defs>
        <pattern id={`${uid}-grid`} width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M 12 0 L 0 0 0 12" fill="none" stroke="currentColor" strokeWidth="1" />
        </pattern>
        <radialGradient id={`${uid}-fade`} cx="50%" cy="50%" r="55%">
          <stop offset="55%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${uid}-mask`}>
          <rect width="100%" height="100%" fill={`url(#${uid}-fade)`} />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${uid}-grid)`} mask={`url(#${uid}-mask)`} />
    </svg>
  );
}

function StatusBarPattern({
  id,
  stroke,
  animate,
  cross,
}: {
  id: string;
  stroke: string;
  animate: boolean;
  cross: boolean;
}) {
  return (
    <pattern
      id={id}
      width="6"
      height="6"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      {animate && (
        <animateTransform
          attributeName="patternTransform"
          type="translate"
          from="0 0"
          to="6 0"
          dur="0.7s"
          repeatCount="indefinite"
          additive="sum"
        />
      )}
      <line x1="0" y1="0" x2="0" y2="6" stroke={stroke} strokeWidth="2.2" />
      {cross && <line x1="0" y1="0" x2="6" y2="0" stroke={stroke} strokeWidth="1.4" />}
    </pattern>
  );
}

/** 芯片底部状态纹样条：思考中为流动斜纹，失败为红叉网格，其余为静止灰斜纹 */
function ChipStatusBar({
  phase,
  modelColor,
  reducedMotion,
}: {
  phase: AgentCircuitRunPhase;
  modelColor: string;
  reducedMotion: boolean;
}) {
  const uid = useId();
  const isThinking = phase === "thinking";
  const isStopped = phase === "stopped";
  const stroke = isStopped
    ? "var(--ui-destructive)"
    : isThinking
      ? modelColor
      : "var(--ui-muted-foreground)";

  return (
    <svg
      aria-hidden="true"
      data-slot="agent-circuit-status-bar"
      className="h-[6px] w-full overflow-hidden rounded-[2px]"
    >
      <defs>
        <StatusBarPattern
          id={`${uid}-bar`}
          stroke={stroke}
          animate={isThinking && !reducedMotion}
          cross={isStopped}
        />
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={`url(#${uid}-bar)`}
        opacity={isThinking || isStopped ? 0.85 : 0.28}
      />
    </svg>
  );
}

function WirePulseDot({
  path,
  color,
  durationMs,
  fallbackX,
  fallbackY,
  reducedMotion,
}: {
  path: string;
  color: string;
  durationMs: number;
  fallbackX: number;
  fallbackY: number;
  reducedMotion: boolean;
}) {
  const dur = `${Math.max(260, durationMs)}ms`;
  const cx = reducedMotion ? fallbackX : 0;
  const cy = reducedMotion ? fallbackY : 0;
  return (
    <g>
      <circle r="5" fill={color} opacity="0.24" cx={cx} cy={cy}>
        {!reducedMotion && <animateMotion dur={dur} repeatCount="indefinite" path={path} />}
      </circle>
      <circle r="2.4" fill={color} cx={cx} cy={cy}>
        {!reducedMotion && <animateMotion dur={dur} repeatCount="indefinite" path={path} />}
      </circle>
    </g>
  );
}

function resolveWireStroke(item: ComputedToolView): { stroke: string; opacity: number } {
  if (item.failed) return { stroke: "var(--ui-destructive)", opacity: 0.72 };
  if (item.active) return { stroke: item.color, opacity: 0.95 };
  if (item.calls.length > 0) return { stroke: item.color, opacity: 0.48 };
  return { stroke: "var(--ui-border)", opacity: 0.9 };
}

function WirePathItem(props: {
  item: ComputedToolView;
  startY: number;
  endY: number;
  turnX: number;
  activeDurationMs: number;
  activeFail: boolean;
  reducedMotion: boolean;
}) {
  const { item, startY, endY, turnX, activeDurationMs, activeFail, reducedMotion } = props;
  const d = buildOrthogonalWirePath(startY, endY, turnX, WIRE_VIEW_WIDTH);
  const { stroke, opacity } = resolveWireStroke(item);
  const pulseColor = activeFail ? "var(--ui-destructive)" : item.color;

  return (
    <g data-wire-active={item.active || undefined}>
      <rect
        x={-1}
        y={startY - 3}
        width={6}
        height={6}
        rx={1}
        fill={item.active ? item.color : "var(--ui-muted-foreground)"}
        opacity={item.active ? 0.95 : 0.35}
      />
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeOpacity={opacity}
        strokeWidth={item.active ? 1.5 : 1.15}
        vectorEffect="non-scaling-stroke"
      />
      {item.active && (
        <WirePulseDot
          path={d}
          color={pulseColor}
          durationMs={activeDurationMs}
          fallbackX={turnX}
          fallbackY={endY}
          reducedMotion={reducedMotion}
        />
      )}
    </g>
  );
}

/** 中间正交电路走线层：桌面横排显示，端口与工具卡片像素级对齐 */
function CircuitWires({
  tools,
  activeDurationMs,
  activeFail,
  reducedMotion,
}: {
  tools: ComputedToolView[];
  activeDurationMs: number;
  activeFail: boolean;
  reducedMotion: boolean;
}) {
  const { totalHeight, portYs, cardYs } = computeCircuitGeometry(tools.length);
  const centerIndex = (tools.length - 1) / 2;

  return (
    <div
      aria-hidden="true"
      data-slot="agent-circuit-wires"
      className="pointer-events-none relative hidden @min-[34rem]/acirc:block"
      style={{ height: totalHeight }}
    >
      <svg
        viewBox={`0 0 ${WIRE_VIEW_WIDTH} ${totalHeight}`}
        preserveAspectRatio="none"
        className="size-full overflow-visible"
      >
        {tools.map((item, idx) => (
          <WirePathItem
            key={item.tool.id}
            item={item}
            startY={portYs[idx]!}
            endY={cardYs[idx]!}
            turnX={Math.round(72 - Math.abs(idx - centerIndex) * 14)}
            activeDurationMs={activeDurationMs}
            activeFail={activeFail}
            reducedMotion={reducedMotion}
          />
        ))}
      </svg>
    </div>
  );
}
function nativeArticleProps<TSource>(props: AgentCircuitProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    from: _from,
    autoplay: _autoplay,
    at: _at,
    surface: _surface,
    selectedStepId: _selectedStepId,
    defaultSelectedStepId: _defaultSelectedStepId,
    onStepSelect: _onStepSelect,
    formatDuration: _formatDuration,
    formatStartTime: _formatStartTime,
    labels: _labels,
    onFinish: _onFinish,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useCircuitPlayback({
  data,
  from,
  autoplay,
  at,
  enabled,
}: {
  data: AgentCircuitData | undefined;
  from: number;
  autoplay: boolean;
  at: number | undefined;
  enabled: boolean;
}): number | null {
  const schedule = useMemo(
    () => (data ? buildCircuitSchedule(data.steps, from) : null),
    [data, from],
  );
  const runKey = schedule
    ? `${data?.agent ?? ""}:${from}:${schedule.totalDurationMs}:${schedule.scheduled.length}`
    : "";
  const [cursor, setCursor] = useState<{ key: string; ms: number }>({ key: runKey, ms: 0 });

  useEffect(() => {
    if (!enabled || !schedule || typeof at === "number" || !autoplay) return;
    if (schedule.checkpoints.length === 0) return;

    const timers = schedule.checkpoints.map((cp) =>
      window.setTimeout(() => setCursor({ key: runKey, ms: cp }), cp),
    );
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [enabled, schedule, runKey, at, autoplay]);

  if (typeof at === "number") return at;
  if (!autoplay) return null;
  return cursor.key === runKey ? cursor.ms : 0;
}

function useCircuitView(props: AgentCircuitBaseProps): CircuitViewContext {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_CIRCUIT_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    labels,
    formatDuration: props.formatDuration ?? formatCircuitDuration,
    formatStartTime: props.formatStartTime ?? formatClockTime,
    reducedMotion,
  };
}

function useStepSelection(props: AgentCircuitBaseProps) {
  const [uncontrolledId, setUncontrolledId] = useState<string | null>(
    props.defaultSelectedStepId ?? null,
  );
  const selectedStepId = props.selectedStepId !== undefined ? props.selectedStepId : uncontrolledId;
  const onStepSelect = props.onStepSelect;

  const handleSelect = useCallback(
    (block: CircuitCallBlock) => {
      const nextId = selectedStepId === block.stepId ? null : block.stepId;
      if (props.selectedStepId === undefined) setUncontrolledId(nextId);
      onStepSelect?.(nextId ? block.step : null, nextId ? block.stepIndex : -1);
    },
    [selectedStepId, props.selectedStepId, onStepSelect],
  );

  return { selectedStepId, handleSelect };
}

function useFinishEffect(
  state: ComputedCircuitState | null,
  onFinish?: (stopped: boolean) => void,
) {
  const finishedKeyRef = useRef<string | null>(null);
  const runKey = state ? `${state.totalSteps}:${state.totalDurationMs}:${state.phase}` : null;

  useEffect(() => {
    if (!state || !onFinish) return;
    if (state.phase !== "done" && state.phase !== "stopped") {
      finishedKeyRef.current = null;
      return;
    }
    if (finishedKeyRef.current === runKey) return;
    finishedKeyRef.current = runKey;
    onFinish(state.phase === "stopped");
  }, [state, runKey, onFinish]);
}

function CircuitStage({
  data,
  state,
  view,
  selectedStepId,
  hoveredStepId,
  onHoverStep,
  onSelectStep,
  onRetry,
}: {
  data: AgentCircuitData;
  state: ComputedCircuitState;
  view: CircuitViewContext;
  selectedStepId: string | null;
  hoveredStepId: string | null;
  onHoverStep: (id: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
  onRetry?: () => void;
}) {
  const activeStep = state.activeStep;
  const activeDurationMs = activeStep
    ? Math.max(260, activeStep.callEnd - activeStep.callStart)
    : 480;

  return (
    <div className={acircStage}>
      <AgentChipPanel data={data} state={state} view={view} onRetry={onRetry} />
      <CircuitWires
        tools={state.tools}
        activeDurationMs={activeDurationMs}
        activeFail={Boolean(activeStep?.step.fail)}
        reducedMotion={view.reducedMotion}
      />
      <ToolCardStack
        tools={state.tools}
        hoveredStepId={hoveredStepId}
        selectedStepId={selectedStepId}
        view={view}
        onHoverStep={onHoverStep}
        onSelectStep={onSelectStep}
      />
    </div>
  );
}

function CircuitBody({
  props,
  status,
  data,
  state,
  view,
  selectedStepId,
  hoveredStepId,
  onHoverStep,
  onSelectStep,
}: {
  props: AgentCircuitBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  data: AgentCircuitData | undefined;
  state: ComputedCircuitState | null;
  view: CircuitViewContext;
  selectedStepId: string | null;
  hoveredStepId: string | null;
  onHoverStep: (id: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
}) {
  return (
    <div className="relative z-10">
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
      >
        {state && data && (
          <CircuitStage
            data={data}
            state={state}
            view={view}
            selectedStepId={selectedStepId}
            hoveredStepId={hoveredStepId}
            onHoverStep={onHoverStep}
            onSelectStep={onSelectStep}
            onRetry={props.onRetry}
          />
        )}
      </DataState>
    </div>
  );
}

export function AgentCircuit<TSource = AgentCircuitData>(props: AgentCircuitProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.tools.length === 0);
  const view = useCircuitView(props);
  const from = props.from ?? 0;
  const autoplay = props.autoplay ?? true;
  const playbackMs = useCircuitPlayback({
    data,
    from,
    autoplay,
    at: props.at,
    enabled: status === "success",
  });
  const state = useMemo(
    () => (status === "success" && data ? evaluateCircuitState(data, from, playbackMs) : null),
    [status, data, from, playbackMs],
  );
  useFinishEffect(state, props.onFinish);

  const [hoveredStepId, setHoveredStepId] = useState<string | null>(null);
  const { selectedStepId, handleSelect } = useStepSelection(props);

  return (
    <article
      aria-label={view.labels.title}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-circuit"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      data-phase={state?.phase}
      className={cn(acircRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <CircuitGridBackdrop />
      <CircuitBody
        props={props}
        status={status}
        data={data}
        state={state}
        view={view}
        selectedStepId={selectedStepId}
        hoveredStepId={hoveredStepId}
        onHoverStep={setHoveredStepId}
        onSelectStep={handleSelect}
      />
    </article>
  );
}
