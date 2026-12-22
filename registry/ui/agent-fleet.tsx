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
import { Bot, Check, CirclePause, Clock3, LoaderCircle, Minus, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const fleetStates = {
  running: {
    icon: LoaderCircle,
    tone: "bg-(--fleet-blue)/5 text-(--fleet-blue)",
  },
  done: { icon: Check, tone: "bg-success/10 text-success" },
  waiting: { icon: Clock3, tone: "bg-warning/10 text-warning" },
  failed: { icon: X, tone: "bg-destructive/10 text-destructive" },
  queued: { icon: Minus, tone: "bg-muted text-muted-foreground" },
  stopped: { icon: CirclePause, tone: "bg-muted text-muted-foreground" },
};

export const fleetCard =
  "relative m-0 flex h-24 w-full min-w-0 shrink-0 appearance-none flex-col justify-between rounded-xl border-0 bg-card p-2.5 text-left font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border/50 outline-none transition-[box-shadow,background-color] duration-(--ui-duration-normal) enabled:cursor-pointer enabled:hover:shadow-md enabled:hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const fleetTile =
  "inline-flex shrink-0 items-center justify-center rounded-md bg-card text-card-foreground shadow-xs ring-1 ring-border/60";

export const fleetAction =
  "m-0 inline-flex h-5 cursor-pointer appearance-none items-center justify-center rounded-md border-0 px-2 py-0 font-sans text-[11px] font-medium shadow-xs ring-1 ring-border/60 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const fleetQuiet = "bg-card text-card-foreground hover:bg-muted";
export type FleetStatus = "queued" | "running" | "waiting" | "done" | "failed" | "stopped";

export type FleetAction = "approve" | "reject" | "retry" | "dismiss";

export interface FleetStep {
  title: string;
  status?: FleetStatus;
  tool?: ReactNode;
  took?: number | string;
}

export interface FleetAgent {
  id: string;
  name: string;
  task: string;
  model?: string;
  avatar?: ReactNode;
  tools?: readonly ReactNode[];
  status: FleetStatus;
  steps?: readonly FleetStep[];
  cost?: number;
  started?: number;
  ended?: number;
  children?: readonly FleetAgent[];
  ask?: string;
  error?: string;
}

export type AgentFleetItem = FleetAgent;

export type AgentFleetData = readonly FleetAgent[];

export interface AgentFleetLabels extends DataStateLabels {
  title: string;
  statusRunning: string;
  statusDone: string;
  statusWaiting: string;
  statusFailed: string;
  statusQueued: string;
  statusStopped: string;
  summaryCounts: (leads: number, subagents: number) => string;
  summaryRunning: (count: number) => string;
  summaryWaiting: (count: number) => string;
  progressWaiting: (count: number) => string;
  progressFailed: (count: number) => string;
  progressDone: (count: number) => string;
  progressRunning: (running: number, total: number) => string;
  progressQueued: (count: number) => string;
  progressStopped: (count: number) => string;
  stepCount: (count: number) => string;
  stepsHeading: string;
  stepsCompleted: (done: number, total: number) => string;
  shortcutWaiting: string;
  shortcutFailed: string;
  promptWaiting: string;
  promptFailed: string;
  approve: string;
  reject: string;
  retryAction: string;
  dismiss: string;
  subagentsLabel: (name: string) => string;
  tasksDialogLabel: (name: string) => string;
}

export interface AgentFleetBaseProps
  extends Omit<ComponentProps<"article">, "title" | "onSelect" | "children">, DataStatusProps {
  title?: ReactNode;
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (id: string | null) => void;
  onResolve?: (agent: FleetAgent, action: FleetAction) => void;
  onSelect?: (agent: FleetAgent) => void;
  now?: number;
  formatValue?: (amount: number) => string;
  labels?: Partial<AgentFleetLabels>;
}

export type AgentFleetProps<TSource = AgentFleetData> = AgentFleetBaseProps &
  DataSourceProps<AgentFleetData, TSource>;
interface FleetView extends Pick<AgentFleetBaseProps, "onSelect" | "onResolve"> {
  clock: number;
  formatValue: (cost: number) => string;
  labels: AgentFleetLabels;
}

function FleetProgress({ stats, labels }: { stats: FleetSummary; labels: AgentFleetLabels }) {
  if (!stats.count) return null;
  return (
    <span className="flex min-w-0 items-center gap-1 truncate">
      {stats.waiting ? (
        <Clock3 aria-hidden size={11} />
      ) : (
        <svg aria-hidden viewBox="0 0 12 12" width="12" height="12" className="shrink-0">
          <circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle
            cx="6"
            cy="6"
            r="2"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            pathLength="1"
            strokeDasharray={`${stats.done / stats.count} 1`}
            transform="rotate(-90 6 6)"
          />
        </svg>
      )}
      <span className="truncate">{fleetProgress(stats, labels)}</span>
    </span>
  );
}

function FleetIdentity({ agent, labels }: { agent: FleetAgent; labels: AgentFleetLabels }) {
  const { icon: Icon, tone } = fleetStates[agent.status];
  const label = fleetStateLabel(agent.status, labels);
  return (
    <span className="flex w-full items-start gap-2">
      <span aria-hidden className={cn(fleetTile, "mt-0.5 size-5 [&_svg]:size-3.5")}>
        {agent.avatar ?? <Bot />}
      </span>
      <span className="flex h-7 min-w-0 flex-1 flex-col justify-center">
        <span className="truncate text-[13px] leading-4 font-medium">{agent.name}</span>
        {agent.model && (
          <span className="truncate text-[11px] leading-3 text-muted-foreground">
            {agent.model}
          </span>
        )}
      </span>
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-sm px-1.5 py-0.5 text-[11px] leading-3.5 font-medium",
          tone,
        )}
      >
        <Icon
          aria-hidden
          size={11}
          className={
            agent.status === "running" ? "animate-spin motion-reduce:animate-none" : undefined
          }
        />
        {label}
      </span>
    </span>
  );
}

function FleetTaskLine({ agent }: { agent: FleetAgent }) {
  return (
    <span className="flex w-full items-center gap-1.5 text-card-foreground/80">
      {!!agent.tools?.length && (
        <span aria-hidden className="inline-flex shrink-0 -space-x-1">
          {agent.tools.slice(0, 3).map((tool, index) => (
            <span
              key={index}
              className={cn(fleetTile, "size-3.5 rounded-sm ring-card [&_svg]:size-2.5")}
            >
              {tool}
            </span>
          ))}
        </span>
      )}
      <span className="truncate" title={agent.task}>
        {agent.task}
      </span>
    </span>
  );
}

function FleetCost({ agent, view, cost }: { agent: FleetAgent; view: FleetView; cost: number }) {
  const end =
    agent.ended ??
    (agent.status === "running" || agent.status === "waiting" ? view.clock : undefined);
  const elapsed =
    agent.started !== undefined && end !== undefined ? fleetDuration(end - agent.started) : null;
  return (
    <span className="min-w-0 truncate tabular-nums">
      <span className="font-medium text-card-foreground">{view.formatValue(cost)}</span>
      {elapsed && ` · ${elapsed}`}
    </span>
  );
}

function FleetContent({
  agent,
  view,
  stats,
  cost,
  shortcut,
}: {
  agent: FleetAgent;
  view: FleetView;
  stats?: FleetSummary;
  cost: number;
  shortcut?: string;
}) {
  return (
    <>
      <FleetIdentity agent={agent} labels={view.labels} />
      <FleetTaskLine agent={agent} />
      <span className="flex h-5 w-full items-center justify-between gap-1 whitespace-nowrap text-[11px] text-muted-foreground">
        {stats && <FleetProgress stats={stats} labels={view.labels} />}
        <FleetCost agent={agent} view={view} cost={cost} />
        {shortcut ? (
          <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 font-medium text-foreground shadow-xs">
            {shortcut}
          </span>
        ) : (
          !stats &&
          !!agent.steps?.length && <span>{view.labels.stepCount(agent.steps.length)}</span>
        )}
      </span>
    </>
  );
}

function FleetChild({ agent, view }: { agent: FleetAgent; view: FleetView }) {
  const needsAction = agent.status === "waiting" || agent.status === "failed";
  const shortcut =
    needsAction && view.onResolve
      ? agent.status === "waiting"
        ? view.labels.shortcutWaiting
        : view.labels.shortcutFailed
      : undefined;
  const hasDialog = needsAction || !!agent.steps?.length;
  const content = (
    <FleetContent agent={agent} view={view} shortcut={shortcut} cost={agent.cost ?? 0} />
  );
  if (hasDialog)
    return (
      <FleetTasks
        agent={agent}
        labels={view.labels}
        onSelect={view.onSelect}
        onResolve={view.onResolve}
      >
        {content}
      </FleetTasks>
    );
  if (view.onSelect)
    return (
      <button
        type="button"
        data-slot="agent-fleet-node"
        className={fleetCard}
        onClick={() => view.onSelect?.(agent)}
      >
        {content}
      </button>
    );
  return (
    <div data-slot="agent-fleet-node" className={fleetCard}>
      {content}
    </div>
  );
}
export const DEFAULT_AGENT_FLEET_LABELS: AgentFleetLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无智能体数据",
  title: "智能体分组",
  statusRunning: "运行中",
  statusDone: "已完成",
  statusWaiting: "待确认",
  statusFailed: "失败",
  statusQueued: "排队中",
  statusStopped: "已停止",
  summaryCounts: (leads, subagents) => `${leads} 个主智能体 / ${subagents} 个子智能体`,
  summaryRunning: (count) => `${count} 个运行中`,
  summaryWaiting: (count) => `${count} 个待确认`,
  progressWaiting: (count) => `${count} 个待确认`,
  progressFailed: (count) => `${count} 个失败`,
  progressDone: (count) => `${count} 个全部完成`,
  progressRunning: (running, total) => `${running}/${total} 运行中`,
  progressQueued: (count) => `${count} 个排队中`,
  progressStopped: (count) => `${count} 个已停止`,
  stepCount: (count) => `${count} 项任务`,
  stepsHeading: "任务",
  stepsCompleted: (done, total) => `${done}/${total} 已完成`,
  shortcutWaiting: "答复",
  shortcutFailed: "处理",
  promptWaiting: "需要你确认",
  promptFailed: "执行失败",
  approve: "批准",
  reject: "拒绝",
  retryAction: "重试",
  dismiss: "忽略",
  subagentsLabel: (name) => `${name}的子智能体`,
  tasksDialogLabel: (name) => `${name}的任务`,
};

export function formatFleetValue(value: number): string {
  return `$${value.toFixed(2)}`;
}

function fleetStateLabel(status: FleetStatus, labels: AgentFleetLabels): string {
  switch (status) {
    case "running":
      return labels.statusRunning;
    case "done":
      return labels.statusDone;
    case "waiting":
      return labels.statusWaiting;
    case "failed":
      return labels.statusFailed;
    case "queued":
      return labels.statusQueued;
    case "stopped":
      return labels.statusStopped;
  }
}

function fleetDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

function summarizeFleet(agents: readonly FleetAgent[]) {
  const result = {
    count: 0,
    running: 0,
    waiting: 0,
    done: 0,
    failed: 0,
    queued: 0,
    stopped: 0,
    cost: 0,
    depth: 0,
  };
  function visit(nodes: readonly FleetAgent[], depth: number) {
    for (const node of nodes) {
      result.count++;
      result[node.status]++;
      result.cost += node.cost ?? 0;
      result.depth = Math.max(result.depth, depth);
      if (node.children) visit(node.children, depth + 1);
    }
  }
  visit(agents, 1);
  return result;
}

type FleetSummary = ReturnType<typeof summarizeFleet>;

function fleetOverview(agents: readonly FleetAgent[]) {
  const totals = { count: 0, running: 0, waiting: 0, cost: 0, depth: 1 };
  const branches = agents.map((agent) => {
    const stats = summarizeFleet(agent.children ?? []);
    totals.depth = Math.max(totals.depth, stats.depth);
    totals.count += stats.count;
    totals.running += stats.running + Number(agent.status === "running");
    totals.waiting += stats.waiting + Number(agent.status === "waiting");
    const cost = (agent.cost ?? 0) + stats.cost;
    totals.cost += cost;
    return { agent, stats, cost };
  });
  return { totals, branches };
}

function fleetProgress(stats: FleetSummary, labels: AgentFleetLabels): string {
  if (stats.waiting) return labels.progressWaiting(stats.waiting);
  if (stats.failed) return labels.progressFailed(stats.failed);
  if (stats.done === stats.count) return labels.progressDone(stats.count);
  if (stats.running) return labels.progressRunning(stats.running, stats.count);
  if (stats.queued) return labels.progressQueued(stats.queued);
  return labels.progressStopped(stats.stopped);
}
type FleetOverview = ReturnType<typeof fleetOverview>;

function FleetHeader({
  titleId,
  title,
  count,
  totals,
  formatValue,
  labels,
  showSummary,
}: {
  titleId: string;
  title: ReactNode;
  count: number;
  totals: FleetOverview["totals"];
  formatValue: (amount: number) => string;
  labels: AgentFleetLabels;
  showSummary: boolean;
}) {
  return (
    <div
      data-slot="agent-fleet-header"
      className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
    >
      <span
        id={titleId}
        className="inline-flex items-center gap-2 text-[13px] leading-5 font-medium"
      >
        <Sparkles aria-hidden size={14} className="text-(--fleet-blue)" />
        {title}
      </span>
      {showSummary && (
        <output
          data-slot="agent-fleet-summary"
          aria-live="polite"
          aria-atomic="true"
          className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-1 tabular-nums text-muted-foreground"
        >
          <span>{labels.summaryCounts(count, totals.count)}</span>
          <span>{labels.summaryRunning(totals.running)}</span>
          {totals.waiting > 0 && <span>{labels.summaryWaiting(totals.waiting)}</span>}
          <span className="ml-1 font-medium text-foreground">{formatValue(totals.cost)}</span>
        </output>
      )}
    </div>
  );
}

function useFleetLayout(count: number, depth: number) {
  const list = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = list.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    setWidth(element.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const fullWidth = 584 + (depth - 1) * 32;
  const wide = width >= fullWidth;
  const indent = wide ? 32 : Math.min(32, Math.max(0, (width - 165) / depth));
  const mainHeight = Math.max(0, count * 104 - 8);
  return { wide, indent, mainHeight, list };
}

function navigateFleet(event: KeyboardEvent<HTMLButtonElement>, index: number, count: number) {
  const map: Record<string, number> = {
    Home: 0,
    End: count - 1,
    ArrowUp: (index + count - 1) % count,
    ArrowDown: (index + 1) % count,
  };
  const next = map[event.key];
  if (next === undefined) return;
  event.preventDefault();
  const leads =
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("[data-fleet-main]");
  leads?.[next]?.focus();
}

function FleetLeads({
  branches,
  view,
  active,
  wide,
  treeId,
  toggle,
}: {
  branches: FleetOverview["branches"];
  view: FleetView;
  active: number;
  wide: boolean;
  treeId: string;
  toggle: (id: string) => void;
}) {
  const [focused, setFocused] = useState<string | null>(null);
  const tabStop =
    branches.find(({ agent }) => agent.id === focused)?.agent.id ??
    branches[active]?.agent.id ??
    branches[0]?.agent.id;
  return branches.map(({ agent, stats, cost }, index) => {
    const expanded = index === active;
    return (
      <button
        key={agent.id}
        data-slot="agent-fleet-lead"
        data-fleet-main=""
        type="button"
        aria-expanded={expanded}
        aria-controls={expanded && stats.count ? treeId : undefined}
        tabIndex={agent.id === tabStop ? 0 : -1}
        onFocus={() => setFocused(agent.id)}
        onKeyDown={(event) => navigateFleet(event, index, branches.length)}
        onClick={() => toggle(agent.id)}
        style={{ order: index * 2, width: wide ? 288 : undefined }}
        className={cn(
          fleetCard,
          "transition-[box-shadow,color,background-color] duration-(--ui-duration-slow)",
          active !== -1 &&
            !expanded &&
            "bg-card/50 text-muted-foreground shadow-none ring-transparent hover:bg-card hover:text-card-foreground focus-visible:bg-card focus-visible:text-card-foreground",
        )}
      >
        <FleetContent agent={agent} stats={stats} cost={cost} view={view} />
      </button>
    );
  });
}

function FleetBody({
  branches,
  totals,
  selected,
  toggle,
  view,
}: FleetOverview & { selected: string | null; toggle: (id: string) => void; view: FleetView }) {
  const treeId = useId();
  const reduced = useReducedMotion() === true;
  const { wide, indent, mainHeight, list } = useFleetLayout(branches.length, totals.depth);
  const active = branches.findIndex(({ agent }) => agent.id === selected);
  const branch = branches[active];
  const minHeight = wide ? Math.max(mainHeight, (branch?.stats.count ?? 0) * 106 - 10) : undefined;
  return (
    <div
      ref={list}
      data-slot="agent-fleet-body"
      className="relative flex flex-col gap-2"
      style={{ minHeight }}
    >
      <FleetLeads
        branches={branches}
        active={active}
        toggle={toggle}
        wide={wide}
        treeId={treeId}
        view={view}
      />
      <AnimatePresence initial={false} mode="wait">
        {branch && branch.stats.count > 0 && (
          <FleetTree
            key={branch.agent.id}
            id={treeId}
            agent={branch.agent}
            index={active}
            wide={wide}
            indent={indent}
            mainHeight={mainHeight}
            view={view}
            reduced={reduced}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
function FleetSteps({ steps, labels }: { steps: readonly FleetStep[]; labels: AgentFleetLabels }) {
  const doneCount = steps.filter((step) => step.status === "done").length;
  return (
    <div data-slot="agent-fleet-steps" className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1 font-medium">
        {labels.stepsHeading}
        <span className="text-[11px] font-normal text-muted-foreground">
          {labels.stepsCompleted(doneCount, steps.length)}
        </span>
      </div>
      <div className="rounded-lg bg-muted/60 p-1">
        {steps.map((step, index) => {
          const statusLabel = step.status ? fleetStateLabel(step.status, labels) : undefined;
          const muted =
            step.status === "done" || step.status === "stopped" || step.status === "queued";
          return (
            <div
              key={index}
              className={cn(
                "flex items-center gap-2 px-1 py-1.5",
                muted ? "text-muted-foreground" : "font-medium",
              )}
            >
              {step.tool && (
                <span aria-hidden className={cn(fleetTile, "size-4 rounded-sm [&_svg]:size-3")}>
                  {step.tool}
                </span>
              )}
              <span className="min-w-0 flex-1 wrap-anywhere">{step.title}</span>
              {step.took !== undefined ? (
                <span className="text-[11px] tabular-nums">
                  <span className="sr-only">{statusLabel}</span>
                  {typeof step.took === "number" ? fleetDuration(step.took) : step.took}
                </span>
              ) : (
                <span className="text-[11px]">{statusLabel}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface FleetTasksProps extends Pick<AgentFleetBaseProps, "onResolve" | "onSelect"> {
  agent: FleetAgent;
  labels: AgentFleetLabels;
  children: ReactNode;
}

function FleetPrompt({
  agent,
  labels,
  onResolve,
  primary,
  close,
}: Pick<FleetTasksProps, "agent" | "labels" | "onResolve"> & {
  primary: Ref<HTMLButtonElement>;
  close: () => void;
}) {
  const waiting = agent.status === "waiting";
  return (
    <div data-slot="agent-fleet-prompt" className="flex flex-col gap-1 px-1 pt-1">
      <span className="font-medium">{waiting ? labels.promptWaiting : labels.promptFailed}</span>
      <span className="wrap-anywhere text-muted-foreground">
        {(waiting ? agent.ask : agent.error) ?? agent.task}
      </span>
      {onResolve && (
        <div className="mt-1 flex flex-row-reverse gap-1.5">
          <button
            type="button"
            ref={primary}
            className={cn(fleetAction, "bg-foreground text-background hover:bg-foreground/90")}
            onClick={() => {
              close();
              onResolve(agent, waiting ? "approve" : "retry");
            }}
          >
            {waiting ? labels.approve : labels.retryAction}
          </button>
          <button
            type="button"
            className={cn(fleetAction, fleetQuiet)}
            onClick={() => {
              close();
              onResolve(agent, waiting ? "reject" : "dismiss");
            }}
          >
            {waiting ? labels.reject : labels.dismiss}
          </button>
        </div>
      )}
    </div>
  );
}

function FleetTasks({ agent, labels, onResolve, onSelect, children }: FleetTasksProps) {
  const [open, setOpen] = useState(false);
  const primary = useRef<HTMLButtonElement>(null);
  const waiting = agent.status === "waiting";
  const prompt = waiting || agent.status === "failed";
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        type="button"
        data-slot="agent-fleet-node"
        className={fleetCard}
        onClick={() => onSelect?.(agent)}
      >
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          align="start"
          sideOffset={6}
          className="z-(--ui-z-popover) outline-none"
        >
          <Popover.Popup
            data-slot="agent-fleet-dialog"
            aria-label={labels.tasksDialogLabel(agent.name)}
            initialFocus={prompt && onResolve ? primary : true}
            className="box-border flex max-h-[min(80vh,var(--available-height))] w-[312px] max-w-[calc(100vw-24px)] flex-col gap-5 overflow-y-auto rounded-xl bg-popover p-2 font-sans text-xs leading-4 text-popover-foreground shadow-lg ring-1 ring-border/70 outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            {prompt && (
              <FleetPrompt
                agent={agent}
                labels={labels}
                primary={primary}
                close={() => setOpen(false)}
                onResolve={onResolve}
              />
            )}
            {!!agent.steps?.length && <FleetSteps steps={agent.steps} labels={labels} />}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
const rowHeight = 106;

interface FleetRow {
  agent: FleetAgent;
  level: number;
  parent: number;
}

function flattenFleet(nodes: readonly FleetAgent[]) {
  const rows: FleetRow[] = [];
  function append(children: readonly FleetAgent[], level: number, parent: number) {
    for (const agent of children) {
      const index = rows.push({ agent, level, parent }) - 1;
      if (agent.children?.length) append(agent.children, level + 1, index);
    }
  }
  append(nodes, 1, -1);
  return rows;
}

function fleetPath(fromY: number, toY: number, side: boolean, indent: number) {
  const sign = Math.sign(toY - fromY);
  const radius = Math.min(7, Math.abs(toY - fromY) / 2, side ? 7 : indent / 3);
  if (!sign) return `M0 ${fromY} H56`;
  const x = side ? 28 : indent * 0.65;
  const start = side
    ? ["M0", fromY, "H", x - radius, "Q", x, fromY, x, fromY + sign * radius]
    : ["M", x, fromY];
  return [
    ...start,
    "V",
    toY - sign * radius,
    "Q",
    x,
    toY,
    x + radius,
    toY,
    "H",
    side ? 56 : indent,
  ].join(" ");
}

interface FleetTreeProps {
  agent: FleetAgent;
  index: number;
  mainHeight: number;
  wide: boolean;
  indent: number;
  id: string;
  view: FleetView;
  reduced: boolean;
}

interface FleetNodeProps {
  item: FleetRow;
  row: number;
  wide: boolean;
  indent: number;
  origin: number;
  height: number;
  duration: number;
  view: FleetView;
}

function fleetParentY(parent: number, wide: boolean, origin: number) {
  if (parent < 0) return wide ? origin : -8;
  return parent * rowHeight + 96;
}

function FleetLink(props: Omit<FleetNodeProps, "view"> & { left: number; delay: number }) {
  const { item, row, indent, wide, origin, height, duration, left, delay } = props;
  const present = useIsPresent();
  const { agent: child, parent } = item;
  const side = wide && parent === -1;
  const from = fleetParentY(parent, wide, origin);
  const to = row * rowHeight + 21;
  const muted = child.status === "queued" || child.status === "stopped";
  return (
    <motion.svg
      aria-hidden
      width={side ? 56 : indent}
      height={height}
      style={{ left: side ? 0 : left - indent }}
      className={cn(
        "pointer-events-none absolute top-0 overflow-visible",
        muted ? "text-muted-foreground/40" : "text-(--fleet-blue)",
      )}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration }}
    >
      <motion.path
        d={fleetPath(from, to, side, indent)}
        stroke="currentColor"
        strokeOpacity={0.5}
        strokeWidth={1.5}
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        exit={{ pathLength: 0 }}
        transition={{ duration, delay: present ? delay : 0 }}
      />
      {(row === 0 || parent === row - 1) && (
        <circle
          cx={side ? 0 : indent * 0.65}
          cy={from}
          r={3}
          className="fill-card"
          stroke="currentColor"
          strokeOpacity={0.65}
          strokeWidth={1.5}
        />
      )}
    </motion.svg>
  );
}

function FleetNode(props: FleetNodeProps) {
  const { item, row, wide, indent, duration, view } = props;
  const { agent: child, level } = item;
  const left = (wide ? 56 : indent) + (level - 1) * indent;
  const delay = !duration ? 0 : Math.min(row * 0.04, 0.16);
  return (
    <>
      <FleetLink {...props} left={left} delay={delay} />
      <motion.div
        role="treeitem"
        tabIndex={-1}
        aria-level={level}
        className="absolute rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        style={{
          top: row * rowHeight,
          left,
          width: wide ? 240 : undefined,
          right: wide ? undefined : 0,
          transformOrigin: "left center",
        }}
        initial={{ x: -8, scale: 0.97, opacity: 0 }}
        animate={{ x: 0, scale: 1, opacity: 1 }}
        exit={{ x: -8, scale: 0.97, opacity: 0, transition: { duration } }}
        transition={{ duration, delay, ease: "easeOut" }}
      >
        <FleetChild agent={child} view={view} />
      </motion.div>
    </>
  );
}

function FleetTree(props: FleetTreeProps) {
  const { agent, index, mainHeight, wide, indent, id, view, reduced } = props;
  const present = useIsPresent();
  const rows = flattenFleet(agent.children ?? []);
  const height = rows.length * rowHeight - 10;
  const origin = index * 104 + 48;
  const top = wide ? Math.max(0, Math.min(mainHeight - height, origin - height / 2)) : 0;
  const duration = reduced ? 0 : 0.22;
  return (
    <motion.div
      inert={!present}
      aria-hidden={!present}
      style={
        wide
          ? { position: "absolute", left: 288, top, width: "calc(100% - 288px)" }
          : { order: index * 2 + 1 }
      }
      initial={{ height: wide ? height : 0 }}
      animate={{ height }}
      exit={{ height: wide ? height : 0 }}
      transition={{ duration: wide ? 0 : duration, ease: "easeInOut" }}
    >
      <div
        id={id}
        data-slot="agent-fleet-tree"
        role="tree"
        aria-label={view.labels.subagentsLabel(agent.name)}
        tabIndex={-1}
        className="relative outline-none"
        style={{ height }}
      >
        {rows.map((item, row) => (
          <FleetNode
            key={item.agent.id}
            item={item}
            row={row}
            wide={wide}
            indent={indent}
            origin={origin - top}
            height={height}
            duration={duration}
            view={view}
          />
        ))}
      </div>
    </motion.div>
  );
}
const EMPTY_AGENTS: readonly FleetAgent[] = [];

function nativeArticleProps<TSource>(props: AgentFleetProps<TSource>) {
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
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    onResolve: _onResolve,
    onSelect: _onSelect,
    now: _now,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useFleetClock(now: number | undefined, ticking: boolean) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (now !== undefined || !ticking) return;
    const update = () => setTime(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [now, ticking]);
  return now ?? time;
}

function useFleetOpen(
  agents: readonly FleetAgent[],
  open: string | null | undefined,
  defaultOpen: string | null | undefined,
  onOpenChange: ((id: string | null) => void) | undefined,
) {
  const [innerOpen, setInnerOpen] = useState<string | null | undefined>(defaultOpen);
  const selected =
    open !== undefined ? open : innerOpen === undefined ? (agents[0]?.id ?? null) : innerOpen;
  function toggle(id: string) {
    const next = selected === id ? null : id;
    if (open === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  }
  return { selected, toggle };
}

function useFleetState<TSource>(props: AgentFleetProps<TSource>) {
  const adapted = useAdaptedData(props);
  const agents = adapted ?? EMPTY_AGENTS;
  const status: DataStatus = resolveDataStatus(
    props.status,
    adapted === undefined || adapted.length === 0,
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_FLEET_LABELS, ...props.labels }),
    [props.labels],
  );
  const { branches, totals } = useMemo(() => fleetOverview(agents), [agents]);
  const { selected, toggle } = useFleetOpen(
    agents,
    props.open,
    props.defaultOpen,
    props.onOpenChange,
  );
  const clock = useFleetClock(
    props.now,
    status === "success" && totals.running + totals.waiting > 0,
  );
  const formatValue = props.formatValue ?? formatFleetValue;
  const view: FleetView = {
    clock,
    formatValue,
    labels,
    onResolve: props.onResolve,
    onSelect: props.onSelect,
  };
  return { status, labels, branches, totals, selected, toggle, view };
}

export function AgentFleet<TSource = AgentFleetData>(props: AgentFleetProps<TSource>) {
  const { status, labels, branches, totals, selected, toggle, view } = useFleetState(props);
  const titleId = useId();
  const fullWidth = 584 + (totals.depth - 1) * 32;

  return (
    <article
      {...nativeArticleProps(props)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-fleet"
      data-status={status}
      className={cn(
        "[--fleet-blue:var(--ui-info)] mx-auto box-border w-full min-w-0 font-sans text-xs leading-4 text-foreground [&_*]:box-border",
        props.className,
      )}
    >
      <div className="mx-auto" style={{ maxWidth: fullWidth }}>
        <FleetHeader
          titleId={titleId}
          count={branches.length}
          totals={totals}
          formatValue={view.formatValue}
          labels={labels}
          title={props.title ?? labels.title}
          showSummary={status === "success"}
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
        >
          <FleetBody
            branches={branches}
            totals={totals}
            selected={selected}
            toggle={toggle}
            view={view}
          />
        </DataState>
      </div>
    </article>
  );
}
