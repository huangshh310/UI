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
import { Popover } from "@base-ui/react/popover";
import { ArrowUpRight, Sparkles, TriangleAlert } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const laneColors = {
  done: { block: "bg-foreground/5 text-card-foreground" },
  running: {
    block: "bg-info-soft text-info shadow-[inset_-2px_0_0_var(--lane-blue)]",
  },
  waiting: { block: "bg-warning-soft text-warning" },
  failed: { block: "bg-destructive-soft text-destructive" },
};

export const laneShell =
  "@container/lanes mx-auto w-full max-w-[760px] min-w-0 rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border [--lane-blue:var(--ui-info)] [&_*]:box-border";

export const laneAction =
  "m-0 inline-flex h-6 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-2 py-0 font-sans text-xs font-medium outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const laneTrigger =
  "@container/task relative m-0 flex h-7 w-full min-w-0 cursor-pointer appearance-none items-center overflow-hidden rounded-md border-0 p-0 text-left font-sans text-xs leading-4 whitespace-nowrap outline-none hover:ring-1 hover:ring-current focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-expanded:ring-1 aria-expanded:ring-current";

export const lanePopup =
  "box-border max-w-[calc(100vw-24px)] rounded-lg font-sans text-xs leading-4 shadow-lg outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none";
export type LaneTaskStatus = "done" | "running" | "waiting" | "failed";

export interface LaneAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
}

export interface LaneTask {
  id: string;
  agentId: string;
  title: string;
  status: LaneTaskStatus;
  start: number;
  end?: number;
  handoffTo?: string;
  ask?: string;
  summary?: readonly string[] | string;
  tools?: readonly ReactNode[];
}

export interface AgentLanesData {
  agents: readonly LaneAgent[];
  tasks: readonly LaneTask[];
}

export interface AgentLanesLabels extends DataStateLabels {
  title: string;
  statusDone: string;
  statusRunning: string;
  statusWaiting: string;
  statusFailed: string;
  agentIdle: string;
  runningCount: (count: number) => string;
  waitingCount: (count: number) => string;
  noWaiting: string;
  windowSpan: (duration: string) => string;
  nowTick: string;
  durationSeconds: (seconds: number) => string;
  durationMinutes: (minutes: number) => string;
  defaultAsk: string;
  approve: string;
  reject: string;
  openAction: string;
  approvalDialogLabel: (title: string) => string;
  detailDialogLabel: (title: string) => string;
  taskAriaLabel: (title: string, status: string, agent: string, duration: string) => string;
}

export interface AgentLanesBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  span?: number;
  now?: number;
  openTaskId?: string | null;
  defaultOpenTaskId?: string | null;
  onOpenTaskIdChange?: (taskId: string | null) => void;
  onApprove?: (task: LaneTask) => void;
  onReject?: (task: LaneTask) => void;
  onOpen?: (task: LaneTask) => void;
  formatValue?: (ms: number) => string;
  labels?: Partial<AgentLanesLabels>;
}

export type AgentLanesProps<TSource = AgentLanesData> = AgentLanesBaseProps &
  DataSourceProps<AgentLanesData, TSource>;
export const DEFAULT_AGENT_LANES_LABELS: AgentLanesLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无泳道任务数据",
  title: "智能体",
  statusDone: "已完成",
  statusRunning: "运行中",
  statusWaiting: "待确认",
  statusFailed: "失败",
  agentIdle: "空闲",
  runningCount: (count) => `${count} 个运行中`,
  waitingCount: (count) => `${count} 个待确认`,
  noWaiting: "没有待确认任务",
  windowSpan: (duration) => `近 ${duration}`,
  nowTick: "现在",
  durationSeconds: (seconds) => `${seconds} 秒`,
  durationMinutes: (minutes) => `${minutes} 分钟`,
  defaultAsk: "是否允许继续执行此任务？",
  approve: "批准",
  reject: "拒绝",
  openAction: "打开",
  approvalDialogLabel: (title) => `${title}审批`,
  detailDialogLabel: (title) => `${title}详情`,
  taskAriaLabel: (title, status, agent, duration) => `${title} ${status}，${agent}，${duration}`,
};

interface LaneBlock {
  task: LaneTask;
  row: number;
  left: number;
  right: number;
  duration: number;
}

interface LaneRow {
  agent: LaneAgent;
  blocks: LaneBlock[];
  running: boolean;
  waiting: boolean;
}

function laneStateLabel(status: LaneTaskStatus, labels: AgentLanesLabels): string {
  switch (status) {
    case "done":
      return labels.statusDone;
    case "running":
      return labels.statusRunning;
    case "waiting":
      return labels.statusWaiting;
    case "failed":
      return labels.statusFailed;
  }
}

export function formatLaneDuration(
  ms: number,
  labels: Pick<
    AgentLanesLabels,
    "durationSeconds" | "durationMinutes"
  > = DEFAULT_AGENT_LANES_LABELS,
): string {
  if (ms < 60000) return labels.durationSeconds(Math.max(0, Math.floor(ms / 1000)));
  return labels.durationMinutes(Math.floor(ms / 60000));
}

function visibleBlock(task: LaneTask, row: number, now: number, span: number) {
  const cutoff = now - span;
  const end = Math.min(now, task.end ?? now);
  if (end <= cutoff || task.start > now || end < task.start) return;
  const left = Math.max(0, (task.start - cutoff) / span);
  return { task, row, left, right: (end - cutoff) / span, duration: end - task.start };
}

function laneLinks(visible: Map<string, LaneBlock>, rows: LaneRow[], indices: Map<string, number>) {
  const links = [];
  for (const source of visible.values()) {
    const { handoffTo, end } = source.task;
    if (!handoffTo || end === undefined) continue;
    const index = indices.get(handoffTo);
    const target =
      visible.get(handoffTo) ??
      (index === undefined ? undefined : rows[index]?.blocks.find((b) => b.task.start >= end));
    if (target && source.row !== target.row) links.push({ source, target });
  }
  return links;
}

function laneModel(
  agents: readonly LaneAgent[],
  tasks: readonly LaneTask[],
  now: number,
  span: number,
) {
  const rows: LaneRow[] = agents.map((agent) => ({
    agent,
    blocks: [],
    waiting: false,
    running: false,
  }));
  const indices = new Map(agents.map((a, i) => [a.id, i]));
  const visible = new Map<string, LaneBlock>();
  let waiting = 0;
  let running = 0;
  for (const task of tasks) {
    const index = indices.get(task.agentId);
    if (index === undefined) continue;
    const block = visibleBlock(task, index, now, span);
    if (!block) continue;
    const row = rows[index]!;
    row.blocks.push(block);
    visible.set(task.id, block);
    if (task.status === "waiting") {
      waiting++;
      row.waiting = true;
    }
    if (task.status === "running") {
      running++;
      row.running = true;
    }
  }
  for (const row of rows) row.blocks.sort((a, b) => a.task.start - b.task.start);
  const links = laneLinks(visible, rows, indices);
  return { rows, links, running, waiting };
}

type LaneModel = ReturnType<typeof laneModel>;
interface LaneActions extends Pick<AgentLanesBaseProps, "onApprove" | "onReject" | "onOpen"> {
  openTaskId: string | null;
  setOpenTaskId: (id: string | null) => void;
  formatValue: (ms: number) => string;
  labels: AgentLanesLabels;
}

interface TaskProps {
  block: LaneBlock;
  agent: string;
  actions: LaneActions;
}

function LaneCaption({ task, labels }: { task: LaneTask; labels: AgentLanesLabels }) {
  const waiting = task.status === "waiting";
  return (
    <span className="flex w-full min-w-0 items-center gap-1 px-0.5 @min-[42px]/task:px-1.5">
      {!!task.tools?.length && (
        <span
          aria-hidden
          className="hidden shrink-0 items-center gap-0.5 @min-[58px]/task:inline-flex"
        >
          {task.tools.slice(0, 2).map((tool, i) => (
            <span
              key={i}
              className="inline-flex size-3 items-center justify-center text-card-foreground [&_svg]:size-3"
            >
              {tool}
            </span>
          ))}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{task.title}</span>
      {waiting && (
        <span
          aria-hidden
          className="hidden shrink-0 items-center gap-1 rounded-sm bg-card px-1 text-[11px] shadow-xs @min-[32px]/task:flex"
        >
          <TriangleAlert size={11} />
          <span className="hidden @min-[155px]/task:inline">{labels.statusWaiting}</span>
        </span>
      )}
    </span>
  );
}

function LaneDecision({
  task,
  labels,
  onApprove,
  onReject,
  primary,
}: {
  task: LaneTask;
  labels: AgentLanesLabels;
  onApprove?: () => void;
  onReject?: () => void;
  primary: Ref<HTMLButtonElement>;
}) {
  const hasActions = Boolean(onApprove || onReject);
  return (
    <>
      <div className="font-medium">{task.title}</div>
      <div className="mt-1 leading-5 text-muted-foreground">{task.ask ?? labels.defaultAsk}</div>
      {hasActions && (
        <div className="mt-3 flex flex-row-reverse gap-2">
          {onApprove && (
            <button
              type="button"
              ref={primary}
              className={cn(laneAction, "bg-foreground text-background hover:bg-foreground/90")}
              onClick={onApprove}
            >
              {labels.approve}
            </button>
          )}
          {onReject && (
            <button
              type="button"
              ref={onApprove ? undefined : primary}
              className={cn(
                laneAction,
                "bg-card text-card-foreground shadow-xs ring-1 ring-border hover:bg-muted",
              )}
              onClick={onReject}
            >
              {labels.reject}
            </button>
          )}
        </div>
      )}
    </>
  );
}

function LaneSummary({
  block,
  agent,
  actions,
  open,
}: {
  block: LaneBlock;
  agent: string;
  actions: LaneActions;
  open?: () => void;
}) {
  const { task, duration } = block;
  const lines = typeof task.summary === "string" ? [task.summary] : task.summary;
  const statusLabel = laneStateLabel(task.status, actions.labels);
  return (
    <>
      <div className="text-[11px] font-medium">
        {agent} · {statusLabel} · {actions.formatValue(duration)}
      </div>
      {lines?.length ? (
        <ul className="m-0 mt-1 list-disc space-y-0.5 pl-3.5">
          {lines.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      ) : (
        <div className="mt-1">{task.title}</div>
      )}
      {open && (
        <button
          type="button"
          className={cn(laneAction, "mt-1 bg-transparent px-0 text-inherit hover:underline")}
          onClick={open}
        >
          {actions.labels.openAction}
          <ArrowUpRight size={12} aria-hidden />
        </button>
      )}
    </>
  );
}

function bindTaskCallback(
  handler: ((task: LaneTask) => void) | undefined,
  task: LaneTask,
  close: () => void,
) {
  if (!handler) return undefined;
  return () => {
    close();
    handler(task);
  };
}

function LaneContent({ block, agent, actions, close }: TaskProps & { close: () => void }) {
  const primary = useRef<HTMLButtonElement>(null);
  const { task } = block;
  const waiting = task.status === "waiting";
  const approve = bindTaskCallback(actions.onApprove, task, close);
  const reject = bindTaskCallback(actions.onReject, task, close);
  const open = bindTaskCallback(actions.onOpen, task, close);
  const hasApprovalActions = waiting && Boolean(approve || reject);
  return (
    <Popover.Portal>
      <Popover.Positioner sideOffset={6} className="z-(--ui-z-popover) outline-none">
        <Popover.Popup
          data-slot="agent-lanes-popover"
          aria-label={
            waiting
              ? actions.labels.approvalDialogLabel(task.title)
              : actions.labels.detailDialogLabel(task.title)
          }
          initialFocus={hasApprovalActions ? primary : false}
          className={cn(
            lanePopup,
            "wrap-anywhere",
            waiting
              ? "w-[268px] bg-popover p-3 text-popover-foreground ring-1 ring-border"
              : "w-max max-w-[min(260px,calc(100vw-24px))] bg-foreground px-2.5 py-2 text-background",
          )}
        >
          {waiting ? (
            <LaneDecision
              primary={primary}
              task={task}
              labels={actions.labels}
              onApprove={approve}
              onReject={reject}
            />
          ) : (
            <LaneSummary block={block} agent={agent} actions={actions} open={open} />
          )}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}

function LaneTaskButton(props: TaskProps) {
  const { task, duration } = props.block;
  const { actions } = props;
  const state = laneColors[task.status];
  const statusLabel = laneStateLabel(task.status, actions.labels);
  const waiting = task.status === "waiting";
  const isOpen = actions.openTaskId === task.id;
  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={(nextOpen) => {
        actions.setOpenTaskId(nextOpen ? task.id : isOpen ? null : actions.openTaskId);
      }}
    >
      <Popover.Trigger
        type="button"
        data-slot="agent-lanes-task"
        openOnHover={!waiting}
        delay={160}
        closeDelay={120}
        className={cn(laneTrigger, state.block)}
        aria-label={actions.labels.taskAriaLabel(
          task.title,
          statusLabel,
          props.agent,
          actions.formatValue(duration),
        )}
      >
        <LaneCaption task={task} labels={actions.labels} />
      </Popover.Trigger>
      <LaneContent {...props} close={() => actions.setOpenTaskId(null)} />
    </Popover.Root>
  );
}
function LaneIdentity({ row, labels }: { row: LaneRow; labels: AgentLanesLabels }) {
  const { agent, waiting, running } = row;
  return (
    <div className="flex h-12 min-w-0 items-center gap-2 pr-1.5" title={agent.name}>
      <span
        aria-hidden
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-card font-medium text-card-foreground shadow-xs ring-1 ring-border [&_svg]:size-3.5"
      >
        {agent.avatar ?? agent.name.slice(0, 1)}
      </span>
      <div data-lane-name="" className="hidden min-w-0 @min-[520px]/lanes:block">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[13px] font-medium">{agent.name}</span>
          {waiting ? (
            <span className="shrink-0 rounded-sm bg-warning/10 px-1 text-[10px] text-warning">
              {labels.statusWaiting}
            </span>
          ) : (
            !running && (
              <span className="shrink-0 rounded-sm bg-muted px-1 text-[10px] text-muted-foreground">
                {labels.agentIdle}
              </span>
            )
          )}
        </div>
        {agent.model && (
          <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{agent.model}</div>
        )}
      </div>
    </div>
  );
}

function LaneGrid({ span, nowLabel }: { span: number; nowLabel: string }) {
  const unit = span >= 3600000 ? "h" : span >= 60000 ? "m" : "s";
  const step = span / 6 / (unit === "h" ? 3600000 : unit === "m" ? 60000 : 1000);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 text-[11px] leading-4 tabular-nums text-muted-foreground"
    >
      {[5, 4, 3, 2, 1].map((n) => (
        <div
          key={n}
          className={cn(
            "absolute inset-y-0 flex flex-col items-center",
            n % 2 === 1 && "@max-[350px]/lanes:hidden",
          )}
          style={{ left: `${((6 - n) / 6) * 100}%` }}
        >
          <span className="absolute top-0 whitespace-nowrap">
            −{Number((step * n).toFixed(1))}
            {unit}
          </span>
          <span className="mt-5 h-full border-0 border-l border-dashed border-border" />
        </div>
      ))}
      <span className="absolute top-0 right-0 rounded-sm bg-(--lane-blue)/5 px-1 text-(--lane-blue)">
        {nowLabel}
      </span>
    </div>
  );
}

function LaneHandoffs({ links, height }: { links: LaneModel["links"]; height: number }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 600 ${height}`}
      preserveAspectRatio="none"
      fill="none"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      {links.map(({ source, target }) => {
        const start = source.right * 600;
        const end = target.left * 600;
        const y = source.row * 48 + 24;
        const to = target.row * 48 + 24;
        const offset = Math.min(36, Math.max(10, (end - start) * 0.6));
        return (
          <path
            data-lane-handoff=""
            key={source.task.id}
            d={["M", start, y, "C", start + offset, y, end - offset, to, end, to].join(" ")}
            className={
              target.task.status === "running"
                ? "stroke-(--lane-blue)/60"
                : "stroke-muted-foreground/50"
            }
            strokeWidth={1}
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

function TaskRow({ row, actions }: { row: LaneRow; actions: LaneActions }) {
  const reduced = useReducedMotion();
  return (
    <ul
      aria-label={row.agent.name}
      className="relative m-0 h-12 list-none border-0 border-b border-solid border-border p-0"
    >
      {row.blocks.map((block) => {
        const { left, right, task } = block;
        const width = (right - left) * 100;
        return (
          <motion.li
            key={task.id}
            className="absolute top-2.5 h-7 min-w-0"
            layout={!reduced}
            initial={false}
            style={{
              left: `min(${left * 100}%, calc(100% - 4px))`,
              width: `max(4px, ${width}%)`,
            }}
            transition={{ duration: reduced ? 0 : 0.32, ease: "linear" }}
          >
            <LaneTaskButton block={block} agent={row.agent.name} actions={actions} />
          </motion.li>
        );
      })}
    </ul>
  );
}

function LaneTimeline({
  model,
  span,
  actions,
}: {
  model: LaneModel;
  span: number;
  actions: LaneActions;
}) {
  const { rows, links } = model;
  return (
    <div
      data-slot="agent-lanes-timeline"
      className="grid grid-cols-[2rem_minmax(0,1fr)] px-3 pt-1 pb-3 @min-[520px]/lanes:grid-cols-[154px_minmax(0,1fr)] @min-[520px]/lanes:px-4"
    >
      <div className="pt-5">
        {rows.map((row) => (
          <LaneIdentity key={row.agent.id} row={row} labels={actions.labels} />
        ))}
      </div>
      <div className="relative min-w-0 pt-5">
        <LaneGrid span={span} nowLabel={actions.labels.nowTick} />
        <div className="relative">
          {links.length > 0 && <LaneHandoffs links={links} height={rows.length * 48} />}
          {rows.map((row) => (
            <TaskRow key={row.agent.id} row={row} actions={actions} />
          ))}
        </div>
      </div>
    </div>
  );
}
const NO_AGENTS: readonly LaneAgent[] = [];
const NO_TASKS: readonly LaneTask[] = [];

function nativeArticleProps<TSource>(props: AgentLanesProps<TSource>) {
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
    span: _span,
    now: _now,
    openTaskId: _openTaskId,
    defaultOpenTaskId: _defaultOpenTaskId,
    onOpenTaskIdChange: _onOpenTaskIdChange,
    onApprove: _onApprove,
    onReject: _onReject,
    onOpen: _onOpen,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useLaneTime(now: number | undefined, active: boolean) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (now !== undefined || !active) return;
    const update = () => setTime(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [now, active]);
  return now ?? time;
}

function LaneHeader({
  titleId,
  title,
  model,
  span,
  formatValue,
  labels,
  showCounts,
}: {
  titleId: string;
  title: ReactNode;
  model: LaneModel;
  span: number;
  formatValue: (ms: number) => string;
  labels: AgentLanesLabels;
  showCounts: boolean;
}) {
  return (
    <div
      data-slot="agent-lanes-header"
      className="flex min-h-12 flex-wrap items-center gap-x-2.5 gap-y-1 border-0 border-b border-solid border-border px-3 py-2 @min-[520px]/lanes:px-4"
    >
      <span id={titleId} className="inline-flex items-center gap-2 text-[13px] font-medium">
        <Sparkles size={14} aria-hidden className="text-(--lane-blue)" />
        {title}
      </span>
      {showCounts && model.running > 0 && (
        <span className="hidden items-center gap-1.5 text-muted-foreground @min-[390px]/lanes:inline-flex">
          <span className="size-1.5 rounded-full bg-(--lane-blue)" />
          {labels.runningCount(model.running)}
        </span>
      )}
      {showCounts && (
        <output aria-live="polite" className="inline-flex items-center gap-1.5 text-warning">
          {model.waiting > 0 ? (
            <>
              <span className="size-1.5 rounded-full bg-warning" />
              {labels.waitingCount(model.waiting)}
            </>
          ) : (
            <span className="sr-only">{labels.noWaiting}</span>
          )}
        </output>
      )}
      <span className="ml-auto rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
        {labels.windowSpan(formatValue(span))}
      </span>
    </div>
  );
}

function useLanesOpenTask(
  openTaskId: string | null | undefined,
  defaultOpenTaskId: string | null | undefined,
  onOpenTaskIdChange: ((taskId: string | null) => void) | undefined,
) {
  const [innerOpenTaskId, setInnerOpenTaskId] = useState<string | null>(defaultOpenTaskId ?? null);
  const activeId = openTaskId !== undefined ? openTaskId : innerOpenTaskId;
  const setActiveId = (id: string | null) => {
    if (openTaskId === undefined) setInnerOpenTaskId(id);
    onOpenTaskIdChange?.(id);
  };
  return { openTaskId: activeId, setOpenTaskId: setActiveId };
}

function useLanesState<TSource>(props: AgentLanesProps<TSource>) {
  const adapted = useAdaptedData(props);
  const agents = adapted?.agents ?? NO_AGENTS;
  const tasks = adapted?.tasks ?? NO_TASKS;
  const status: DataStatus = resolveDataStatus(props.status, agents.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_LANES_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatValue = props.formatValue ?? ((ms: number) => formatLaneDuration(ms, labels));
  const clock = useLaneTime(props.now, status === "success");
  const windowMs = Math.max(1, props.span ?? 1800000);
  const model = useMemo(
    () => laneModel(agents, tasks, clock, windowMs),
    [agents, tasks, clock, windowMs],
  );
  const { openTaskId, setOpenTaskId } = useLanesOpenTask(
    props.openTaskId,
    props.defaultOpenTaskId,
    props.onOpenTaskIdChange,
  );
  const actions: LaneActions = {
    openTaskId,
    setOpenTaskId,
    onApprove: props.onApprove,
    onReject: props.onReject,
    onOpen: props.onOpen,
    formatValue,
    labels,
  };
  return { status, labels, formatValue, windowMs, model, actions };
}

export function AgentLanes<TSource = AgentLanesData>(props: AgentLanesProps<TSource>) {
  const { status, labels, formatValue, windowMs, model, actions } = useLanesState(props);
  const titleId = useId();
  return (
    <article
      {...nativeArticleProps(props)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-lanes"
      data-status={status}
      className={cn(laneShell, props.className)}
    >
      <LaneHeader
        titleId={titleId}
        title={props.title ?? labels.title}
        model={model}
        span={windowMs}
        formatValue={formatValue}
        labels={labels}
        showCounts={status === "success"}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="p-4"
      >
        <LaneTimeline model={model} span={windowMs} actions={actions} />
      </DataState>
    </article>
  );
}
