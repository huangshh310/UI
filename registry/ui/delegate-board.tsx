// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DelegateBoard：智能体任务分配看板。
 * 数据由使用者提供（data，可经 adapter 从自有接口数据转换），
 * 支持手动拖拽/键盘指派、自动派发模式、预计完成时间与费用预览及加载/空/错误状态。
 */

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
import { GripVertical, LoaderCircle, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const delegateBoardVariants =
  "@container/delegate mx-auto w-full max-w-[756px] min-w-0 rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border select-none [&_*]:box-border";
export const taskButton =
  "relative m-0 flex max-w-full touch-none appearance-none items-center gap-1 rounded-md border-0 p-1 font-[inherit] text-inherit outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring cursor-grab active:cursor-grabbing";
export const boardAction =
  "m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent p-1 font-[inherit] text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
/** 分配模式：manual 为手动拖拽/键盘指派，auto 为自动派发给最早空闲智能体 */
export type DelegateMode = "manual" | "auto";

/** 可承接任务的智能体 */
export interface DelegateAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
  /** 当前运行任务的剩余分钟数 */
  current?: number;
  /** 每分钟费率 */
  rate?: number;
}

/** 待分配或已入队的任务 */
export interface DelegateTask {
  id: string;
  title: string;
  /** 预计耗时（分钟） */
  estimate: number;
  tools?: readonly ReactNode[];
  agentId?: string | null;
}

/** 外部建议派发预览 */
export interface DelegateSuggestion {
  taskId: string;
  agentId: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface DelegateBoardData {
  agents: readonly DelegateAgent[];
  tasks: readonly DelegateTask[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DelegateBoardLabels extends DataStateLabels {
  title: string;
  autoHint: string;
  manualHint: string;
  readonlyHint: string;
  autoToggle: string;
  unassigned: string;
  allAssigned: string;
  agents: string;
  queueCost: (cost: string) => string;
  ratePerMinute: (rate: string) => string;
  estimateMinutes: (minutes: number) => string;
  free: string;
  busyMinutes: (minutes: number) => string;
  busyUntil: (formattedTime: string) => string;
  addedCost: (cost: string) => string;
  unassignedTarget: string;
  assignedAnnouncement: (taskTitle: string, targetName: string) => string;
  pickedAnnouncement: (taskTitle: string) => string;
  cancelledAnnouncement: string;
  instructions: string;
}

export interface DelegateBoardBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 顶部标题；省略时使用 labels.title，在非成功态保持可见 */
  title?: ReactNode;
  /** 计算预计完成时间使用的毫秒时间戳；省略时读取系统时钟 */
  now?: number;
  /** 受控的分配模式 */
  mode?: DelegateMode;
  /** 非受控的初始分配模式，默认 "manual" */
  defaultMode?: DelegateMode;
  /** 切换分配模式时触发 */
  onModeChange?: (mode: DelegateMode) => void;
  /** 派发或退回任务时触发（agentId 为 null 表示移回未分配区）；未提供时看板为只读 */
  onAssign?: (taskId: string, agentId: string | null) => void;
  /** 外部建议的派发预览 */
  suggestion?: DelegateSuggestion | null;
  /** 覆盖费用与费率的数值格式 */
  formatValue?: (amount: number) => string;
  /** 覆盖预计完成时间格式 */
  formatDate?: (date: Date, options: { nextDay: boolean }) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DelegateBoardLabels>;
}

export type DelegateBoardProps<TSource = DelegateBoardData> = DelegateBoardBaseProps &
  DataSourceProps<DelegateBoardData, TSource>;
function AutoSwitch({
  automatic,
  disabled,
  label,
  toggle,
}: {
  automatic: boolean;
  disabled: boolean;
  label: string;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={automatic}
      disabled={disabled}
      className={cn(boardAction, "ml-auto disabled:cursor-not-allowed disabled:opacity-50")}
      onClick={toggle}
    >
      {label}
      <span
        aria-hidden
        className={cn(
          "flex h-4 w-7 items-center rounded-full p-0.5",
          automatic ? "bg-info" : "bg-input",
        )}
      >
        <span
          className={cn(
            "size-3 rounded-full bg-card shadow-sm transition-transform motion-reduce:transition-none",
            automatic && "translate-x-3",
          )}
        />
      </span>
    </button>
  );
}

function BoardHeader({
  title,
  automatic,
  interactive,
  dataStatus,
  labels,
  toggle,
}: {
  title: ReactNode;
  automatic: boolean;
  interactive: boolean;
  dataStatus: DataStatus;
  labels: DelegateBoardLabels;
  toggle: () => void;
}) {
  const hint = !interactive ? labels.readonlyHint : automatic ? labels.autoHint : labels.manualHint;
  return (
    <div
      data-slot="delegate-board-header"
      className="flex items-center gap-2 border-0 border-b border-solid border-border px-4 py-3"
    >
      <Sparkles aria-hidden size={14} className="shrink-0 text-info" />
      <span className="truncate text-sm font-medium">{title}</span>
      <span className="hidden truncate text-muted-foreground @min-[560px]/delegate:block">
        {hint}
      </span>
      {interactive && (
        <AutoSwitch
          automatic={automatic}
          disabled={dataStatus !== "success"}
          label={labels.autoToggle}
          toggle={toggle}
        />
      )}
    </div>
  );
}
const defaultCostFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatDelegateAmount = (amount: number): string => defaultCostFormatter.format(amount);

export const formatDelegateTime = (date: Date, { nextDay }: { nextDay: boolean }): string =>
  new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    weekday: nextDay ? "short" : undefined,
  }).format(date);

export const DEFAULT_DELEGATE_BOARD_LABELS: DelegateBoardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无智能体或任务",
  title: "任务分配",
  autoHint: "新任务自动派发给最早空闲的智能体",
  manualHint: "拖拽任务到目标智能体，或用键盘指派",
  readonlyHint: "当前为队列总览视图",
  autoToggle: "自动",
  unassigned: "待分配",
  allAssigned: "全部任务已分配",
  agents: "智能体队列",
  queueCost: (cost) => `队列预计 ${cost}`,
  ratePerMinute: (rate) => `${rate}/分钟`,
  estimateMinutes: (minutes) => `约 ${minutes} 分钟`,
  free: "空闲",
  busyMinutes: (minutes) => `忙碌 · ${minutes} 分钟`,
  busyUntil: (formattedTime) => `预计忙至 ${formattedTime}`,
  addedCost: (cost) => `· +${cost}`,
  unassignedTarget: "待分配区",
  assignedAnnouncement: (taskTitle, targetName) => `${taskTitle} 已指派至 ${targetName}`,
  pickedAnnouncement: (taskTitle) => `已拾取 ${taskTitle}，使用上下方向键选择智能体并按回车确认。`,
  cancelledAnnouncement: "已取消指派",
  instructions:
    "拖拽到智能体或按回车拾取，使用上下方向键选择目标并再次按回车确认，数字键可直接指派。",
};

interface Queue {
  agent: DelegateAgent;
  minutes: number;
  tasks: DelegateTask[];
  cost: number;
}

interface Dispatch {
  task: DelegateTask;
  target: number;
}

interface BoardView {
  queues: Queue[];
  pile: DelegateTask[];
  cost: number;
  priced: boolean;
  auto?: Dispatch;
}

interface BoardActions {
  interactive: boolean;
  selected?: Dispatch;
  pick: (task: DelegateTask, target: number) => void;
  cancel: () => void;
  assign: (task: DelegateTask, target: number) => void;
  now?: number;
  formatValue: (amount: number) => string;
  formatDate: (date: Date, options: { nextDay: boolean }) => string;
  labels: DelegateBoardLabels;
  instructions: string;
  automatic: boolean;
}

function groupTasks(agents: readonly DelegateAgent[], tasks: readonly DelegateTask[]): BoardView {
  const lookup = new Map<string, Queue>();
  for (const agent of agents) {
    lookup.set(agent.id, { agent, minutes: agent.current ?? 0, cost: 0, tasks: [] });
  }
  const pile: DelegateTask[] = [];

  for (const task of tasks) {
    const queue = task.agentId == null ? undefined : lookup.get(task.agentId);
    if (!queue) {
      pile.push(task);
      continue;
    }
    if (queue.tasks.length || queue.agent.current === undefined) queue.minutes += task.estimate;
    queue.tasks.push(task);
  }
  return queueTotals([...lookup.values()], pile);
}

function queueTotals(queues: Queue[], pile: DelegateTask[]): BoardView {
  let cost = 0;
  for (const queue of queues) {
    queue.cost = queue.minutes * (queue.agent.rate ?? 0);
    cost += queue.cost;
  }
  let first = 0;
  queues.forEach((queue, index) => {
    if (queue.minutes < queues[first]!.minutes) first = index;
  });
  const auto = pile[0] && queues.length ? { task: pile[0], target: first } : undefined;
  return { queues, pile, cost, priced: queues.some((q) => q.agent.rate !== undefined), auto };
}

function busyUntil(
  now: number | undefined,
  minutes: number,
  labels: DelegateBoardLabels,
  formatDate: (date: Date, options: { nextDay: boolean }) => string,
): string {
  if (!minutes) return labels.free;
  if (now === undefined) return labels.busyMinutes(minutes);
  const date = new Date(now + minutes * 60000);
  const nextDay = new Date(now).toDateString() !== date.toDateString();
  return labels.busyUntil(formatDate(date, { nextDay }));
}
interface LaneProps {
  queue: Queue;
  actions: BoardActions;
  index: number;
  count: number;
}

function AgentSummary({ queue, actions, index }: LaneProps) {
  const { agent } = queue;
  const { selected, formatValue, labels } = actions;
  return (
    <div className="flex flex-wrap items-start gap-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-md bg-card font-semibold shadow-sm ring-1 ring-border">
        {agent.avatar ?? agent.name.at(0)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium">
          {!!selected && <span className="mr-1 text-muted-foreground">{index + 1}</span>}
          {agent.name}
        </div>
        <div className="truncate text-muted-foreground">
          {agent.model} {agent.rate !== undefined && labels.ratePerMinute(formatValue(agent.rate))}
        </div>
      </div>
      <Availability queue={queue} actions={actions} index={index} />
    </div>
  );
}

function OverflowTasks({ tasks }: { tasks: Queue["tasks"] }) {
  const id = useId();
  return (
    <li className="group/more relative">
      <button type="button" className={boardAction} aria-describedby={id}>
        +{tasks.length - 3}
      </button>
      <span
        role="tooltip"
        id={id}
        className="absolute right-0 bottom-full z-(--ui-z-tooltip) hidden w-44 rounded-lg bg-popover p-2 text-popover-foreground shadow-md group-hover/more:block group-focus-within/more:block"
      >
        {tasks.slice(3).map((t) => (
          <span key={t.id} className="block break-words">
            {t.title}
          </span>
        ))}
      </span>
    </li>
  );
}

function QueueLane(props: LaneProps) {
  const { queue, actions, index, count } = props;
  return (
    <div
      data-slot="delegate-board-lane"
      data-delegate-target={index}
      className={cn(
        "min-h-[78px] rounded-lg px-2 py-2.5 transition-colors motion-reduce:transition-none",
        actions.selected?.target === index && "bg-trail/5 ring-1 ring-trail/40",
      )}
    >
      <AgentSummary {...props} />
      <ul
        aria-label={queue.agent.name}
        className="m-0 mt-1 flex list-none flex-wrap items-center gap-1 p-0 pl-9"
      >
        {queue.tasks.slice(0, 3).map((task, i) => (
          <li className="min-w-0 max-w-full" key={task.id}>
            <TaskButton
              task={task}
              from={index}
              count={count}
              actions={actions}
              running={i === 0}
            />
          </li>
        ))}
        {queue.tasks.length > 3 && <OverflowTasks tasks={queue.tasks} />}
      </ul>
    </div>
  );
}

function UnassignedSection({
  view,
  actions,
  uid,
}: {
  view: BoardView;
  actions: BoardActions;
  uid: string;
}) {
  const { labels } = actions;
  return (
    <section
      data-slot="delegate-board-unassigned"
      data-delegate-target="-1"
      aria-label={`${labels.unassigned} ${uid}`}
      className={cn(
        "min-w-0 rounded-lg bg-muted/30 p-2",
        actions.selected?.target === -1 && "ring-1 ring-info",
      )}
    >
      <div className="mb-3 text-muted-foreground">
        {labels.unassigned}{" "}
        <span className="ml-1 rounded-sm bg-card px-1 py-0.5 tabular-nums">{view.pile.length}</span>
      </div>
      <div className="grid gap-2">
        {view.pile.map((task) => (
          <TaskButton
            key={task.id}
            task={task}
            from={-1}
            count={view.queues.length}
            actions={actions}
          />
        ))}
        {!view.pile.length && (
          <div className="py-6 text-center text-muted-foreground">{labels.allAssigned}</div>
        )}
      </div>
    </section>
  );
}

function Queues({ view, actions }: { view: BoardView; actions: BoardActions }) {
  const uid = useId();
  const { labels, formatValue } = actions;
  return (
    <div
      data-slot="delegate-board-body"
      className="grid gap-5 p-3 @min-[560px]/delegate:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
    >
      <UnassignedSection view={view} actions={actions} uid={uid} />
      <section
        data-slot="delegate-board-agents"
        aria-label={`${labels.agents} ${uid}`}
        className="min-w-0"
      >
        <div className="mb-1 flex items-center justify-between px-1 text-muted-foreground">
          {labels.agents}
          {view.priced && <span>{labels.queueCost(formatValue(view.cost))}</span>}
        </div>
        {view.queues.map((queue, index) => (
          <QueueLane
            key={queue.agent.id}
            queue={queue}
            actions={actions}
            index={index}
            count={view.queues.length}
          />
        ))}
      </section>
    </div>
  );
}

function Availability({ queue, actions, index }: Omit<LaneProps, "count">) {
  const { agent, minutes, tasks } = queue;
  const { selected, formatValue, formatDate, labels, now } = actions;
  const proposed =
    selected?.target === index && !tasks.includes(selected.task) ? selected.task : undefined;
  return (
    <div
      className={cn(
        "rounded-md px-1.5 py-0.5",
        proposed
          ? "bg-trail/10 text-trail-strong"
          : minutes
            ? "bg-muted"
            : "bg-success/10 text-success",
      )}
    >
      {busyUntil(now, minutes + (proposed?.estimate ?? 0), labels, formatDate)}
      {proposed &&
        agent.rate !== undefined &&
        ` ${labels.addedCost(formatValue(proposed.estimate * agent.rate))}`}
    </div>
  );
}
interface TaskProps {
  task: DelegateTask;
  from: number;
  count: number;
  actions: BoardActions;
  running?: boolean;
}

function handleConfirmOrArrow(
  key: string,
  held: boolean,
  { task, from, count, actions }: TaskProps,
): boolean {
  const { selected, assign, pick } = actions;
  if (held && selected && (key === "ArrowUp" || key === "ArrowDown")) {
    const delta = key === "ArrowUp" ? -1 : 1;
    pick(task, Math.max(-1, Math.min(count - 1, selected.target + delta)));
    return true;
  }
  if (key !== "Enter" && key !== " ") return false;
  if (held && selected) assign(task, selected.target);
  else pick(task, Math.max(0, from));
  return true;
}

function handleKeyAction(key: string, props: TaskProps): boolean {
  const { task, count, actions } = props;
  if (key === "Escape") {
    actions.cancel();
    return true;
  }
  const slot = Number(key);
  if (slot > 0 && slot <= count) {
    actions.assign(task, slot - 1);
    return true;
  }
  const held = actions.selected?.task.id === task.id;
  return handleConfirmOrArrow(key, held, props);
}

function keyboard(event: KeyboardEvent<HTMLButtonElement>, props: TaskProps) {
  if (!props.actions.interactive) return;
  if (handleKeyAction(event.key, props)) event.preventDefault();
}

function dropIndex(event: PointerEvent<HTMLButtonElement>) {
  const destination = document
    .elementFromPoint(event.clientX, event.clientY)
    ?.closest<HTMLElement>("[data-delegate-target]");
  const root = event.currentTarget.closest("[data-slot=delegate-board]");
  return destination && root?.contains(destination)
    ? Number(destination.dataset.delegateTarget)
    : -2;
}

function usePickup({ task, actions, from }: TaskProps) {
  const origin = useRef<{ x: number; y: number; drag: boolean } | null>(null);
  function onPointerDown(e: PointerEvent<HTMLButtonElement>) {
    if (!actions.interactive || !e.isPrimary || e.button !== 0) return;
    origin.current = { x: e.clientX, y: e.clientY, drag: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: PointerEvent<HTMLButtonElement>) {
    const p = origin.current;
    if (!p || !e.isPrimary) return;
    const x = e.clientX - p.x;
    const y = e.clientY - p.y;
    if (!p.drag && Math.hypot(x, y) < 4) return;
    p.drag = true;
    e.currentTarget.style.translate = `${x}px ${y}px`;
    e.currentTarget.style.pointerEvents = "none";
    e.currentTarget.style.zIndex = "var(--ui-z-overlay)";
    actions.pick(task, dropIndex(e));
  }
  function release(e: PointerEvent<HTMLButtonElement>) {
    const p = origin.current;
    if (!p) return;
    origin.current = null;
    const target = p.drag ? dropIndex(e) : from;
    const style = e.currentTarget.style;
    style.translate = "";
    style.pointerEvents = "";
    style.zIndex = "";
    if (e.type !== "pointerup") actions.cancel();
    else if (p.drag) {
      if (target >= -1) actions.assign(task, target);
      else actions.cancel();
    } else if (actions.selected?.task.id === task.id) actions.cancel();
    else actions.pick(task, Math.max(0, from));
  }
  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
  };
}

function TaskButton(props: TaskProps) {
  const { task, from, actions, running } = props;
  const pointer = usePickup(props);
  const held = actions.selected?.task.id === task.id;
  const reduced = useReducedMotion();
  const baseClass = cn(
    taskButton,
    !actions.interactive && "cursor-default active:cursor-default",
    from === -1
      ? "w-full gap-2 rounded-lg bg-card px-2 py-2.5 text-left shadow-sm ring-1 ring-border/60"
      : running
        ? "bg-trail/10 text-trail-strong"
        : "hover:bg-muted",
    held && "ring-2 ring-info",
  );

  if (!actions.interactive) {
    return (
      <div data-delegate-task={task.id} className={baseClass}>
        <TaskContents task={task} from={from} running={running} actions={actions} />
      </div>
    );
  }

  return (
    <motion.button
      type="button"
      initial={false}
      animate={{ y: reduced ? 0 : [4, 0] }}
      transition={{ type: "spring", stiffness: 350, damping: 30 }}
      data-delegate-task={task.id}
      aria-pressed={held}
      aria-describedby={actions.instructions}
      {...pointer}
      onKeyDown={(e) => keyboard(e, props)}
      className={baseClass}
    >
      <TaskContents task={task} from={from} running={running} actions={actions} />
    </motion.button>
  );
}

function TaskContents({
  task,
  from,
  running,
  actions,
}: Pick<TaskProps, "task" | "from" | "running" | "actions">) {
  return (
    <>
      {from === -1 ? (
        actions.interactive ? (
          <GripVertical aria-hidden size={13} className="shrink-0 text-muted-foreground" />
        ) : null
      ) : (
        running && (
          <LoaderCircle aria-hidden size={12} className="shrink-0 motion-safe:animate-spin" />
        )
      )}
      {from !== -1 && !running && task.tools && (
        <span aria-hidden className="flex shrink-0 gap-1">
          {task.tools}
        </span>
      )}
      <span className="min-w-0">
        <span
          title={task.title}
          className={cn("block truncate", from === -1 && "text-[13px] font-medium")}
        >
          {task.title}
        </span>
        {from === -1 && (
          <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground [&_svg]:shrink-0">
            <span aria-hidden className="inline-flex items-center gap-1">
              {task.tools}
            </span>{" "}
            {actions.labels.estimateMinutes(task.estimate)}
          </span>
        )}
      </span>
    </>
  );
}
function nativeDivProps<TSource>(props: DelegateBoardProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    now: _now,
    mode: _mode,
    defaultMode: _defaultMode,
    onModeChange: _onModeChange,
    onAssign: _onAssign,
    suggestion: _suggestion,
    formatValue: _formatValue,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useClock(now: number | undefined) {
  const [time, tick] = useState<number>();
  useEffect(() => {
    if (now !== undefined) return;
    const first = requestAnimationFrame(() => tick(Date.now()));
    const clock = setInterval(() => tick(Date.now()), 15000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(clock);
    };
  }, [now]);
  return now ?? time;
}

function useAuto(next: Dispatch | undefined, assign: BoardActions["assign"]) {
  const scheduled = useRef(assign);
  useEffect(() => {
    scheduled.current = assign;
  }, [assign]);
  useEffect(() => {
    if (!next) return;
    const timer = setTimeout(() => scheduled.current(next.task, next.target), 1000);
    return () => clearTimeout(timer);
  }, [next]);
}

function useTaskFocus() {
  const root = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  useEffect(() => {
    if (pending.current === null) return;
    const item = Array.from(
      root.current?.querySelectorAll<HTMLButtonElement>("[data-delegate-task]") ?? [],
    ).find((n) => n.dataset.delegateTask === pending.current);
    item?.focus({ preventScroll: true });
    pending.current = null;
  });
  return {
    root,
    requestFocus: (id: string) => {
      pending.current = id;
    },
  };
}

interface AllocationArgs {
  data: DelegateBoardData;
  onAssign?: (taskId: string, agentId: string | null) => void;
  now?: number;
  formatValue: (amount: number) => string;
  formatDate: (date: Date, options: { nextDay: boolean }) => string;
  labels: DelegateBoardLabels;
  suggestion?: DelegateSuggestion | null;
  automatic: boolean;
}

function resolveSelected(
  picked: Dispatch | undefined,
  suggestion: DelegateSuggestion | null | undefined,
  data: DelegateBoardData,
): Dispatch | undefined {
  if (picked) return picked;
  const suggested = data.tasks.find((t) => t.id === suggestion?.taskId);
  if (!suggested) return undefined;
  return { task: suggested, target: data.agents.findIndex((a) => a.id === suggestion?.agentId) };
}

function useAllocation(args: AllocationArgs) {
  const { data, onAssign, now, formatValue, formatDate, labels, suggestion, automatic } = args;
  const [picked, setPicked] = useState<Dispatch>();
  const [announcement, say] = useState("");
  const view = useMemo(() => groupTasks(data.agents, data.tasks), [data.agents, data.tasks]);
  const { root, requestFocus } = useTaskFocus();
  const interactive = Boolean(onAssign);

  function assign(task: DelegateTask, target: number) {
    if (!onAssign) return;
    const agent = data.agents[target];
    setPicked(undefined);
    if (!automatic) requestFocus(task.id);
    onAssign(task.id, agent?.id ?? null);
    say(labels.assignedAnnouncement(task.title, agent?.name ?? labels.unassignedTarget));
  }
  function pick(task: DelegateTask, target: number) {
    if (!interactive || (picked?.task === task && picked.target === target)) return;
    setPicked({ task, target });
    say(labels.pickedAnnouncement(task.title));
  }
  useAuto(interactive && automatic && !picked ? view.auto : undefined, assign);
  const actions: BoardActions = {
    interactive,
    selected: resolveSelected(picked, suggestion, data),
    assign,
    pick,
    cancel: () => (setPicked(undefined), say(labels.cancelledAnnouncement)),
    instructions: useId(),
    now: useClock(now),
    formatValue,
    formatDate,
    labels,
    automatic,
  };
  return { view, actions, announcement, root };
}

function BoardBody(props: AllocationArgs) {
  const { view, actions, root, announcement } = useAllocation(props);
  return (
    <div ref={root}>
      <Queues view={view} actions={actions} />
      <span className="sr-only" id={actions.instructions}>
        {props.labels.instructions}
      </span>
      <output className="sr-only">{announcement}</output>
    </div>
  );
}

function useBoardMode(
  mode: DelegateMode | undefined,
  defaultMode: DelegateMode | undefined,
  onModeChange: ((next: DelegateMode) => void) | undefined,
) {
  const [internalMode, setInternalMode] = useState<DelegateMode>(defaultMode ?? "manual");
  const currentMode = mode ?? internalMode;
  const toggle = () => {
    const next: DelegateMode = currentMode === "auto" ? "manual" : "auto";
    if (mode === undefined) setInternalMode(next);
    onModeChange?.(next);
  };
  return { currentMode, automatic: currentMode === "auto", toggle };
}

function BoardRegion<TSource>({
  props,
  data,
  dataStatus,
  labels,
  automatic,
}: {
  props: DelegateBoardProps<TSource>;
  data: DelegateBoardData | undefined;
  dataStatus: DataStatus;
  labels: DelegateBoardLabels;
  automatic: boolean;
}) {
  return (
    <DataState
      status={dataStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={4}
      className="px-4 py-6"
    >
      {data && (
        <BoardBody
          data={data}
          onAssign={props.onAssign}
          now={props.now}
          formatValue={props.formatValue ?? formatDelegateAmount}
          formatDate={props.formatDate ?? formatDelegateTime}
          labels={labels}
          suggestion={props.suggestion}
          automatic={automatic}
        />
      )}
    </DataState>
  );
}

export function DelegateBoard<TSource = DelegateBoardData>(props: DelegateBoardProps<TSource>) {
  const data = useAdaptedData(props);
  const isEmpty = !data || (data.agents.length === 0 && data.tasks.length === 0);
  const dataStatus = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_DELEGATE_BOARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const { currentMode, automatic, toggle } = useBoardMode(
    props.mode,
    props.defaultMode,
    props.onModeChange,
  );

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="delegate-board"
      data-status={dataStatus}
      data-mode={currentMode}
      aria-busy={dataStatus === "loading" || undefined}
      className={cn(delegateBoardVariants, props.className)}
    >
      <BoardHeader
        title={props.title ?? labels.title}
        automatic={automatic}
        interactive={Boolean(props.onAssign)}
        dataStatus={dataStatus}
        labels={labels}
        toggle={toggle}
      />
      <BoardRegion
        props={props}
        data={data}
        dataStatus={dataStatus}
        labels={labels}
        automatic={automatic}
      />
    </div>
  );
}
