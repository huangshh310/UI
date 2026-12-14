// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * FanoutGrid：把一次大任务分发给多个 worker 的实时网格。
 * 每个任务是一格：按状态着色，支持筛选、重试、成本与剩余时间汇总，
 * 键盘或鼠标悬停查看详情，进度按 10% 步进礼貌播报。
 */

import { cn } from "@/lib/utils";
import { Inbox, RefreshCw, Share2 } from "lucide-react";
import {
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export interface FanoutGridStatusMeta {
  /** 详情胶囊与图例里的英文状态名。 */
  label: string;
  /** 网格格子的底色与描边。 */
  cell: string;
  /** 图例色块的底色与描边。 */
  swatch: string;
  /** 详情状态胶囊的底色与文字色。 */
  pill: string;
}

export const FANOUT_GRID_STATUS_META: Record<FanoutTaskStatus, FanoutGridStatusMeta> = {
  queued: {
    label: "Queued",
    cell: "bg-muted/70 ring-border/40 data-[on=true]:ring-muted-foreground",
    swatch: "bg-muted ring-border",
    pill: "bg-muted text-muted-foreground",
  },
  running: {
    label: "Running",
    cell: "bg-trail/15 ring-trail/35 data-[on=true]:ring-trail-strong dark:bg-trail/20",
    swatch: "bg-trail/25 ring-trail/40",
    pill: "bg-trail/15 text-trail-strong",
  },
  retrying: {
    label: "Retrying",
    cell: "bg-warning/20 ring-warning/40 data-[on=true]:ring-warning dark:bg-warning/25",
    swatch: "bg-warning/30 ring-warning/45",
    pill: "bg-warning/15 text-warning",
  },
  done: {
    label: "Done",
    cell: "bg-success/15 ring-success/15 data-[on=true]:ring-success dark:bg-success/25",
    swatch: "bg-success/30 ring-success/45",
    pill: "bg-success/15 text-success",
  },
  failed: {
    label: "Failed",
    cell: "bg-destructive/20 ring-destructive/45 data-[on=true]:ring-destructive dark:bg-destructive/25",
    swatch: "bg-destructive/30 ring-destructive/50",
    pill: "bg-destructive/15 text-destructive",
  },
};

export const FANOUT_GRID_LEGEND_STATUSES = ["done", "running", "retrying", "failed"] as const;

export const fanoutGridRoot =
  "@container box-border w-full min-w-0 font-sans text-[13px] leading-5 text-foreground [&_*]:box-border";
export const fanoutGridBar = "mb-4 flex flex-wrap items-center gap-x-2 gap-y-1";
export const fanoutGridMark =
  "inline-grid size-4 shrink-0 place-items-center text-trail-strong [&_svg]:size-4";
export const fanoutGridTitle = "min-w-0 truncate text-[13px] leading-5 font-medium text-foreground";
export const fanoutGridJob = "min-w-0 truncate text-[13px] leading-5 text-muted-foreground";
export const fanoutGridSum =
  "ml-auto flex flex-wrap items-center gap-x-3.5 gap-y-0.5 text-xs leading-4 text-muted-foreground tabular-nums @max-[520px]:w-full @max-[520px]:justify-between";
export const fanoutGridSumStrong = "font-semibold text-foreground";
export const fanoutGridPanel =
  "relative grid gap-4 rounded-xl border border-solid border-border/40 bg-card p-4 pt-4 pb-3.5 text-card-foreground shadow-sm @max-[520px]:gap-3 @max-[520px]:p-3";
export const fanoutGridGrid =
  "grid grid-cols-[repeat(auto-fill,minmax(13.5px,1fr))] gap-[3px] rounded-lg p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card @max-[520px]:grid-cols-[repeat(auto-fill,minmax(10px,1fr))] @max-[520px]:gap-[3px]";
export const fanoutGridCell =
  "relative aspect-square min-w-0 overflow-hidden rounded-[3px] ring-1 ring-inset transition-[background-color,box-shadow,opacity,transform] duration-(--ui-duration-normal) ease-(--ui-ease-out) data-[on=true]:scale-[1.3] data-[dim=true]:opacity-20 motion-reduce:transition-none";
export const fanoutGridShine =
  "pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-primary-foreground/55 to-transparent";
export const fanoutGridFoot = "flex flex-wrap items-center gap-x-3 gap-y-2";
export const fanoutGridLegend = "flex flex-wrap items-center gap-x-0.5 gap-y-1 -ml-1.5";
export const fanoutGridKey =
  "flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 font-sans text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-accent aria-pressed:text-foreground motion-reduce:transition-none";
export const fanoutGridKeyCount = "font-medium text-foreground";
export const fanoutGridSwatch = "inline-block size-2.5 shrink-0 rounded-[3px] ring-1 ring-inset";
export const fanoutGridRetry =
  "ml-auto flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 font-sans text-xs leading-4 font-medium text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none [&_svg]:size-3.5";
export const fanoutGridTip =
  "absolute z-(--ui-z-tooltip) grid min-w-[168px] max-w-[min(300px,calc(100%_-_16px))] gap-0.5 rounded-xl border border-solid border-border bg-popover p-2.5 text-left text-popover-foreground shadow-md";
export const fanoutGridTipHead = "flex items-start gap-2";
export const fanoutGridTipLabel =
  "min-w-0 text-[13px] leading-5 font-medium break-words text-foreground";
export const fanoutGridTipPill =
  "mt-px shrink-0 rounded-sm px-1.5 text-[11px] leading-[18px] font-medium";
export const fanoutGridTipMeta = "text-xs leading-4 text-muted-foreground";
export const fanoutGridTipResult =
  "mt-0.5 text-[12.5px] leading-[18px] break-words whitespace-pre-line text-foreground/80";
export const fanoutGridTipError = "mt-0.5 text-xs leading-4 break-words text-destructive";
export const fanoutGridEmpty =
  "grid min-h-[96px] place-items-center rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-center";
export const fanoutGridEmptyIcon = "mx-auto mb-1.5 size-4 text-muted-foreground";
export const fanoutGridEmptyTitle = "m-0 text-[13px] leading-5 font-medium text-foreground";
export const fanoutGridEmptyText = "m-0 mt-0.5 text-xs leading-4 text-muted-foreground";

export const fanoutGridMotion = `
@keyframes ui-fanout-shine { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
@keyframes ui-fanout-cell-in { from { opacity: 0; transform: scale(0.75); } }
@keyframes ui-fanout-tip-in { from { opacity: 0; transform: scale(0.97) translateY(3px); } }
@media (prefers-reduced-motion: no-preference) {
  [data-slot="fan-out-grid"] [data-slot="fan-out-grid-shine"] { animation: ui-fanout-shine calc(var(--ui-duration-slow) * 4) linear infinite; }
  [data-slot="fan-out-grid"] [data-slot="fan-out-grid-cell"] { animation: ui-fanout-cell-in var(--ui-duration-normal) var(--ui-ease-out); }
  [data-slot="fan-out-grid"] [data-slot="fan-out-grid-tip"] { animation: ui-fanout-tip-in var(--ui-duration-fast) var(--ui-ease-out); }
}`;
/** 单个任务的状态，对应网格格子的颜色与图例。 */
export type FanoutTaskStatus = "queued" | "running" | "retrying" | "done" | "failed";

/** 网格里的一个任务；start / end 是相对任务开始时刻的毫秒数。 */
export interface FanoutTask {
  /** 稳定标识，用于重试与选中回调。 */
  id: string;
  /** 格子详情里显示的名称。 */
  label: string;
  /** 当前状态。 */
  status: FanoutTaskStatus;
  /** 处理该任务的 worker 名称。 */
  worker?: string;
  /** 开始时间（毫秒，相对任务开始）。 */
  start?: number;
  /** 结束时间（毫秒，相对任务开始）。 */
  end?: number;
  /** 该任务费用。 */
  cost?: number;
  /** 尝试次数；大于等于 2 时显示在详情里。 */
  attempts?: number;
  /** 任务产出摘要。 */
  result?: string;
  /** 失败或重试原因。 */
  error?: string;
}

export interface FanoutGridProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  /** 按格子顺序排列的任务列表。 */
  tasks: readonly FanoutTask[];
  /** 整体任务说明，显示在标题旁。 */
  job?: string;
  /** 并发 worker 数；缺省时取当前运行中的任务数。 */
  workers?: number;
  /** 当前时钟（毫秒，相对任务开始），用于耗时与剩余时间估算。 */
  now?: number;
  /** 存在失败任务时显示 Retry failed，并回传失败任务 id。 */
  onRetry?: (ids: string[]) => void;
  /** 点击或按 Enter / 空格固定任务时回传任务；释放时回传 null。 */
  onSelect?: (task: FanoutTask | null) => void;
  /** 格式化所有费用，默认美元。 */
  formatCost?: (amount: number) => string;
  /** 顶部标题，默认 "Fan-out"。 */
  title?: string;
  /** 标题前的小图标。 */
  icon?: ReactNode;
}
interface FanoutGridCellsProps {
  tasks: readonly FanoutTask[];
  activeIndex: number | null;
  pinned: boolean;
  filter: FanoutTaskStatus | null;
  onHover: (index: number) => void;
  onLeave: (index: number) => void;
  onClickCell: (index: number) => void;
}

function FanoutGridCells(props: FanoutGridCellsProps) {
  const { tasks, activeIndex, pinned, filter, onHover, onLeave, onClickCell } = props;
  return tasks.map((task, index) => {
    const isActive = activeIndex === index;
    const meta = FANOUT_GRID_STATUS_META[task.status];
    return (
      <span
        key={task.id}
        aria-hidden="true"
        data-slot="fan-out-grid-cell"
        data-status={task.status}
        data-index={index}
        data-on={isActive ? "true" : undefined}
        data-pinned={isActive && pinned ? "true" : undefined}
        data-dim={filter !== null && task.status !== filter ? "true" : undefined}
        className={cn(fanoutGridCell, meta.cell)}
        onPointerEnter={() => onHover(index)}
        onPointerLeave={() => onLeave(index)}
        onClick={() => onClickCell(index)}
      >
        {task.status === "running" && (
          <span data-slot="fan-out-grid-shine" aria-hidden="true" className={fanoutGridShine} />
        )}
      </span>
    );
  });
}

interface FanoutGridTooltipProps {
  id: string;
  task: FanoutTask;
  now: number;
  formatCost: (amount: number) => string;
  placement: FanoutTipPlacement | null;
  tooltipRef: Ref<HTMLDivElement>;
}

function FanoutGridTooltip(props: FanoutGridTooltipProps) {
  const { id, task, now, formatCost, placement, tooltipRef } = props;
  const meta = FANOUT_GRID_STATUS_META[task.status];
  const metaText = fanoutTaskMeta(task, now, formatCost);
  return (
    <div
      ref={tooltipRef}
      id={id}
      role="tooltip"
      data-slot="fan-out-grid-tip"
      data-status={task.status}
      data-side={placement?.side ?? "below"}
      className={fanoutGridTip}
      style={{ left: placement?.left ?? 8, top: placement?.top ?? 8 }}
    >
      <span className={fanoutGridTipHead}>
        <span className={fanoutGridTipLabel} dir="auto">
          {task.label}
        </span>
        <span className={cn(fanoutGridTipPill, meta.pill)}>{meta.label}</span>
      </span>
      {metaText && (
        <span className={fanoutGridTipMeta} dir="auto">
          {metaText}
        </span>
      )}
      {task.error && (
        <span className={fanoutGridTipError} dir="auto">
          {task.error}
        </span>
      )}
      {task.result && (
        <span className={fanoutGridTipResult} dir="auto">
          {task.result}
        </span>
      )}
    </div>
  );
}
interface FanoutGridBarProps {
  title: string;
  job?: string;
  icon?: ReactNode;
  summary: FanoutGridSummary;
  formatCost: (amount: number) => string;
}

function FanoutGridBar({ title, job, icon, summary, formatCost }: FanoutGridBarProps) {
  const timeLabel = fanoutTimeLabel(summary);
  return (
    <header data-slot="fan-out-grid-bar" className={fanoutGridBar}>
      <span className={fanoutGridMark} aria-hidden="true">
        {icon ?? <Share2 aria-hidden="true" />}
      </span>
      <span data-slot="fan-out-grid-title" className={fanoutGridTitle} title={title}>
        {title}
      </span>
      {job && (
        <span className={fanoutGridJob} dir="auto" title={job}>
          {job}
        </span>
      )}
      <span data-slot="fan-out-grid-sum" className={fanoutGridSum}>
        <span data-slot="fan-out-grid-progress">
          <b className={fanoutGridSumStrong}>{summary.done}</b> / {summary.total}
        </span>
        <span>
          <b className={fanoutGridSumStrong}>{formatCost(summary.cost)}</b>
        </span>
        {timeLabel && <span data-slot="fan-out-grid-time">{timeLabel}</span>}
      </span>
    </header>
  );
}

function FanoutGridEmpty() {
  return (
    <div data-slot="fan-out-grid-empty" className={fanoutGridEmpty}>
      <div>
        <Inbox aria-hidden="true" className={fanoutGridEmptyIcon} />
        <p className={fanoutGridEmptyTitle}>No tasks yet</p>
        <p className={fanoutGridEmptyText}>Queued tasks will fill in as the fan-out runs.</p>
      </div>
    </div>
  );
}
const FANOUT_ACTIVATION_KEYS: readonly string[] = ["Enter", " ", "Spacebar"];

interface FanoutGridSelection {
  activeIndex: number | null;
  activeTask: FanoutTask | undefined;
  pinned: boolean;
  setActiveIndex: (index: number | null) => void;
  setPinned: (value: boolean) => void;
  onHover: (index: number) => void;
  onLeave: (index: number) => void;
  onClickCell: (index: number) => void;
}

interface FanoutGridKeyboard {
  handleGridKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  handleRootKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  handleGridBlur: (event: FocusEvent<HTMLDivElement>) => void;
}

function useFanoutSelection(
  tasks: readonly FanoutTask[],
  onSelect: ((task: FanoutTask | null) => void) | undefined,
  gridRef: RefObject<HTMLDivElement | null>,
): FanoutGridSelection {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pinned, setPinned] = useState(false);
  const found = activeId === null ? -1 : tasks.findIndex((task) => task.id === activeId);
  const activeIndex = found >= 0 ? found : null;
  const activeTask = found >= 0 ? tasks[found] : undefined;
  const isPinned = pinned && activeTask !== undefined;
  const setActiveIndex = (index: number | null) => {
    setActiveId(index === null ? null : (tasks[index]?.id ?? null));
  };
  const onHover = (index: number) => {
    if (!isPinned && tasks[index]) setActiveId(tasks[index].id);
  };
  const onLeave = (index: number) => {
    if (!isPinned && activeIndex === index) setActiveId(null);
  };
  const onClickCell = (index: number) => {
    gridRef.current?.focus({ preventScroll: true });
    const task = tasks[index];
    if (!task) return;
    if (isPinned && activeIndex === index) {
      setActiveId(null);
      setPinned(false);
      onSelect?.(null);
      return;
    }
    setActiveId(task.id);
    setPinned(true);
    onSelect?.(task);
  };
  return {
    activeIndex,
    activeTask,
    pinned: isPinned,
    setActiveIndex,
    setPinned,
    onHover,
    onLeave,
    onClickCell,
  };
}

function useFanoutKeyboard(
  tasks: readonly FanoutTask[],
  selection: FanoutGridSelection,
  onSelect: ((task: FanoutTask | null) => void) | undefined,
  gridRef: RefObject<HTMLDivElement | null>,
): FanoutGridKeyboard {
  const { activeIndex, activeTask, pinned, setActiveIndex, setPinned } = selection;
  const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { key } = event;
    if (FANOUT_ACTIVATION_KEYS.includes(key)) {
      if (!activeTask) return;
      event.preventDefault();
      const nextPinned = !pinned;
      setPinned(nextPinned);
      onSelect?.(nextPinned ? activeTask : null);
      return;
    }
    if (key === "Escape" || tasks.length === 0) return;
    const next = fanoutNextIndex(key, activeIndex, tasks.length, fanoutColumns(gridRef.current));
    if (next === null) return;
    event.preventDefault();
    if (pinned) onSelect?.(null);
    setPinned(false);
    setActiveIndex(next);
  };
  const handleRootKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !activeTask) return;
    event.preventDefault();
    if (pinned) onSelect?.(null);
    setActiveIndex(null);
    setPinned(false);
  };
  const handleGridBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (pinned || activeIndex === null) return;
    const next = event.relatedTarget as Node | null;
    if (!next || !event.currentTarget.contains(next)) setActiveIndex(null);
  };
  return { handleGridKeyDown, handleRootKeyDown, handleGridBlur };
}

function useFanoutAnnouncement(tasks: readonly FanoutTask[], done: number, failed: number): string {
  const [announcement, setAnnouncement] = useState(() => fanoutAnnouncement(tasks, done, failed));
  const stepRef = useRef(fanoutProgressStep(tasks, done));
  const finishedRef = useRef(tasks.length > 0 && done === tasks.length);
  const countRef = useRef(tasks.length);
  useEffect(() => {
    const wasEmpty = countRef.current === 0;
    countRef.current = tasks.length;
    if (tasks.length === 0) {
      stepRef.current = 0;
      finishedRef.current = false;
      // oxlint-disable-next-line react/set-state-in-effect -- 清空播报区域，避免残留上一轮进度
      setAnnouncement((prev) => (prev === "" ? prev : ""));
      return;
    }
    const step = fanoutProgressStep(tasks, done);
    const finished = done === tasks.length;
    if (wasEmpty || step !== stepRef.current || finished !== finishedRef.current) {
      stepRef.current = step;
      finishedRef.current = finished;
      // oxlint-disable-next-line react/set-state-in-effect -- 进度播报按 10% 步进节流，需要跨渲染保留上一档位
      setAnnouncement(fanoutAnnouncement(tasks, done, failed));
    }
  }, [tasks, done, failed]);
  return announcement;
}

interface FanoutGridRefs {
  gridRef: RefObject<HTMLDivElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  tipRef: RefObject<HTMLDivElement | null>;
}

function useFanoutPlacement(
  selection: Pick<FanoutGridSelection, "activeIndex" | "activeTask">,
  refs: FanoutGridRefs,
): FanoutTipPlacement | null {
  const { activeIndex, activeTask } = selection;
  const { gridRef, panelRef, tipRef } = refs;
  const [placement, setPlacement] = useState<FanoutTipPlacement | null>(null);
  useLayoutEffect(() => {
    const grid = gridRef.current;
    const panel = panelRef.current;
    const tip = tipRef.current;
    const cell = activeIndex !== null && grid ? grid.children[activeIndex] : undefined;
    if (!activeTask || !grid || !panel || !tip || !cell) {
      setPlacement((prev) => (prev === null ? prev : null));
      return;
    }
    const next = fanoutTipPlacement(
      cell.getBoundingClientRect(),
      panel.getBoundingClientRect(),
      tip.offsetWidth,
      tip.offsetHeight,
    );
    setPlacement((prev) =>
      prev && prev.left === next.left && prev.top === next.top && prev.side === next.side
        ? prev
        : next,
    );
  }, [activeIndex, activeTask, gridRef, panelRef, tipRef]);
  return placement;
}

function useFanoutInteraction(
  tasks: readonly FanoutTask[],
  onSelect: ((task: FanoutTask | null) => void) | undefined,
) {
  const gridRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const refs = { gridRef, panelRef, tipRef };
  const selection = useFanoutSelection(tasks, onSelect, gridRef);
  const keyboard = useFanoutKeyboard(tasks, selection, onSelect, gridRef);
  const placement = useFanoutPlacement(selection, refs);
  return { selection, keyboard, placement, gridRef, panelRef, tipRef };
}
interface FanoutGridSummary {
  total: number;
  done: number;
  running: number;
  retrying: number;
  failed: number;
  queued: number;
  cost: number;
  elapsed: number;
  averageDuration: number | null;
  remainingMs: number | null;
}

const FANOUT_NAV_KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];

interface FanoutTipPlacement {
  left: number;
  top: number;
  side: "above" | "below";
}

function fanoutDollars(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "$0.00";
  if (amount < 0.001) return "<$0.001";
  if (amount < 0.01) return `$${amount.toFixed(3)}`;
  return `$${amount.toFixed(2)}`;
}

function fanoutFormatDuration(ms: number): string {
  if (!Number.isFinite(ms)) return "0ms";
  const safe = Math.max(0, ms);
  if (safe < 1000) return `${Math.round(safe)}ms`;
  if (safe < 60_000) return `${(safe / 1000).toFixed(1)}s`;
  const minutes = Math.floor(safe / 60_000);
  const seconds = Math.round((safe % 60_000) / 1000);
  return `${minutes}m ${seconds}s`;
}

function fanoutFormatEta(remainingMs: number): string {
  const seconds = Math.max(0, remainingMs) / 1000;
  if (seconds >= 60) {
    return `~${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s left`;
  }
  if (seconds >= 10) return `~${Math.round(seconds)}s left`;
  return `~${Math.max(0.1, seconds).toFixed(1)}s left`;
}

function fanoutCompletedDuration(task: FanoutTask): number | null {
  if (!Number.isFinite(task.start) || !Number.isFinite(task.end)) return null;
  const span = (task.end ?? 0) - (task.start ?? 0);
  return span >= 0 ? span : null;
}

function fanoutRemainingMs(
  active: number,
  averageDuration: number | null,
  workers: number | undefined,
  running: number,
): number | null {
  const effective =
    workers !== undefined && Number.isFinite(workers) && workers > 0 ? workers : running;
  if (active <= 0 || averageDuration === null || averageDuration <= 0 || effective <= 0) {
    return null;
  }
  return (active / effective) * averageDuration;
}

function fanoutSummarize(
  tasks: readonly FanoutTask[],
  workers: number | undefined,
  now: number,
): FanoutGridSummary {
  const counts = { done: 0, running: 0, retrying: 0, failed: 0, queued: 0 };
  let cost = 0;
  let durationSum = 0;
  let durationCount = 0;
  for (const task of tasks) {
    counts[task.status] += 1;
    if (Number.isFinite(task.cost)) cost += task.cost ?? 0;
    const duration = fanoutCompletedDuration(task);
    if (duration !== null) {
      durationSum += duration;
      durationCount += 1;
    }
  }
  const averageDuration = durationCount > 0 ? durationSum / durationCount : null;
  const active = counts.queued + counts.running + counts.retrying;
  const remainingMs = fanoutRemainingMs(active, averageDuration, workers, counts.running);
  return {
    ...counts,
    total: tasks.length,
    cost,
    elapsed: Number.isFinite(now) ? Math.max(0, now) : 0,
    averageDuration,
    remainingMs,
  };
}

function fanoutTimeLabel(summary: FanoutGridSummary): string {
  if (summary.total === 0) return "";
  if (summary.remainingMs !== null) return fanoutFormatEta(summary.remainingMs);
  if (summary.queued + summary.running + summary.retrying > 0) {
    return `${fanoutFormatDuration(summary.elapsed)} so far`;
  }
  return summary.done === summary.total ? "all done" : "finished";
}

function fanoutTaskDuration(task: FanoutTask, now: number): number | null {
  if (task.status === "queued") return null;
  if (!Number.isFinite(task.start)) return null;
  if (Number.isFinite(task.end)) return Math.max(0, (task.end ?? 0) - (task.start ?? 0));
  if (task.status === "running" || task.status === "retrying") {
    return Math.max(0, now - (task.start ?? 0));
  }
  return null;
}

function fanoutTaskMeta(
  task: FanoutTask,
  now: number,
  formatCost: (amount: number) => string,
): string {
  const parts: string[] = [];
  if (task.status === "queued") parts.push("Waiting for a worker");
  else if (task.worker?.trim()) parts.push(task.worker.trim());
  const duration = fanoutTaskDuration(task, now);
  if (duration !== null) parts.push(fanoutFormatDuration(duration));
  if (Number.isFinite(task.cost)) parts.push(formatCost(task.cost ?? 0));
  if (Number.isFinite(task.attempts) && (task.attempts ?? 0) >= 2) {
    parts.push(`${task.attempts} attempts`);
  }
  return parts.join(" · ");
}

function fanoutProgressStep(tasks: readonly FanoutTask[], done: number): number {
  return tasks.length === 0 ? 0 : Math.floor((done / tasks.length) * 10);
}

function fanoutAnnouncement(tasks: readonly FanoutTask[], done: number, failed: number): string {
  if (tasks.length === 0) return "";
  if (done === tasks.length) return `${done} of ${tasks.length} done.`;
  if (failed > 0) return `${done} of ${tasks.length} done, ${failed} failed.`;
  return `${done} of ${tasks.length} done.`;
}

function fanoutNextIndex(
  key: string,
  current: number | null,
  count: number,
  columns: number,
): number | null {
  if (count <= 0) return null;
  if (!FANOUT_NAV_KEYS.includes(key)) return null;
  if (key === "End") return count - 1;
  if (key === "Home" || current === null) return 0;
  const base = Math.min(Math.max(current, 0), count - 1);
  if (key === "ArrowRight") return Math.min(count - 1, base + 1);
  if (key === "ArrowLeft") return Math.max(0, base - 1);
  if (key === "ArrowDown") return Math.min(count - 1, base + Math.max(1, columns));
  return Math.max(0, base - Math.max(1, columns));
}

function fanoutColumns(grid: HTMLElement | null): number {
  if (!grid) return 45;
  const template = getComputedStyle(grid).gridTemplateColumns;
  if (template && template !== "none") {
    const count = template.trim().split(/\s+/).length;
    if (count > 0) return count;
  }
  return 45;
}

function fanoutTipPlacement(
  cell: DOMRect,
  panel: DOMRect,
  tipWidth: number,
  tipHeight: number,
): FanoutTipPlacement {
  const margin = 8;
  const centerX = cell.left - panel.left + cell.width / 2;
  const cellTop = cell.top - panel.top;
  const below = panel.height <= 0 || cellTop + cell.height / 2 <= panel.height * 0.6;
  const maxLeft = Math.max(margin, panel.width - tipWidth - margin);
  const left = Math.min(Math.max(margin, centerX - tipWidth / 2), maxLeft);
  const rawTop = below ? cell.bottom - panel.top + margin : cellTop - tipHeight - margin;
  return { left, top: Math.max(margin, rawTop), side: below ? "below" : "above" };
}
interface FanoutGridTrayProps {
  summary: FanoutGridSummary;
  filter: FanoutTaskStatus | null;
  onToggleFilter: (status: FanoutTaskStatus) => void;
  failedIds: string[];
  onRetry?: (ids: string[]) => void;
}

function FanoutGridTray(props: FanoutGridTrayProps) {
  const { summary, filter, onToggleFilter, failedIds, onRetry } = props;
  return (
    <div data-slot="fan-out-grid-foot" className={fanoutGridFoot}>
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 状态计数分组是 WAI-ARIA group；fieldset 会引入表单联想
        role="group"
        aria-label="Show only"
        className={fanoutGridLegend}
      >
        {FANOUT_GRID_LEGEND_STATUSES.map((status) => {
          const meta = FANOUT_GRID_STATUS_META[status];
          const count = summary[status];
          return (
            <button
              key={status}
              type="button"
              data-slot="fan-out-grid-key"
              data-status={status}
              data-zero={count === 0 ? "" : undefined}
              aria-pressed={filter === status}
              className={fanoutGridKey}
              onClick={() => onToggleFilter(status)}
            >
              <span aria-hidden="true" className={cn(fanoutGridSwatch, meta.swatch)} />
              <span className={fanoutGridKeyCount}>{count}</span> {status}
            </button>
          );
        })}
      </div>
      {onRetry && failedIds.length > 0 && (
        <button
          type="button"
          data-slot="fan-out-grid-retry"
          className={fanoutGridRetry}
          onClick={() => onRetry(failedIds)}
        >
          <RefreshCw aria-hidden="true" />
          Retry failed
        </button>
      )}
    </div>
  );
}
interface FanoutGridViewBar {
  title: string;
  job?: string;
  icon?: ReactNode;
  summary: FanoutGridSummary;
  formatCost: (amount: number) => string;
}

interface FanoutGridViewPanel {
  tasks: readonly FanoutTask[];
  failedIds: string[];
  summary: FanoutGridSummary;
  selection: FanoutGridSelection;
  keyboard: FanoutGridKeyboard;
  filter: FanoutTaskStatus | null;
  placement: FanoutTipPlacement | null;
  tipId: string;
  now: number;
  formatCost: (amount: number) => string;
  panelRef: RefObject<HTMLDivElement | null>;
  gridRef: RefObject<HTMLDivElement | null>;
  tipRef: RefObject<HTMLDivElement | null>;
  onToggleFilter: (status: FanoutTaskStatus) => void;
  onRetry?: (ids: string[]) => void;
}

interface FanoutGridGridAreaProps {
  tasks: readonly FanoutTask[];
  selection: FanoutGridSelection;
  keyboard: FanoutGridKeyboard;
  filter: FanoutTaskStatus | null;
  placement: FanoutTipPlacement | null;
  tipId: string;
  now: number;
  formatCost: (amount: number) => string;
  gridRef: RefObject<HTMLDivElement | null>;
  tipRef: RefObject<HTMLDivElement | null>;
}

interface FanoutGridViewProps {
  className: string;
  rootProps: Omit<ComponentProps<"div">, "children" | "className">;
  bar: FanoutGridViewBar;
  panel: FanoutGridViewPanel;
  announcement: string;
}

function FanoutGridGridArea(props: FanoutGridGridAreaProps) {
  const { tasks, selection, keyboard, filter, placement, tipId, now, formatCost, gridRef, tipRef } =
    props;
  const activeTask = selection.activeTask;
  return (
    <>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 网格以 role=group 作为单一 Tab 停靠点并处理方向键导航 */}
      <div
        ref={gridRef}
        data-slot="fan-out-grid-grid"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- WAI-ARIA group 语义；fieldset 会引入表单联想
        role="group"
        aria-label={`${tasks.length} tasks – arrow keys move, Enter keeps the details`}
        aria-describedby={activeTask ? tipId : undefined}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 网格是单一 Tab 停靠点，方向键遍历格子
        tabIndex={0}
        className={fanoutGridGrid}
        onKeyDown={keyboard.handleGridKeyDown}
        onBlur={keyboard.handleGridBlur}
      >
        <FanoutGridCells
          tasks={tasks}
          activeIndex={selection.activeIndex}
          pinned={selection.pinned}
          filter={filter}
          onHover={selection.onHover}
          onLeave={selection.onLeave}
          onClickCell={selection.onClickCell}
        />
      </div>
      {activeTask && (
        <FanoutGridTooltip
          id={tipId}
          task={activeTask}
          now={now}
          formatCost={formatCost}
          placement={placement}
          tooltipRef={tipRef}
        />
      )}
    </>
  );
}

function FanoutGridPanel(props: FanoutGridViewPanel) {
  const {
    tasks,
    failedIds,
    summary,
    selection,
    keyboard,
    filter,
    placement,
    tipId,
    now,
    formatCost,
    panelRef,
    gridRef,
    tipRef,
    onToggleFilter,
    onRetry,
  } = props;
  return (
    <div ref={panelRef} data-slot="fan-out-grid-panel" className={fanoutGridPanel}>
      {tasks.length === 0 ? (
        <FanoutGridEmpty />
      ) : (
        <>
          <FanoutGridGridArea
            tasks={tasks}
            selection={selection}
            keyboard={keyboard}
            filter={filter}
            placement={placement}
            tipId={tipId}
            now={now}
            formatCost={formatCost}
            gridRef={gridRef}
            tipRef={tipRef}
          />
          <FanoutGridTray
            summary={summary}
            filter={filter}
            onToggleFilter={onToggleFilter}
            failedIds={failedIds}
            onRetry={onRetry}
          />
        </>
      )}
    </div>
  );
}

function FanoutGridView(props: FanoutGridViewProps) {
  const { className, rootProps, bar, panel, announcement } = props;
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- 复合控件内部统一处理 Esc 释放详情，不额外引入地标
    <div
      data-slot="fan-out-grid"
      className={className}
      {...rootProps}
      onKeyDown={panel.keyboard.handleRootKeyDown}
    >
      <FanoutGridBar {...bar} />
      <FanoutGridPanel {...panel} />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </output>
      <style>{fanoutGridMotion}</style>
    </div>
  );
}
export function FanoutGrid(props: FanoutGridProps) {
  const {
    tasks,
    job,
    workers,
    now = 0,
    onRetry,
    onSelect,
    formatCost = fanoutDollars,
    title = "Fan-out",
    icon,
    className,
    ...rootProps
  } = props;
  const tipId = `${useId()}-tip`;
  const summary = fanoutSummarize(tasks, workers, now);
  const failedIds = tasks.filter((task) => task.status === "failed").map((task) => task.id);
  const interaction = useFanoutInteraction(tasks, onSelect);
  const announcement = useFanoutAnnouncement(tasks, summary.done, summary.failed);
  const [filter, setFilter] = useState<FanoutTaskStatus | null>(null);
  const onToggleFilter = (status: FanoutTaskStatus) =>
    setFilter((current) => (current === status ? null : status));
  return (
    <FanoutGridView
      className={cn(fanoutGridRoot, className)}
      rootProps={rootProps}
      announcement={announcement}
      bar={{ title, job, icon, summary, formatCost }}
      panel={{
        tasks,
        failedIds,
        summary,
        ...interaction,
        filter,
        tipId,
        now,
        formatCost,
        onToggleFilter,
        onRetry,
      }}
    />
  );
}
