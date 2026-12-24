// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  ArrowUp,
  ChevronDown,
  Clock,
  CreditCard,
  Database,
  FileText,
  Mail,
  MessageSquare,
  Package,
  ShieldCheck,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type FocusEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

/** 叠卡展开与列表重排使用统一的缓出曲线 */
export const ATQ_STAGE_EASE = [0.32, 0.72, 0, 1] as const;

export const ATQ_STAGE_DURATION = 0.52;

export const ATQ_DIGIT_DURATION = 0.36;

export const ATQ_GLYPH_SPRING = {
  type: "spring",
  stiffness: 460,
  damping: 28,
} as const;

export const AGENT_TASK_QUEUE_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-atq-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-atq-pixel {
  0%, 100% { opacity: 0.32; }
  50% { opacity: 1; }
}
@keyframes matt-atq-spin {
  to { transform: rotate(360deg); }
}
[data-slot="atq-shimmer"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-atq-shimmer 2s linear infinite;
}
[data-slot="atq-pixel-live"] {
  animation: matt-atq-pixel 1.45s ease-in-out infinite;
}
[data-slot="atq-spin"] {
  animation: matt-atq-spin 0.9s linear infinite;
  transform-origin: center;
}
}`;

export const atqRootClass = (className?: string) =>
  cn(
    "relative box-border w-full max-w-[360px] font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const atqCardClass = (surface: AgentTaskQueueSurface) =>
  cn(
    "group/card absolute inset-x-0 top-0 flex h-[108px] flex-col overflow-hidden bg-card px-3.5 py-3 text-card-foreground origin-top",
    surface === "classic"
      ? "rounded-[16px] border border-border-strong shadow-xs"
      : "rounded-[10px] border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_-2px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)]",
  );

export const atqStateWrapClass = (surface: AgentTaskQueueSurface) =>
  cn(
    "w-full bg-card",
    surface === "classic"
      ? "rounded-[16px] border border-border-strong shadow-xs"
      : "rounded-[10px] shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const ATQ_CLS = {
  shell: "grid w-full grid-cols-1 gap-2.5",
  header: "flex h-7 items-center justify-between gap-2 px-1",
  headerLeft: "flex min-w-0 items-center gap-2",
  agentName: "m-0 truncate text-[13px] leading-5 font-medium text-foreground",
  waitingText:
    "inline-flex shrink-0 items-center gap-1 text-xs leading-4 text-muted-foreground tabular-nums",
  toggleBtn:
    "inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-xs leading-4 font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  stageWrap: "relative w-full",
  stageList: "relative m-0 w-full list-none p-0",
  stageOverlayBtn:
    "absolute inset-0 z-10 cursor-pointer appearance-none rounded-[12px] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  cardInner:
    "flex h-full flex-col transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
  cardTopRow: "relative flex h-5 items-center gap-2",
  cardTitle: "m-0 min-w-0 flex-1 truncate text-[13px] leading-5 font-semibold text-card-foreground",
  cardActions:
    "absolute top-1/2 right-0 flex -translate-y-1/2 items-center gap-1 bg-gradient-to-r from-transparent via-card/90 to-card pl-6 opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover/card:opacity-100 group-focus-within/card:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none",
  cardActionBtn:
    "inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border border-border bg-card text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  cardRemoveBtn:
    "inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border border-border bg-card text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-destructive-soft hover:text-destructive focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  cardDesc: "mt-1 mb-0 line-clamp-2 pl-6 text-[12.5px] leading-[18px] text-muted-foreground",
  cardFooter: "mt-auto flex h-[18px] items-center justify-between gap-2 pl-6",
  statusGroup: "inline-flex min-w-0 items-center gap-1.5 text-xs leading-[18px]",
  metricsGroup:
    "inline-flex shrink-0 items-center gap-2 text-xs leading-[18px] text-muted-foreground tabular-nums",
  metricItem: "inline-flex items-center gap-1",
  metricDivider: "h-3 w-[0.5px] shrink-0 bg-border-strong",
  footer: "flex h-[18px] items-center justify-between gap-2 px-1",
  doneToday:
    "inline-flex items-center gap-1 text-xs leading-[18px] text-muted-foreground tabular-nums",
  footerOutput:
    "text-xs leading-[18px] transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
} as const;
export type AgentTaskQueueSurface = "clean" | "classic";

export type TaskQueueJobIcon =
  | "credit-card"
  | "message"
  | "package"
  | "file"
  | "mail"
  | "shield"
  | "database"
  | "terminal"
  | "wrench";

export interface TaskQueueAgent {
  id?: string;
  name: string;
  color?: string;
}

export interface TaskQueueJob {
  id: string;
  title: string;
  description: string;
  icon?: TaskQueueJobIcon;
  progress?: number;
  durationSec?: number;
  durationLabel?: string;
  toolCount?: number;
}

export interface AgentTaskQueueData {
  agent?: TaskQueueAgent;
  jobs: readonly TaskQueueJob[];
  completedToday?: number;
}

export interface AgentTaskQueueLabels extends DataStateLabels {
  retry: string;
  defaultAgentName: string;
  waitingSuffix: string;
  showAll: string;
  collapseStack: string;
  expandStage: string;
  workingNow: string;
  completed: string;
  upNext: string;
  queuedAt: (rank: number) => string;
  prioritize: string;
  remove: string;
  doneTodaySuffix: string;
  serialExecution: string;
  pausedWhileBrowsing: string;
  queueRegionLabel: (agentName: string) => string;
  taskListLabel: string;
  durationAria: (text: string) => string;
  toolsAria: (count: number) => string;
}

export interface AgentTaskQueueBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  agent?: TaskQueueAgent;
  jobs?: readonly TaskQueueJob[];
  completedToday?: number;
  surface?: AgentTaskQueueSurface;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onJobsChange?: (jobs: TaskQueueJob[]) => void;
  onHoldChange?: (held: boolean) => void;
  labels?: Partial<AgentTaskQueueLabels>;
}

export type AgentTaskQueueProps<TSource = AgentTaskQueueData> = AgentTaskQueueBaseProps &
  DataSourceProps<AgentTaskQueueData, TSource>;

export interface TaskQueueCardMotion {
  y: number;
  scale: number;
  opacity: number;
  zIndex: number;
  hiddenInStack: boolean;
}

export interface TaskQueueRenderContext {
  stageId: string;
  surface: AgentTaskQueueSurface;
  labels: AgentTaskQueueLabels;
  reducedMotion: boolean;
}
const ATQ_CARD_HEIGHT = 108;
const ATQ_CARD_GAP = 8;
const ATQ_STACK_STEP = 12;
const ATQ_STACK_VISIBLE = 3;

const DEFAULT_AGENT_TASK_QUEUE_LABELS: AgentTaskQueueLabels = {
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
const buildTaskQueuePixelGrid = (seedKey: string): readonly boolean[] => {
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

const clampTaskProgress = (progress?: number): number | undefined => {
  if (typeof progress !== "number" || !Number.isFinite(progress)) return undefined;
  return Math.min(1, Math.max(0, progress));
};

const formatTaskDuration = (job: TaskQueueJob, isActive: boolean): string => {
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

const computeStageHeight = (jobCount: number, isOpen: boolean): number => {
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

const computeCardMotion = (index: number, total: number, isOpen: boolean): TaskQueueCardMotion => {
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

const prioritizeTaskJob = (jobs: readonly TaskQueueJob[], jobId: string): TaskQueueJob[] => {
  const index = jobs.findIndex((item) => item.id === jobId);
  const first = jobs[0];
  const target = jobs[index];
  if (index < 2 || !first || !target) return [...jobs];
  return [first, target, ...jobs.slice(1, index), ...jobs.slice(index + 1)];
};

const removeTaskJob = (jobs: readonly TaskQueueJob[], jobId: string): TaskQueueJob[] =>
  jobs.filter((item) => item.id !== jobId);

interface TaskQueueDirectInputs {
  agent?: TaskQueueAgent;
  jobs?: readonly TaskQueueJob[];
  completedToday?: number;
}

const hasDirectInput = (direct: TaskQueueDirectInputs): boolean =>
  direct.agent !== undefined || direct.jobs !== undefined || direct.completedToday !== undefined;

const EMPTY_QUEUE_DATA: AgentTaskQueueData = { jobs: [], completedToday: 0 };

const resolveAgentTaskQueueData = (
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

const omitAgentTaskQueueProps = (props: AgentTaskQueueProps<unknown>): ComponentProps<"div"> => {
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
const PIXEL_COORDS = [1.8, 6.2, 10.6] as const;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface TaskQueuePixelMarkProps {
  agent?: TaskQueueAgent;
  working: boolean;
}

function TaskQueuePixelMark({ agent, working }: TaskQueuePixelMarkProps) {
  const seedKey = agent?.id ?? agent?.name ?? "agent-task-queue";
  const cells = useMemo(() => buildTaskQueuePixelGrid(seedKey), [seedKey]);
  const fillColor = agent?.color ?? "var(--ui-palette-blue)";

  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="atq-pixel-mark"
      className="block size-4 shrink-0"
    >
      {cells.map((active, idx) => {
        if (!active) return null;
        const row = Math.floor(idx / 3);
        const col = idx % 3;
        return (
          <rect
            key={idx}
            x={PIXEL_COORDS[col]}
            y={PIXEL_COORDS[row]}
            width={3.6}
            height={3.6}
            rx={0.85}
            fill={fillColor}
            data-slot={working ? "atq-pixel-live" : undefined}
            style={working ? { animationDelay: `${(row + col) * 150}ms` } : undefined}
          />
        );
      })}
    </svg>
  );
}

function DigitColumn({ digit, reducedMotion }: { digit: number; reducedMotion: boolean }) {
  const transition = { duration: reducedMotion ? 0 : ATQ_DIGIT_DURATION, ease: ATQ_STAGE_EASE };
  return (
    <span className="relative inline-block h-[1.25em] w-[0.62em] overflow-hidden align-top">
      <motion.span
        initial={false}
        animate={{ y: `${-digit * 10}%` }}
        transition={transition}
        className="flex flex-col"
      >
        {DIGITS.map((num) => (
          <span key={num} className="flex h-[1.25em] items-center justify-center leading-[1.25em]">
            {num}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

interface DigitRollerProps {
  value: number;
  reducedMotion: boolean;
  slot?: string;
}

function DigitRoller({ value, reducedMotion, slot = "atq-digit-roller" }: DigitRollerProps) {
  const safeValue = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  const chars = String(safeValue).split("");

  return (
    <span
      data-slot={slot}
      data-value={String(safeValue)}
      className="inline-flex items-center tabular-nums"
    >
      <span className="sr-only">{safeValue}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {chars.map((ch, idx) => (
          <DigitColumn
            key={`pos-${chars.length - idx}`}
            digit={Number(ch)}
            reducedMotion={reducedMotion}
          />
        ))}
      </span>
    </span>
  );
}

const JOB_ICON_MAP = {
  "credit-card": CreditCard,
  message: MessageSquare,
  package: Package,
  file: FileText,
  mail: Mail,
  shield: ShieldCheck,
  database: Database,
  terminal: Terminal,
  wrench: Wrench,
} as const;

function TaskJobIcon({ icon = "file" }: { icon?: TaskQueueJobIcon }) {
  const Icon = JOB_ICON_MAP[icon] ?? FileText;
  return (
    <span
      data-slot="atq-job-icon"
      data-icon={icon}
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground"
    >
      <Icon size={14} strokeWidth={1.8} />
    </span>
  );
}
const RING_RADIUS = 6.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function ProgressRingSvg({ progress }: { progress?: number }) {
  const hasValue = progress !== undefined;
  const dashOffset = hasValue ? RING_CIRCUMFERENCE * (1 - progress) : undefined;
  return (
    <svg
      width={13}
      height={13}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="atq-progress-ring"
      data-progress={hasValue ? String(Math.round(progress * 100)) : "indeterminate"}
      className="block size-[13px] shrink-0"
    >
      <circle
        cx={8}
        cy={8}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ui-border-strong)"
        strokeWidth={1.6}
      />
      <circle
        cx={8}
        cy={8}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray={hasValue ? RING_CIRCUMFERENCE : "12 29"}
        strokeDashoffset={dashOffset}
        transform={hasValue ? "rotate(-90 8 8)" : undefined}
        data-slot={hasValue ? undefined : "atq-spin"}
        className="transition-[stroke-dashoffset] duration-(--ui-duration-normal) motion-reduce:transition-none"
      />
    </svg>
  );
}

function DoneCheckSvg({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.span
      data-slot="atq-progress-done"
      initial={reducedMotion ? false : { scale: 0.72, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : ATQ_GLYPH_SPRING}
      className="inline-flex size-[13px] shrink-0 items-center justify-center"
    >
      <svg
        width={13}
        height={13}
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="block size-full"
      >
        <circle cx={8} cy={8} r={7.5} fill="var(--ui-kept, #22a55b)" />
        <path
          d="M4.8 8.2 7 10.4 11.4 5.8"
          fill="none"
          stroke="var(--ui-success-foreground)"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.span>
  );
}

function ActiveCardStatus({
  progress,
  held,
  labels,
  reducedMotion,
}: {
  progress?: number;
  held: boolean;
  labels: AgentTaskQueueLabels;
  reducedMotion: boolean;
}) {
  const ratio = clampTaskProgress(progress);
  const done = ratio !== undefined && ratio >= 1;
  return (
    <span data-slot="atq-card-status" className="inline-flex min-w-0 items-center gap-1.5">
      {done ? <DoneCheckSvg reducedMotion={reducedMotion} /> : <ProgressRingSvg progress={ratio} />}
      <span
        data-slot={!done && !held ? "atq-shimmer" : "atq-status-text"}
        className={
          done ? "truncate font-medium text-success" : "truncate font-medium text-muted-foreground"
        }
      >
        {done ? labels.completed : labels.workingNow}
      </span>
    </span>
  );
}

function UpNextCardStatus({ label }: { label: string }) {
  return (
    <span data-slot="atq-card-status" className="inline-flex min-w-0 items-center gap-1.5">
      <svg
        width={13}
        height={13}
        viewBox="0 0 16 16"
        aria-hidden="true"
        data-slot="atq-status-next"
        className="block size-[13px] shrink-0"
      >
        <circle cx={8} cy={8} r={6} fill="none" stroke="var(--ui-signal)" strokeWidth={1.5} />
        <path d="M8 2 A6 6 0 0 0 8 14 Z" fill="var(--ui-signal)" />
      </svg>
      <span data-slot="atq-status-text" className="truncate font-medium text-signal">
        {label}
      </span>
    </span>
  );
}

function QueuedCardStatus({ label }: { label: string }) {
  return (
    <span data-slot="atq-card-status" className="inline-flex min-w-0 items-center gap-1.5">
      <svg
        width={13}
        height={13}
        viewBox="0 0 16 16"
        aria-hidden="true"
        data-slot="atq-status-queued"
        className="block size-[13px] shrink-0"
      >
        <circle
          cx={8}
          cy={8}
          r={6}
          fill="none"
          stroke="var(--ui-muted-foreground)"
          strokeWidth={1.4}
          strokeDasharray="2.6 2.4"
          strokeLinecap="round"
        />
      </svg>
      <span data-slot="atq-status-text" className="truncate text-muted-foreground">
        {label}
      </span>
    </span>
  );
}

interface TaskCardStatusProps {
  index: number;
  progress?: number;
  held: boolean;
  labels: AgentTaskQueueLabels;
  reducedMotion: boolean;
}

function TaskCardStatus({ index, progress, held, labels, reducedMotion }: TaskCardStatusProps) {
  if (index === 0) {
    return (
      <ActiveCardStatus
        progress={progress}
        held={held}
        labels={labels}
        reducedMotion={reducedMotion}
      />
    );
  }
  if (index === 1) return <UpNextCardStatus label={labels.upNext} />;
  return <QueuedCardStatus label={labels.queuedAt(index)} />;
}
interface TaskCardActionsProps {
  index: number;
  jobId: string;
  labels: AgentTaskQueueLabels;
  onPrioritize: (jobId: string) => void;
  onRemove: (jobId: string) => void;
}

function TaskCardActions({ index, jobId, labels, onPrioritize, onRemove }: TaskCardActionsProps) {
  return (
    <div data-slot="atq-card-actions" className={ATQ_CLS.cardActions}>
      {index >= 2 ? (
        <button
          type="button"
          aria-label={labels.prioritize}
          title={labels.prioritize}
          data-slot="atq-prioritize-btn"
          onClick={() => onPrioritize(jobId)}
          className={ATQ_CLS.cardActionBtn}
        >
          <ArrowUp size={13} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : null}
      <button
        type="button"
        aria-label={labels.remove}
        title={labels.remove}
        data-slot="atq-remove-btn"
        onClick={() => onRemove(jobId)}
        className={ATQ_CLS.cardRemoveBtn}
      >
        <X size={13} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}

interface TaskCardMetricsProps {
  job: TaskQueueJob;
  isActive: boolean;
  labels: AgentTaskQueueLabels;
}

function TaskCardMetrics({ job, isActive, labels }: TaskCardMetricsProps) {
  const durationText = formatTaskDuration(job, isActive);
  const toolCount =
    typeof job.toolCount === "number" && Number.isFinite(job.toolCount) ? job.toolCount : undefined;
  if (!durationText && toolCount === undefined) return null;

  return (
    <div data-slot="atq-card-metrics" className={ATQ_CLS.metricsGroup}>
      {durationText ? (
        <span className={ATQ_CLS.metricItem} aria-label={labels.durationAria(durationText)}>
          <Clock size={12} strokeWidth={1.8} aria-hidden="true" />
          <span>{durationText}</span>
        </span>
      ) : null}
      {durationText && toolCount !== undefined ? (
        <span aria-hidden="true" className={ATQ_CLS.metricDivider} />
      ) : null}
      {toolCount !== undefined ? (
        <span className={ATQ_CLS.metricItem} aria-label={labels.toolsAria(toolCount)}>
          <Wrench size={12} strokeWidth={1.8} aria-hidden="true" />
          <span>{toolCount}</span>
        </span>
      ) : null}
    </div>
  );
}

const buildCardTransitionProps = (
  spec: TaskQueueCardMotion,
  index: number,
  reducedMotion: boolean,
) => ({
  initial: reducedMotion ? (false as const) : { y: spec.y + 12, scale: 0.96, opacity: 0 },
  animate: { y: spec.y, scale: spec.scale, opacity: spec.opacity },
  exit: reducedMotion
    ? { opacity: 0 }
    : { y: index === 0 ? -18 : spec.y - 12, scale: 0.97, opacity: 0 },
  transition: { duration: reducedMotion ? 0 : ATQ_STAGE_DURATION, ease: ATQ_STAGE_EASE },
});

interface TaskCardContentProps {
  job: TaskQueueJob;
  index: number;
  agent?: TaskQueueAgent;
  held: boolean;
  showActions: boolean;
  hiddenInStack: boolean;
  ctx: TaskQueueRenderContext;
  onPrioritize: (jobId: string) => void;
  onRemove: (jobId: string) => void;
}

function TaskCardContent(props: TaskCardContentProps) {
  const { job, index, agent, held, showActions, hiddenInStack, ctx } = props;
  const ratio = clampTaskProgress(job.progress);
  const working = index === 0 && !(ratio !== undefined && ratio >= 1) && !held;

  return (
    <div
      data-slot="atq-card-inner"
      aria-hidden={hiddenInStack || undefined}
      className={cn(ATQ_CLS.cardInner, hiddenInStack ? "opacity-0" : "opacity-100")}
    >
      <div className={ATQ_CLS.cardTopRow}>
        {index === 0 ? (
          <TaskQueuePixelMark agent={agent} working={working} />
        ) : (
          <TaskJobIcon icon={job.icon} />
        )}
        <p className={ATQ_CLS.cardTitle}>{job.title}</p>
        {showActions ? (
          <TaskCardActions
            index={index}
            jobId={job.id}
            labels={ctx.labels}
            onPrioritize={props.onPrioritize}
            onRemove={props.onRemove}
          />
        ) : null}
      </div>
      <p className={ATQ_CLS.cardDesc}>{job.description}</p>
      <div className={ATQ_CLS.cardFooter}>
        <div className={ATQ_CLS.statusGroup}>
          <TaskCardStatus
            index={index}
            progress={job.progress}
            held={held}
            labels={ctx.labels}
            reducedMotion={ctx.reducedMotion}
          />
        </div>
        <TaskCardMetrics job={job} isActive={index === 0} labels={ctx.labels} />
      </div>
    </div>
  );
}

interface TaskQueueCardProps {
  job: TaskQueueJob;
  index: number;
  total: number;
  agent?: TaskQueueAgent;
  isOpen: boolean;
  held: boolean;
  editable: boolean;
  ctx: TaskQueueRenderContext;
  onPrioritize: (jobId: string) => void;
  onRemove: (jobId: string) => void;
}

function TaskQueueCard(props: TaskQueueCardProps) {
  const { job, index, total, isOpen, editable, ctx } = props;
  const spec = computeCardMotion(index, total, isOpen);
  const motionProps = buildCardTransitionProps(spec, index, ctx.reducedMotion);
  const showActions = isOpen && editable && index >= 1;

  return (
    <motion.li
      data-slot="atq-card"
      data-job-id={job.id}
      data-position={String(index)}
      data-hidden-stack={spec.hiddenInStack ? "true" : "false"}
      {...motionProps}
      style={{ zIndex: spec.zIndex }}
      className={cn(atqCardClass(ctx.surface), spec.opacity === 0 && "pointer-events-none")}
    >
      <TaskCardContent
        job={job}
        index={index}
        agent={props.agent}
        held={props.held}
        showActions={showActions}
        hiddenInStack={spec.hiddenInStack}
        ctx={ctx}
        onPrioritize={props.onPrioritize}
        onRemove={props.onRemove}
      />
    </motion.li>
  );
}
interface TaskQueueHeaderProps {
  agent?: TaskQueueAgent;
  agentName: string;
  waitingCount: number;
  working: boolean;
  isOpen: boolean;
  ctx: TaskQueueRenderContext;
  onToggleOpen: () => void;
}

function TaskQueueHeader({
  agent,
  agentName,
  waitingCount,
  working,
  isOpen,
  ctx,
  onToggleOpen,
}: TaskQueueHeaderProps) {
  return (
    <div data-slot="atq-header" className={ATQ_CLS.header}>
      <div className={ATQ_CLS.headerLeft}>
        <TaskQueuePixelMark agent={agent} working={working} />
        <h3 className={ATQ_CLS.agentName}>{agentName}</h3>
        <span data-slot="atq-waiting" className={ATQ_CLS.waitingText}>
          <DigitRoller
            value={waitingCount}
            reducedMotion={ctx.reducedMotion}
            slot="atq-waiting-count"
          />
          <span>{ctx.labels.waitingSuffix}</span>
        </span>
      </div>
      {waitingCount > 0 ? (
        <button
          type="button"
          data-slot="atq-toggle-btn"
          aria-expanded={isOpen}
          aria-controls={ctx.stageId}
          onClick={onToggleOpen}
          className={ATQ_CLS.toggleBtn}
        >
          <span>{isOpen ? ctx.labels.collapseStack : ctx.labels.showAll}</span>
          <ChevronDown
            size={13}
            strokeWidth={2}
            aria-hidden="true"
            className={cn(
              "transition-transform duration-(--ui-duration-normal) motion-reduce:transition-none",
              isOpen && "rotate-180",
            )}
          />
        </button>
      ) : null}
    </div>
  );
}

interface TaskQueueFooterProps {
  completedToday: number;
  held: boolean;
  ctx: TaskQueueRenderContext;
}

function TaskQueueFooter({ completedToday, held, ctx }: TaskQueueFooterProps) {
  return (
    <div data-slot="atq-footer" className={ATQ_CLS.footer}>
      <span data-slot="atq-done-today" className={ATQ_CLS.doneToday}>
        <DigitRoller
          value={completedToday}
          reducedMotion={ctx.reducedMotion}
          slot="atq-done-count"
        />
        <span>{ctx.labels.doneTodaySuffix}</span>
      </span>
      <output
        data-slot="atq-footer-status"
        data-held={held ? "true" : "false"}
        className={cn(
          ATQ_CLS.footerOutput,
          held ? "font-medium text-foreground" : "text-muted-foreground",
        )}
      >
        {held ? ctx.labels.pausedWhileBrowsing : ctx.labels.serialExecution}
      </output>
    </div>
  );
}
function useTaskQueueHold(activeOpen: boolean, onHoldChange?: (held: boolean) => void) {
  const [hovered, setHovered] = useState(false);
  const [focusedWithin, setFocusedWithin] = useState(false);
  const held = activeOpen && (hovered || focusedWithin);
  const prevHeldRef = useRef(false);

  useEffect(() => {
    if (prevHeldRef.current === held) return;
    prevHeldRef.current = held;
    onHoldChange?.(held);
  }, [held, onHoldChange]);

  const onMouseEnter = useCallback(() => setHovered(true), []);
  const onMouseLeave = useCallback(() => setHovered(false), []);
  const onFocus = useCallback(() => setFocusedWithin(true), []);
  const onBlur = useCallback((event: FocusEvent<HTMLOListElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocusedWithin(false);
    }
  }, []);
  const resetHold = useCallback(() => {
    setHovered(false);
    setFocusedWithin(false);
  }, []);

  return { held, onMouseEnter, onMouseLeave, onFocus, onBlur, resetHold };
}

function useTaskQueueModel<TSource>(props: AgentTaskQueueProps<TSource>) {
  const stageId = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const surface = props.surface ?? "clean";
  const adapted = useAdaptedData<AgentTaskQueueData, TSource>(props);
  const { agent, jobs, completedToday, onOpenChange } = props;
  const resolved = resolveAgentTaskQueueData({ agent, jobs, completedToday }, adapted);
  const status = resolveDataStatus(props.status, !resolved || resolved.jobs.length === 0);
  const labels = useMemo<AgentTaskQueueLabels>(
    () => ({ ...DEFAULT_AGENT_TASK_QUEUE_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalOpen, setInternalOpen] = useState(Boolean(props.defaultOpen));
  const isControlled = props.open !== undefined;
  const waitingCount = resolved ? Math.max(0, resolved.jobs.length - 1) : 0;
  const activeOpen = (props.open ?? internalOpen) && waitingCount > 0;
  const hold = useTaskQueueHold(activeOpen, props.onHoldChange);

  const setOpen = useCallback(
    (next: boolean) => {
      if (!next) hold.resetHold();
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [hold, isControlled, onOpenChange],
  );

  const ctx = useMemo<TaskQueueRenderContext>(
    () => ({ stageId, surface, labels, reducedMotion }),
    [stageId, surface, labels, reducedMotion],
  );

  return { resolved, status, labels, surface, waitingCount, activeOpen, setOpen, hold, ctx };
}

interface TaskQueueStageProps {
  data: AgentTaskQueueData;
  waitingCount: number;
  isOpen: boolean;
  hold: ReturnType<typeof useTaskQueueHold>;
  ctx: TaskQueueRenderContext;
  editable: boolean;
  onExpand: () => void;
  onPrioritize: (jobId: string) => void;
  onRemove: (jobId: string) => void;
}

function StageExpandOverlay({
  ctx,
  onExpand,
}: {
  ctx: TaskQueueRenderContext;
  onExpand: () => void;
}) {
  return (
    <button
      type="button"
      data-slot="atq-stage-expand"
      aria-label={ctx.labels.expandStage}
      aria-expanded={false}
      aria-controls={ctx.stageId}
      onClick={onExpand}
      className={ATQ_CLS.stageOverlayBtn}
    />
  );
}

function TaskQueueStage(p: TaskQueueStageProps) {
  const { data, waitingCount, isOpen, hold, ctx, editable } = p;
  const stageHeight = computeStageHeight(data.jobs.length, isOpen);
  const transition = {
    duration: ctx.reducedMotion ? 0 : ATQ_STAGE_DURATION,
    ease: ATQ_STAGE_EASE,
  };

  return (
    <div className={ATQ_CLS.stageWrap}>
      <motion.ol
        id={ctx.stageId}
        aria-label={ctx.labels.taskListLabel}
        data-slot="atq-stage"
        initial={false}
        animate={{ height: stageHeight }}
        transition={transition}
        onMouseEnter={hold.onMouseEnter}
        onMouseLeave={hold.onMouseLeave}
        onFocus={hold.onFocus}
        onBlur={hold.onBlur}
        className={ATQ_CLS.stageList}
      >
        <AnimatePresence initial={false}>
          {data.jobs.map((job, index) => (
            <TaskQueueCard
              key={job.id}
              job={job}
              index={index}
              total={data.jobs.length}
              agent={data.agent}
              isOpen={isOpen}
              held={hold.held}
              editable={editable}
              ctx={ctx}
              onPrioritize={p.onPrioritize}
              onRemove={p.onRemove}
            />
          ))}
        </AnimatePresence>
      </motion.ol>
      {!isOpen && waitingCount > 0 ? <StageExpandOverlay ctx={ctx} onExpand={p.onExpand} /> : null}
    </div>
  );
}

interface AgentTaskQueueViewProps {
  data: AgentTaskQueueData;
  waitingCount: number;
  isOpen: boolean;
  setOpen: (next: boolean) => void;
  hold: ReturnType<typeof useTaskQueueHold>;
  ctx: TaskQueueRenderContext;
  onJobsChange?: (jobs: TaskQueueJob[]) => void;
}

function AgentTaskQueueView(p: AgentTaskQueueViewProps) {
  const { data, waitingCount, isOpen, setOpen, hold, ctx, onJobsChange } = p;
  const agentName = data.agent?.name ?? ctx.labels.defaultAgentName;
  const firstRatio = clampTaskProgress(data.jobs[0]?.progress);
  const working = !(firstRatio !== undefined && firstRatio >= 1) && !hold.held;

  const handleToggle = useCallback(() => setOpen(!isOpen), [isOpen, setOpen]);
  const handleExpand = useCallback(() => setOpen(true), [setOpen]);
  const handlePrioritize = useCallback(
    (jobId: string) => onJobsChange?.(prioritizeTaskJob(data.jobs, jobId)),
    [data.jobs, onJobsChange],
  );
  const handleRemove = useCallback(
    (jobId: string) => onJobsChange?.(removeTaskJob(data.jobs, jobId)),
    [data.jobs, onJobsChange],
  );

  return (
    <section aria-label={ctx.labels.queueRegionLabel(agentName)} className={ATQ_CLS.shell}>
      <TaskQueueHeader
        agent={data.agent}
        agentName={agentName}
        waitingCount={waitingCount}
        working={working}
        isOpen={isOpen}
        ctx={ctx}
        onToggleOpen={handleToggle}
      />
      <TaskQueueStage
        data={data}
        waitingCount={waitingCount}
        isOpen={isOpen}
        hold={hold}
        ctx={ctx}
        editable={Boolean(onJobsChange)}
        onExpand={handleExpand}
        onPrioritize={handlePrioritize}
        onRemove={handleRemove}
      />
      <TaskQueueFooter completedToday={data.completedToday ?? 0} held={hold.held} ctx={ctx} />
    </section>
  );
}

export function AgentTaskQueue<TSource = AgentTaskQueueData>(props: AgentTaskQueueProps<TSource>) {
  const model = useTaskQueueModel(props);

  return (
    <div
      data-slot="agent-task-queue"
      data-surface={model.surface}
      data-status={model.status}
      data-open={model.activeOpen ? "true" : "false"}
      data-held={model.hold.held ? "true" : "false"}
      aria-busy={model.status === "loading" || undefined}
      className={atqRootClass(props.className)}
      {...omitAgentTaskQueueProps(props as AgentTaskQueueProps<unknown>)}
    >
      <style>{AGENT_TASK_QUEUE_CSS}</style>
      <DataState
        status={model.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={model.labels}
        skeletonRows={3}
        className={atqStateWrapClass(model.surface)}
      >
        {model.resolved && model.resolved.jobs.length > 0 ? (
          <AgentTaskQueueView
            data={model.resolved}
            waitingCount={model.waitingCount}
            isOpen={model.activeOpen}
            setOpen={model.setOpen}
            hold={model.hold}
            ctx={model.ctx}
            onJobsChange={props.onJobsChange}
          />
        ) : null}
      </DataState>
    </div>
  );
}
