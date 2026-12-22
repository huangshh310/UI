// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, ChevronRight, ClipboardList, Pause, Play } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const rnRoot = "group/rn relative inline-flex font-sans";

export const rnTrigger = [
  "m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0",
  "bg-card px-2.5 text-xs leading-none text-card-foreground ring-1 ring-border shadow-xs",
  "transition-colors hover:bg-muted/60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/rn:h-[30px] group-data-[surface=classic]/rn:bg-muted/85 group-data-[surface=classic]/rn:px-3 group-data-[surface=classic]/rn:hover:bg-muted",
].join(" ");

export const rnPopover = [
  "m-0 inset-auto border-0 p-0 absolute top-[calc(100%+0.375rem)] z-30 w-[min(21.25rem,calc(100vw-3.5rem))] overflow-hidden rounded-2xl",
  "bg-card text-card-foreground ring-1 ring-border shadow-lg",
  "group-data-[surface=classic]/rn:w-[min(21.75rem,calc(100vw-3.5rem))] group-data-[surface=classic]/rn:rounded-[18px] group-data-[surface=classic]/rn:bg-muted/85 group-data-[surface=classic]/rn:p-1.5",
].join(" ");

export const rnHeader = [
  "flex items-center justify-between gap-2 border-b border-border/70 px-3.5 py-2.5",
  "group-data-[surface=classic]/rn:border-b-0 group-data-[surface=classic]/rn:px-2.5 group-data-[surface=classic]/rn:pt-1.5 group-data-[surface=classic]/rn:pb-2",
].join(" ");

export const rnHeading = [
  "m-0 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase",
  "group-data-[surface=classic]/rn:text-[13px] group-data-[surface=classic]/rn:tracking-normal group-data-[surface=classic]/rn:normal-case group-data-[surface=classic]/rn:text-card-foreground",
].join(" ");

export const rnListFrame = [
  "m-0 list-none p-1 max-h-[19rem] overflow-y-auto flex flex-col gap-0.5",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/rn:rounded-xl group-data-[surface=classic]/rn:bg-card group-data-[surface=classic]/rn:ring-1 group-data-[surface=classic]/rn:ring-border/80",
].join(" ");

export const rnRow = [
  "flex items-center gap-2 rounded-lg px-2.5 py-2 transition-colors hover:bg-muted/50",
].join(" ");

export const rnRowMain = [
  "m-0 flex min-w-0 flex-1 cursor-pointer appearance-none items-center gap-2.5 rounded-md border-0 bg-transparent p-0 text-start font-sans",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const rnIconAction = [
  "m-0 inline-flex h-6 w-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground",
  "transition-colors hover:bg-muted hover:text-card-foreground",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const rnOpenBtn = [
  "m-0 inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-muted/65 px-2",
  "text-[11.5px] font-medium text-card-foreground ring-1 ring-border/70 transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const rnNeedsBadge = [
  "inline-flex shrink-0 items-center rounded-md bg-conflict/12 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-warning",
].join(" ");

export const rnFooterBtn = [
  "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-2 border-0 border-t border-border/70 bg-transparent px-3.5 py-2.5",
  "text-xs font-medium text-card-foreground transition-colors hover:bg-muted/50",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/rn:mt-1 group-data-[surface=classic]/rn:rounded-lg group-data-[surface=classic]/rn:border-t-0 group-data-[surface=classic]/rn:px-2.5 group-data-[surface=classic]/rn:py-2",
].join(" ");
export type RunningTaskState = "running" | "needs-you" | "paused" | "done";

export type RunningNowSurface = "clean" | "classic";

export type RunningNowAlign = "start" | "end";

/** 单条后台任务：组件数据模型的列表条目 */
export interface RunningTask {
  id: string;
  title: string;
  /** 当前步骤说明 */
  step: string;
  /** 已完成步骤数 */
  done: number;
  /** 总步骤数 */
  total: number;
  state: RunningTaskState;
}

/** 组件内部生成的全部文案，继承数据状态文案 */
export interface RunningNowLabels extends DataStateLabels {
  heading: string;
  running: string;
  needsYou: string;
  paused: string;
  done: string;
  /** 没有运行中、待处理或暂停任务时触发器显示的文案 */
  idle: string;
  open: string;
  openAll: string;
  pauseAction: string;
  resumeAction: string;
}

export interface RunningNowBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onPause">, DataStatusProps {
  /** 受控的浮层展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态 */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 提供时运行中任务渲染暂停按钮 */
  onPause?: (id: string) => void;
  /** 提供时已暂停任务渲染继续按钮 */
  onResume?: (id: string) => void;
  /** 提供时任务行可点击打开，待处理任务渲染打开按钮 */
  onOpen?: (id: string) => void;
  /** 提供时浮层底部渲染查看全部按钮 */
  onOpenAll?: () => void;
  align?: RunningNowAlign;
  surface?: RunningNowSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<RunningNowLabels>;
}

export type RunningNowProps<TSource = readonly RunningTask[]> = RunningNowBaseProps &
  DataSourceProps<readonly RunningTask[], TSource>;
export const DEFAULT_RUNNING_NOW_LABELS: RunningNowLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无后台任务",
  error: "后台任务加载失败",
  heading: "后台任务",
  running: "运行中",
  needsYou: "待处理",
  paused: "已暂停",
  done: "已完成",
  idle: "无运行任务",
  open: "打开",
  openAll: "查看全部任务",
  pauseAction: "暂停",
  resumeAction: "继续",
};
interface TaskCounts {
  running: number;
  needsYou: number;
  paused: number;
  total: number;
}

function summarizeTasks(tasks: readonly RunningTask[]): TaskCounts {
  let running = 0;
  let needsYou = 0;
  let paused = 0;
  for (const task of tasks) {
    if (task.state === "running") running += 1;
    else if (task.state === "needs-you") needsYou += 1;
    else if (task.state === "paused") paused += 1;
  }
  return { running, needsYou, paused, total: tasks.length };
}

function buildAnnouncement(counts: TaskCounts, labels: ResolvedLabels): string {
  const parts: string[] = [];
  if (counts.running > 0) parts.push(`${counts.running} ${labels.running}`);
  if (counts.needsYou > 0) parts.push(`${counts.needsYou} ${labels.needsYou}`);
  if (parts.length > 0) return parts.join("，");
  if (counts.paused > 0) return `${counts.paused} ${labels.paused}`;
  return labels.idle;
}

function ActiveCounts({ counts, labels }: { counts: TaskCounts; labels: ResolvedLabels }) {
  return (
    <>
      {counts.running > 0 && (
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full border-[1.75px] border-context-tool"
          />
          <span className="font-semibold tabular-nums">{counts.running}</span>
          <span className="text-muted-foreground max-[24rem]:sr-only">{labels.running}</span>
        </span>
      )}
      {counts.running > 0 && counts.needsYou > 0 && (
        <span aria-hidden="true" className="text-muted-foreground">
          ·
        </span>
      )}
      {counts.needsYou > 0 && (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-context-tools" />
          <span className="font-semibold tabular-nums">{counts.needsYou}</span>
          <span className="text-muted-foreground max-[24rem]:sr-only">{labels.needsYou}</span>
        </span>
      )}
    </>
  );
}

function TriggerSummary({ counts, labels }: { counts: TaskCounts; labels: ResolvedLabels }) {
  if (counts.running > 0 || counts.needsYou > 0) {
    return <ActiveCounts counts={counts} labels={labels} />;
  }
  if (counts.paused > 0) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="inline-block h-2 w-2 rounded-full bg-muted-foreground"
        />
        <span className="font-semibold tabular-nums">{counts.paused}</span>
        <span className="text-muted-foreground">{labels.paused}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span
        aria-hidden="true"
        className="inline-block h-2 w-2 rounded-full border border-muted-foreground"
      />
      <span>{labels.idle}</span>
    </span>
  );
}

interface PopoverProps {
  id: string;
  status: DataStatus;
  stateProps: Omit<DataStatusProps, "status">;
  headingId: string;
  align: "start" | "end";
  tasks: readonly RunningTask[];
  labels: ResolvedLabels;
  panelRef: RefObject<HTMLDialogElement | null>;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onOpen?: (id: string) => void;
  onOpenAll?: () => void;
}

function PopoverTaskList(
  props: Pick<PopoverProps, "tasks" | "labels" | "onPause" | "onResume" | "onOpen">,
) {
  const { tasks, labels, onPause, onResume, onOpen } = props;
  return (
    <ul
      data-slot="running-now-list"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 列表容器支持键盘滚动浏览超长后台任务清单
      tabIndex={0}
      className={rnListFrame}
    >
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          labels={labels}
          onPause={onPause}
          onResume={onResume}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
}

function useViewportShift(panelRef: RefObject<HTMLDialogElement | null>) {
  const [shiftX, setShiftX] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = panelRef.current;
      if (!el) return;
      el.style.transform = "";
      const rect = el.getBoundingClientRect();
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const gutter = 12;
      if (rect.left < gutter) setShiftX(Math.ceil(gutter - rect.left));
      else if (rect.right > vw - gutter) setShiftX(Math.floor(vw - gutter - rect.right));
      else setShiftX(0);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [panelRef]);

  return shiftX;
}

function RunningNowPopover(props: PopoverProps) {
  const { id, headingId, align, tasks, labels, panelRef, onOpenAll, status, stateProps } = props;
  const alignCls = align === "start" ? "start-0 end-auto" : "end-0 start-auto";
  const shiftX = useViewportShift(panelRef);

  return (
    <dialog
      id={id}
      ref={panelRef}
      open
      data-slot="running-now-popover"
      aria-labelledby={headingId}
      style={shiftX !== 0 ? { transform: `translateX(${shiftX}px)` } : undefined}
      className={cn(rnPopover, alignCls)}
    >
      <div data-slot="running-now-header" className={rnHeader}>
        <p id={headingId} className={rnHeading}>
          {labels.heading}
          {status === "success" && (
            <span className="ml-1.5 font-normal text-muted-foreground tabular-nums">
              {tasks.length}
            </span>
          )}
        </p>
      </div>
      <DataState status={status} labels={labels} skeletonRows={3} className="p-2" {...stateProps}>
        <PopoverTaskList
          tasks={tasks}
          labels={labels}
          onPause={props.onPause}
          onResume={props.onResume}
          onOpen={props.onOpen}
        />
      </DataState>
      {onOpenAll && (
        <button
          type="button"
          data-slot="running-now-open-all"
          onClick={onOpenAll}
          className={rnFooterBtn}
        >
          <span className="inline-flex items-center gap-2">
            <ClipboardList size={14} aria-hidden="true" className="text-muted-foreground" />
            <span>{labels.openAll}</span>
          </span>
          <ChevronRight size={14} aria-hidden="true" className="text-muted-foreground" />
        </button>
      )}
    </dialog>
  );
}
type ResolvedLabels = RunningNowLabels;

function resolveRingColor(task: RunningTask, ratio: number): string {
  if (task.state === "done") return "var(--ui-trail-strong)";
  if (task.state === "paused") return "var(--ui-muted-foreground)";
  if (task.state === "needs-you") return "var(--ui-context-tools)";
  if (ratio < 0.35) return "var(--ui-conflict)";
  if (ratio < 0.7) return "var(--ui-context-tools)";
  return "var(--ui-context-tool)";
}

function TaskProgressRing({ task }: { task: RunningTask }) {
  const safeTotal = Math.max(1, task.total);
  const ratio = Math.max(0, Math.min(1, task.done / safeTotal));
  const color = resolveRingColor(task, ratio);

  if (task.state === "done") {
    return (
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" className="shrink-0">
        <circle cx="8" cy="8" r="6.5" fill={color} />
        <circle cx="8" cy="8" r="4.25" fill="none" stroke="var(--ui-card)" strokeWidth="1.25" />
      </svg>
    );
  }

  const radius = 3.25;
  const circumference = 2 * Math.PI * radius;
  const dash = ratio * circumference;

  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" className="shrink-0">
      <circle cx="8" cy="8" r="6.5" fill="none" stroke={color} strokeWidth="1.35" opacity="0.9" />
      {ratio > 0 && (
        <circle
          cx="8"
          cy="8"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={radius * 2}
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 8 8)"
          className="transition-[stroke-dasharray,stroke] duration-(--ui-duration-normal) motion-reduce:transition-none"
        />
      )}
    </svg>
  );
}

interface TaskTrailingProps {
  task: RunningTask;
  labels: ResolvedLabels;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onOpen?: (id: string) => void;
}

function StepCounter({ done, total }: { done: number; total: number }) {
  return (
    <span className="shrink-0 text-[11.5px] text-muted-foreground tabular-nums">
      {done}/{total}
    </span>
  );
}

function ToggleTrailing({ task, labels, onPause, onResume }: TaskTrailingProps) {
  const isPaused = task.state === "paused";
  const handler = isPaused ? onResume : onPause;
  const actionText = isPaused ? labels.resumeAction : labels.pauseAction;
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <StepCounter done={task.done} total={task.total} />
      {handler && (
        <button
          type="button"
          aria-label={`${actionText} ${task.title}`}
          onClick={() => handler(task.id)}
          className={rnIconAction}
        >
          {isPaused ? <Play size={12} /> : <Pause size={12} />}
        </button>
      )}
    </div>
  );
}

function TaskTrailing(props: TaskTrailingProps) {
  const { task, labels, onOpen } = props;
  if (task.state === "needs-you") {
    return (
      <div className="flex shrink-0 items-center gap-1.5">
        <span className={rnNeedsBadge}>{labels.needsYou}</span>
        {onOpen && (
          <button type="button" onClick={() => onOpen(task.id)} className={rnOpenBtn}>
            {labels.open}
            <span className="sr-only"> {task.title}</span>
          </button>
        )}
      </div>
    );
  }
  if (task.state === "done") {
    return (
      <div className="flex shrink-0 items-center gap-1.5">
        <StepCounter done={task.done} total={task.total} />
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 items-center justify-center text-trail-strong"
        >
          <Check size={13} strokeWidth={2.2} />
        </span>
      </div>
    );
  }
  return <ToggleTrailing {...props} />;
}

function TaskRowMain({ task, subtitle }: { task: RunningTask; subtitle: string }) {
  return (
    <>
      <TaskProgressRing task={task} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          dir="auto"
          title={task.title}
          className={cn(
            "truncate text-[13px] leading-4 font-medium",
            task.state === "done" ? "text-muted-foreground" : "text-card-foreground",
          )}
        >
          {task.title}
        </span>
        <span
          dir="auto"
          title={subtitle}
          className="truncate text-[11.5px] leading-4 text-muted-foreground"
        >
          {subtitle}
        </span>
      </span>
    </>
  );
}

/** 任务行：提供 onOpen 时整行是可打开的按钮，否则为纯展示 */
function TaskRow({ task, labels, onPause, onResume, onOpen }: TaskTrailingProps) {
  const subtitle =
    task.state === "done"
      ? labels.done
      : task.state === "paused"
        ? `${labels.paused} · ${task.step}`
        : task.step;

  return (
    <li data-task-id={task.id} data-state={task.state} className={rnRow}>
      {onOpen ? (
        <button
          type="button"
          data-rn-row="true"
          onClick={() => onOpen(task.id)}
          className={rnRowMain}
        >
          <TaskRowMain task={task} subtitle={subtitle} />
        </button>
      ) : (
        <div className={cn(rnRowMain, "cursor-default")}>
          <TaskRowMain task={task} subtitle={subtitle} />
        </div>
      )}
      <TaskTrailing
        task={task}
        labels={labels}
        onPause={onPause}
        onResume={onResume}
        onOpen={onOpen}
      />
    </li>
  );
}
function getRowButtons(panel: HTMLElement | null): HTMLButtonElement[] {
  if (!panel) return [];
  return Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-rn-row="true"]'));
}

function resolveNextRowIndex(key: string, current: number, length: number): number | null {
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  if (key === "ArrowDown") return current < 0 ? 0 : (current + 1) % length;
  if (key === "ArrowUp") return current <= 0 ? length - 1 : current - 1;
  return null;
}

function focusPanelEdge(panel: HTMLElement | null, edge: "first" | "last") {
  const rows = getRowButtons(panel);
  (edge === "first" ? rows[0] : rows[rows.length - 1])?.focus();
}

function shouldHandleEscape(root: HTMLElement | null): boolean {
  const active = document.activeElement;
  return active === document.body || Boolean(root?.contains(active));
}

function handleDocumentKey(
  e: globalThis.KeyboardEvent,
  root: HTMLElement | null,
  panel: HTMLElement | null,
  closeWithFocus: () => void,
) {
  if (e.key === "Escape") {
    if (!shouldHandleEscape(root)) return;
    e.preventDefault();
    closeWithFocus();
    return;
  }
  if (!panel?.contains(document.activeElement)) return;
  const rows = getRowButtons(panel);
  if (rows.length === 0) return;
  const current = rows.indexOf(document.activeElement as HTMLButtonElement);
  const next = resolveNextRowIndex(e.key, current, rows.length);
  if (next === null) return;
  e.preventDefault();
  rows[next]?.focus();
}

function useMenuListeners(
  isOpen: boolean,
  controlledOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
  setInternalOpen: (open: boolean) => void,
  rootRef: RefObject<HTMLDivElement | null>,
  triggerRef: RefObject<HTMLButtonElement | null>,
  panelRef: RefObject<HTMLDialogElement | null>,
  pendingFocusRef: RefObject<"first" | "last" | null>,
) {
  useEffect(() => {
    if (!isOpen) return;
    if (pendingFocusRef.current) {
      focusPanelEdge(panelRef.current, pendingFocusRef.current);
      pendingFocusRef.current = null;
    }
    const closeMenu = (restore: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(false);
      onOpenChange?.(false);
      if (restore) triggerRef.current?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) closeMenu(false);
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) =>
      handleDocumentKey(e, rootRef.current, panelRef.current, () => closeMenu(true));
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [
    isOpen,
    controlledOpen,
    onOpenChange,
    setInternalOpen,
    rootRef,
    triggerRef,
    panelRef,
    pendingFocusRef,
  ]);
}

const NO_TASKS: readonly RunningTask[] = [];

function stripRunningProps<TSource>(raw: RunningNowProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _rt,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _oc,
    onPause: _op,
    onResume: _or,
    onOpen: _oo,
    onOpenAll: _oa,
    align: _al,
    surface: _sf,
    labels: _lb,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

interface TriggerButtonProps {
  buttonRef: RefObject<HTMLButtonElement | null>;
  isOpen: boolean;
  panelId: string;
  counts: ReturnType<typeof summarizeTasks>;
  labels: ResolvedLabels;
  onToggle: () => void;
  onArrow: (edge: "first" | "last") => void;
}

function RunningNowTrigger({
  buttonRef,
  isOpen,
  panelId,
  counts,
  labels,
  onToggle,
  onArrow,
}: TriggerButtonProps) {
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    onArrow(e.key === "ArrowDown" ? "first" : "last");
  };
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls={panelId}
      onClick={onToggle}
      onKeyDown={onKeyDown}
      className={rnTrigger}
    >
      <TriggerSummary counts={counts} labels={labels} />
      <ChevronDown
        size={12}
        aria-hidden="true"
        className={cn(
          "shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          isOpen && "rotate-180",
        )}
      />
    </button>
  );
}

function usePopoverState(
  raw: RunningNowBaseProps,
  rootRef: RefObject<HTMLDivElement | null>,
  triggerRef: RefObject<HTMLButtonElement | null>,
  panelRef: RefObject<HTMLDialogElement | null>,
) {
  const [internalOpen, setInternalOpen] = useState(raw.defaultOpen ?? false);
  const pendingFocusRef = useRef<"first" | "last" | null>(null);
  const isOpen = raw.open ?? internalOpen;

  useMenuListeners(
    isOpen,
    raw.open,
    raw.onOpenChange,
    setInternalOpen,
    rootRef,
    triggerRef,
    panelRef,
    pendingFocusRef,
  );

  const setOpen = (next: boolean) => {
    if (raw.open === undefined) setInternalOpen(next);
    raw.onOpenChange?.(next);
  };

  const onArrow = (edge: "first" | "last") => {
    if (!isOpen) {
      pendingFocusRef.current = edge;
      setOpen(true);
      return;
    }
    focusPanelEdge(panelRef.current, edge);
  };

  return { isOpen, setOpen, onArrow };
}

function pickStateProps(raw: RunningNowBaseProps) {
  return {
    error: raw.error,
    onRetry: raw.onRetry,
    loadingState: raw.loadingState,
    emptyState: raw.emptyState,
    errorState: raw.errorState,
  };
}

function useRunningNowData<TSource>(raw: RunningNowProps<TSource>) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, !data || data.length === 0);
  const tasks = status === "success" ? (data ?? NO_TASKS) : NO_TASKS;
  const labels = useMemo(() => ({ ...DEFAULT_RUNNING_NOW_LABELS, ...raw.labels }), [raw.labels]);
  const counts = useMemo(() => summarizeTasks(tasks), [tasks]);
  return { status, tasks, labels, counts };
}

export function RunningNow<TSource = readonly RunningTask[]>(raw: RunningNowProps<TSource>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const { isOpen, setOpen, onArrow } = usePopoverState(raw, rootRef, triggerRef, panelRef);
  const panelId = useId();
  const headingId = useId();
  const { status, tasks, labels, counts } = useRunningNowData(raw);

  return (
    <div
      {...stripRunningProps(raw)}
      ref={rootRef}
      data-slot="running-now"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      data-open={isOpen ? "true" : "false"}
      className={cn(rnRoot, raw.className)}
    >
      <span className="sr-only" aria-live="polite">
        {status === "loading" ? labels.loading : buildAnnouncement(counts, labels)}
      </span>
      <RunningNowTrigger
        buttonRef={triggerRef}
        isOpen={isOpen}
        panelId={panelId}
        counts={counts}
        labels={labels}
        onToggle={() => setOpen(!isOpen)}
        onArrow={onArrow}
      />
      {isOpen && (
        <RunningNowPopover
          id={panelId}
          headingId={headingId}
          align={raw.align ?? "end"}
          tasks={tasks}
          status={status}
          stateProps={pickStateProps(raw)}
          labels={labels}
          panelRef={panelRef}
          onPause={raw.onPause}
          onResume={raw.onResume}
          onOpen={raw.onOpen}
          onOpenAll={raw.onOpenAll}
        />
      )}
    </div>
  );
}
