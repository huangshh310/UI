// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { AgentLanes, type LaneAgent, type LaneTask } from "@/components/ui/agent-lanes";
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
import { Activity, CheckCircle2, ChevronDown, Clock, Inbox, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const mtRootClass = (className?: string): string =>
  cn(
    "@container/mtc box-border flex w-full min-w-0 flex-col gap-4 font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const mtCardClass = (surface: MissionTimelineSurface, className?: string): string =>
  cn(
    "min-w-0 bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-2xl border border-border shadow-xs"
      : "rounded-xl shadow-2xs ring-1 ring-border",
    className,
  );

export const mtFilterGroupClass = (surface: MissionTimelineSurface): string =>
  cn(
    "inline-flex flex-wrap items-center gap-0.5 p-0.5 ring-1 ring-border/75",
    surface === "classic" ? "rounded-xl bg-muted" : "rounded-lg bg-muted/75",
  );

export const mtFilterPillClass = (active: boolean): string =>
  cn(
    "relative m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-2.5 text-xs leading-4 font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
  );

export const mtFilterThumbClass = (surface: MissionTimelineSurface): string =>
  cn(
    "pointer-events-none absolute inset-0 bg-card shadow-xs ring-1 ring-border/70",
    surface === "classic" ? "rounded-[10px]" : "rounded-md",
  );

export const mtMainGridClass =
  "grid w-full min-w-0 grid-cols-1 @[820px]/mtc:grid-cols-[minmax(0,1fr)_304px] gap-4 items-stretch";

export const mtLanesClass = (surface: MissionTimelineSurface): string =>
  cn(
    "mx-0 h-full max-w-none",
    surface === "classic"
      ? "rounded-2xl border border-border shadow-xs ring-0"
      : "rounded-xl shadow-2xs",
  );

export const mtRecapDotClass = (
  kind: MissionTimelineEvent["kind"],
  active: boolean,
  dimmed: boolean,
): string => {
  const tone =
    kind === "failed" ? "bg-destructive" : kind === "needs" ? "bg-warning" : "bg-success";
  return cn(
    "block size-2.5 rounded-full ring-2 ring-card transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
    tone,
    active && "scale-125",
    dimmed && "opacity-40",
  );
};

export const mtInboxCardClass = (
  kind: "waiting" | "failed",
  expanded: boolean,
  highlighted: boolean,
  dimmed: boolean,
): string =>
  cn(
    "rounded-lg border border-solid transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
    expanded ? "bg-muted/40" : "bg-card hover:bg-muted/25",
    highlighted
      ? kind === "failed"
        ? "border-destructive ring-1 ring-destructive/40"
        : "border-warning ring-1 ring-warning/40"
      : "border-border/80",
    dimmed && "opacity-40",
  );

export const mtActionBtnClass = (variant: "primary" | "secondary" | "danger"): string => {
  const base =
    "m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-2.5 text-xs font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  if (variant === "primary") return `${base} bg-foreground text-background hover:bg-foreground/90`;
  if (variant === "danger") {
    return `${base} bg-destructive-soft text-destructive hover:bg-destructive/15`;
  }
  return `${base} bg-card text-card-foreground shadow-2xs ring-1 ring-border hover:bg-muted`;
};
export type MissionTimelineSurface = "clean" | "classic";

export type MissionTimelineFilter = "all" | "running" | "waiting" | "failed";

export interface MissionTimelineAgent extends LaneAgent {
  role?: string;
  status?: "running" | "waiting" | "failed" | "done";
  ask?: string;
  detail?: string;
  waitingSince?: number;
}

export interface MissionTimelineEvent {
  id: string;
  at: number;
  kind: "done" | "needs" | "failed";
  title: string;
  agent?: string;
  taskId?: string;
  weight?: number;
}

export interface MissionTimelineData {
  title?: string;
  since: number;
  now?: number;
  span?: number;
  agents: readonly MissionTimelineAgent[];
  tasks: readonly LaneTask[];
  events: readonly MissionTimelineEvent[];
}

export interface MissionTimelineLabels extends DataStateLabels {
  regionLabel: string;
  title: string;
  filterGroupLabel: string;
  filterAll: string;
  filterRunning: string;
  filterWaiting: string;
  filterFailed: string;
  recapTitle: string;
  recapSince: (time: string) => string;
  recapDone: string;
  recapNeeds: string;
  recapFailed: string;
  lanesTitle: string;
  lanesEmpty: string;
  inboxTitle: string;
  inboxEmpty: string;
  waitingFor: (duration: string) => string;
  waitingTag: string;
  failedTag: string;
  approve: string;
  reject: string;
  retryTask: string;
}

export interface MissionTimelineBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  surface?: MissionTimelineSurface;
  title?: ReactNode;
  label?: string;
  span?: number;
  now?: number;
  live?: boolean;
  filter?: MissionTimelineFilter;
  defaultFilter?: MissionTimelineFilter;
  onFilterChange?: (filter: MissionTimelineFilter) => void;
  onApprove?: (task: LaneTask) => void;
  onReject?: (task: LaneTask) => void;
  onRetryTask?: (task: LaneTask) => void;
  onOpenTask?: (task: LaneTask) => void;
  labels?: Partial<MissionTimelineLabels>;
}

export type MissionTimelineProps<TSource = MissionTimelineData> = MissionTimelineBaseProps &
  DataSourceProps<MissionTimelineData, TSource>;
type MissionTimelineAction = "approve" | "reject" | "retry";

interface MissionTimelineCounts {
  all: number;
  running: number;
  waiting: number;
  failed: number;
}

interface RecapCounts {
  done: number;
  needs: number;
  failed: number;
}

interface TimelineInboxItem {
  id: string;
  task: LaneTask;
  agent: MissionTimelineAgent;
  kind: "waiting" | "failed";
  title: string;
  description: string;
  waitingSince: number;
}

interface FilteredTimelineView {
  agents: readonly MissionTimelineAgent[];
  tasks: readonly LaneTask[];
  events: readonly MissionTimelineEvent[];
}

const DEFAULT_MISSION_TIMELINE_LABELS: MissionTimelineLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无任务时间轴数据",
  regionLabel: "任务时间轴",
  title: "任务时间轴",
  filterGroupLabel: "任务状态筛选",
  filterAll: "全部",
  filterRunning: "运行中",
  filterWaiting: "需你处理",
  filterFailed: "失败",
  recapTitle: "离开期间动态",
  recapSince: (time) => `自 ${time} 起`,
  recapDone: "已完成",
  recapNeeds: "需你处理",
  recapFailed: "失败",
  lanesTitle: "智能体泳道",
  lanesEmpty: "当前筛选下暂无智能体泳道",
  inboxTitle: "需你处理",
  inboxEmpty: "暂无待处理项",
  waitingFor: (duration) => `已等待 ${duration}`,
  waitingTag: "等待确认",
  failedTag: "执行失败",
  approve: "批准",
  reject: "拒绝",
  retryTask: "重试",
};

const pad2 = (value: number): string => String(value).padStart(2, "0");

function formatClockHHMM(timestamp: number): string {
  const date = new Date(timestamp);
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function formatDurationBadge(ms: number): string {
  const safe = Math.max(0, ms);
  if (safe < 60_000) return `${Math.floor(safe / 1000)} 秒`;
  const totalMinutes = Math.floor(safe / 60_000);
  if (totalMinutes < 60) return `${totalMinutes} 分钟`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} 小时 ${mins} 分钟` : `${hours} 小时`;
}

function formatWaitClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) return `${hours}:${pad2(mins)}:${pad2(secs)}`;
  return `${pad2(mins)}:${pad2(secs)}`;
}

function resolveAgentStatus(
  agent: MissionTimelineAgent,
  tasks: readonly LaneTask[],
): "running" | "waiting" | "failed" | "done" {
  let hasFailed = false;
  let hasRunning = false;
  for (const task of tasks) {
    if (task.agentId !== agent.id) continue;
    if (task.status === "waiting") return "waiting";
    if (task.status === "failed") hasFailed = true;
    if (task.status === "running") hasRunning = true;
  }
  if (hasFailed) return "failed";
  if (hasRunning) return "running";
  return agent.status ?? "done";
}

function computeTimelineCounts(data: MissionTimelineData | undefined): MissionTimelineCounts {
  if (!data) return { all: 0, running: 0, waiting: 0, failed: 0 };
  let running = 0;
  let waiting = 0;
  let failed = 0;
  for (const agent of data.agents) {
    const status = resolveAgentStatus(agent, data.tasks);
    if (status === "running") running += 1;
    if (status === "waiting") waiting += 1;
    if (status === "failed") {
      waiting += 1;
      failed += 1;
    }
  }
  return { all: data.agents.length, running, waiting, failed };
}

function computeRecapCounts(events: readonly MissionTimelineEvent[]): RecapCounts {
  let done = 0;
  let needs = 0;
  let failed = 0;
  for (const event of events) {
    if (event.kind === "done") done += 1;
    else if (event.kind === "needs") needs += 1;
    else failed += 1;
  }
  return { done, needs, failed };
}

const matchesFilter = (
  status: "running" | "waiting" | "failed" | "done",
  filter: MissionTimelineFilter,
): boolean => {
  if (filter === "all") return true;
  if (filter === "running") return status === "running";
  if (filter === "failed") return status === "failed";
  return status === "waiting" || status === "failed";
};

function filterTimelineData(
  data: MissionTimelineData | undefined,
  filter: MissionTimelineFilter,
): FilteredTimelineView {
  if (!data) return { agents: [], tasks: [], events: [] };
  if (filter === "all") {
    return { agents: data.agents, tasks: data.tasks, events: data.events };
  }
  const agents = data.agents.filter((agent) =>
    matchesFilter(resolveAgentStatus(agent, data.tasks), filter),
  );
  const agentIds = new Set(agents.map((a) => a.id));
  const tasks = data.tasks.filter((task) => agentIds.has(task.agentId));
  const events = data.events.filter((event) => (event.agent ? agentIds.has(event.agent) : false));
  return { agents, tasks, events };
}

const resolveInboxDescription = (task: LaneTask, agent: MissionTimelineAgent): string => {
  if (task.ask) return task.ask;
  if (agent.ask) return agent.ask;
  if (agent.detail) return agent.detail;
  if (typeof task.summary === "string") return task.summary;
  if (Array.isArray(task.summary) && task.summary.length > 0) return task.summary.join(" · ");
  return task.title;
};

function buildInboxItems(
  agents: readonly MissionTimelineAgent[],
  tasks: readonly LaneTask[],
): TimelineInboxItem[] {
  const agentMap = new Map(agents.map((agent) => [agent.id, agent]));
  const items: TimelineInboxItem[] = [];
  for (const task of tasks) {
    if (task.status !== "waiting" && task.status !== "failed") continue;
    const agent = agentMap.get(task.agentId);
    if (!agent) continue;
    items.push({
      id: task.id,
      task,
      agent,
      kind: task.status,
      title: task.title,
      description: resolveInboxDescription(task, agent),
      waitingSince: agent.waitingSince ?? task.start,
    });
  }
  // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 目标环境，items 为本地新数组
  return items.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "waiting" ? -1 : 1;
    return a.waitingSince - b.waitingSince;
  });
}

const transitionTask = (task: LaneTask, action: MissionTimelineAction, now: number): LaneTask => {
  if (action === "reject") return { ...task, status: "failed", end: task.end ?? now };
  return { ...task, status: "running", end: undefined };
};

const transitionEvents = (
  events: readonly MissionTimelineEvent[],
  target: LaneTask,
  action: MissionTimelineAction,
): MissionTimelineEvent[] => {
  const nextKind: MissionTimelineEvent["kind"] = action === "reject" ? "failed" : "done";
  const byTaskIdx = events.findIndex((e) => e.taskId === target.id);
  let matchIdx = byTaskIdx;
  if (matchIdx === -1) {
    for (let i = events.length - 1; i >= 0; i -= 1) {
      const ev = events[i]!;
      if (ev.agent === target.agentId && (ev.kind === "needs" || ev.kind === "failed")) {
        matchIdx = i;
        break;
      }
    }
  }
  if (matchIdx === -1) return [...events];
  return events.map((ev, index) => (index === matchIdx ? { ...ev, kind: nextKind } : ev));
};

function applyTimelineAction(
  data: MissionTimelineData,
  taskId: string,
  action: MissionTimelineAction,
  now: number,
): MissionTimelineData {
  const target = data.tasks.find((task) => task.id === taskId);
  if (!target) return data;
  const tasks = data.tasks.map((task) =>
    task.id === taskId ? transitionTask(task, action, now) : task,
  );
  const events = transitionEvents(data.events, target, action);
  const agents = data.agents.map((agent) => {
    if (agent.id !== target.agentId || !agent.status) return agent;
    return { ...agent, status: action === "reject" ? ("failed" as const) : ("running" as const) };
  });
  return { ...data, agents, tasks, events };
}
const SAMPLES = 240;
const HEIGHT = 96;
const BASELINE = 88;
const GRID_Y = [20, 42, 64, 88] as const;

interface CurveDot {
  event: MissionTimelineEvent;
  leftPct: number;
  topPx: number;
}
interface CurveGeometry {
  linePath: string;
  areaPath: string;
  dots: CurveDot[];
}

function buildCurveGeometry(
  events: readonly MissionTimelineEvent[],
  since: number,
  now: number,
): CurveGeometry {
  const span = Math.max(1, now - since);
  const heights = new Float64Array(SAMPLES + 1);
  const clamped = events.map((event) => ({
    event,
    ratio: Math.min(1, Math.max(0, (event.at - since) / span)),
  }));
  for (const { event, ratio } of clamped) {
    const peak = Math.round(ratio * SAMPLES);
    const amp = 46 + Math.min(26, (event.weight ?? 1) * 14);
    for (let i = Math.max(0, peak - 24); i <= Math.min(SAMPLES, peak + 24); i += 1) {
      const d = (i - peak) / 7;
      heights[i] = heights[i]! + amp * Math.exp(-0.5 * d * d);
    }
  }
  const scale = 72 / Math.max(76, ...heights);
  let linePath = "";
  for (let i = 0; i <= SAMPLES; i += 1) {
    heights[i] = BASELINE - heights[i]! * scale;
    linePath += `${i === 0 ? "M" : "L"}${i} ${heights[i]!.toFixed(2)}`;
  }
  const dots = clamped.map(({ event, ratio }) => {
    const idx = Math.round(ratio * SAMPLES);
    return { event, leftPct: (idx / SAMPLES) * 100, topPx: heights[idx]! };
  });
  return { linePath, areaPath: `${linePath}L${SAMPLES} ${HEIGHT}L0 ${HEIGHT}Z`, dots };
}

interface RecapHeaderProps {
  since: number;
  now: number;
  counts: RecapCounts;
  labels: MissionTimelineLabels;
}

function RecapHeader({ since, now, counts, labels }: RecapHeaderProps) {
  const stats = [
    { key: "done", dot: "bg-success", label: labels.recapDone, value: counts.done },
    { key: "needs", dot: "bg-warning", label: labels.recapNeeds, value: counts.needs },
    { key: "failed", dot: "bg-destructive", label: labels.recapFailed, value: counts.failed },
  ];
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground">
          <Activity size={14} aria-hidden="true" className="text-info" />
          {labels.recapTitle}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {labels.recapSince(formatClockHHMM(since))}
        </span>
        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
          {formatDurationBadge(Math.max(0, now - since))}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
        {stats.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span aria-hidden="true" className={`size-1.5 rounded-full ${s.dot}`} />
            {s.label}
            <strong className="font-medium text-foreground">{s.value}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

interface RecapSvgProps {
  linePath: string;
  areaPath: string;
}

function RecapSvg({ linePath, areaPath }: RecapSvgProps) {
  const gradientId = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${SAMPLES} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="block size-full overflow-visible"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {GRID_Y.map((y) => (
        <line
          key={y}
          x1="0"
          x2={SAMPLES}
          y1={y}
          y2={y}
          className="stroke-border/80"
          strokeWidth="1"
          strokeDasharray="2 3"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <path d={areaPath} fill={`url(#${gradientId})`} className="text-info" />
      <path
        d={linePath}
        fill="none"
        className="stroke-info"
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

interface RecapTooltipProps {
  dot: CurveDot;
  agentName?: string;
}

function RecapTooltip({ dot, agentName }: RecapTooltipProps) {
  return (
    <span
      data-slot="mission-timeline-recap-tooltip"
      className="pointer-events-none absolute z-10 max-w-[min(92%,20rem)] -translate-x-1/2 -translate-y-full truncate rounded-md bg-foreground px-2.5 py-1 text-[11px] leading-4 text-background shadow-md"
      style={{
        left: `clamp(5.5rem, ${dot.leftPct.toFixed(2)}%, calc(100% - 5.5rem))`,
        top: Math.max(26, dot.topPx - 10),
      }}
    >
      {formatClockHHMM(dot.event.at)}
      {agentName ? ` · ${agentName}` : ""} · {dot.event.title}
    </span>
  );
}

interface RecapCanvasProps {
  geometry: CurveGeometry;
  activeId: string | null;
  hoveredAgentId: string | null;
  agentNames: ReadonlyMap<string, string>;
  onActivate: (event: MissionTimelineEvent) => void;
  onDeactivate: () => void;
}

function RecapCanvas(props: RecapCanvasProps) {
  const { geometry, activeId, hoveredAgentId, agentNames, onActivate, onDeactivate } = props;
  const activeDot = activeId ? geometry.dots.find((d) => d.event.id === activeId) : undefined;
  return (
    <div className="relative mt-3 h-24 w-full">
      <RecapSvg linePath={geometry.linePath} areaPath={geometry.areaPath} />
      {geometry.dots.map((dot) => {
        const isMatch = hoveredAgentId !== null && dot.event.agent === hoveredAgentId;
        const isDimmed = hoveredAgentId !== null && dot.event.agent !== hoveredAgentId;
        return (
          <button
            key={dot.event.id}
            type="button"
            data-slot="mission-timeline-recap-dot"
            data-event-kind={dot.event.kind}
            aria-label={`${formatClockHHMM(dot.event.at)} ${dot.event.title}`}
            className="absolute m-0 inline-flex size-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-ring"
            style={{ left: `${dot.leftPct.toFixed(2)}%`, top: dot.topPx }}
            onMouseEnter={() => onActivate(dot.event)}
            onMouseLeave={onDeactivate}
            onFocus={() => onActivate(dot.event)}
            onBlur={onDeactivate}
          >
            <span
              className={mtRecapDotClass(
                dot.event.kind,
                activeId === dot.event.id || isMatch,
                isDimmed,
              )}
            />
          </button>
        );
      })}
      {activeDot ? (
        <RecapTooltip
          dot={activeDot}
          agentName={activeDot.event.agent ? agentNames.get(activeDot.event.agent) : undefined}
        />
      ) : null}
    </div>
  );
}

interface TimelineRecapStripProps {
  surface: MissionTimelineSurface;
  since: number;
  now: number;
  events: readonly MissionTimelineEvent[];
  agents: readonly MissionTimelineAgent[];
  hoveredAgentId: string | null;
  onHoverAgent: (agentId: string | null) => void;
  labels: MissionTimelineLabels;
}

function TimelineRecapStrip(props: TimelineRecapStripProps) {
  const { surface, since, now, events, agents, hoveredAgentId, onHoverAgent, labels } = props;
  const [activeId, setActiveId] = useState<string | null>(null);
  const counts = useMemo(() => computeRecapCounts(events), [events]);
  const geometry = useMemo(() => buildCurveGeometry(events, since, now), [events, since, now]);
  const agentNames = useMemo(() => new Map(agents.map((a) => [a.id, a.name])), [agents]);
  const midTime = since + Math.round((now - since) / 2);

  return (
    <section
      aria-label={labels.recapTitle}
      data-slot="mission-timeline-recap"
      className={mtCardClass(surface, "px-4 py-3")}
    >
      <RecapHeader since={since} now={now} counts={counts} labels={labels} />
      <RecapCanvas
        geometry={geometry}
        activeId={activeId}
        hoveredAgentId={hoveredAgentId}
        agentNames={agentNames}
        onActivate={(event) => {
          setActiveId(event.id);
          onHoverAgent(event.agent ?? null);
        }}
        onDeactivate={() => {
          setActiveId(null);
          onHoverAgent(null);
        }}
      />
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
        <span>{formatClockHHMM(since)}</span>
        <span>{formatClockHHMM(midTime)}</span>
        <span>{formatClockHHMM(now)}</span>
      </div>
    </section>
  );
}
interface InboxHandlers {
  onHoverAgent: (agentId: string | null) => void;
  onApprove: (task: LaneTask) => void;
  onReject: (task: LaneTask) => void;
  onRetry: (task: LaneTask) => void;
}

interface InboxItemTriggerProps {
  item: TimelineInboxItem;
  expanded: boolean;
  panelId: string;
  waitText: string;
  onToggle: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

function InboxItemTrigger(p: InboxItemTriggerProps) {
  return (
    <button
      type="button"
      aria-expanded={p.expanded}
      aria-controls={p.panelId}
      onClick={p.onToggle}
      onKeyDown={p.onKeyDown}
      className="m-0 flex w-full cursor-pointer appearance-none items-start gap-2 rounded-lg border-0 bg-transparent px-3 py-2.5 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-1.5 size-2 shrink-0 rounded-full",
          p.item.kind === "failed" ? "bg-destructive" : "bg-warning",
        )}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-1.5">
          <span className="truncate text-xs font-medium text-foreground">{p.item.agent.name}</span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
            <Clock size={11} aria-hidden="true" />
            {p.waitText}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">{p.item.title}</span>
      </span>
      <ChevronDown
        size={14}
        aria-hidden="true"
        className={cn(
          "mt-0.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          p.expanded && "rotate-180",
        )}
      />
    </button>
  );
}

interface InboxActionsProps {
  item: TimelineInboxItem;
  inbox: TimelineNeedsInboxProps;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

function InboxItemActions({ item, inbox, onKeyDown }: InboxActionsProps) {
  return (
    <div className="mt-2.5 flex justify-end gap-2">
      {item.kind === "failed" ? (
        <button
          type="button"
          className={mtActionBtnClass("primary")}
          onClick={() => inbox.onRetry(item.task)}
          onKeyDown={onKeyDown}
        >
          <RotateCcw size={12} aria-hidden="true" />
          {inbox.labels.retryTask}
        </button>
      ) : (
        <>
          <button
            type="button"
            className={mtActionBtnClass("secondary")}
            onClick={() => inbox.onReject(item.task)}
            onKeyDown={onKeyDown}
          >
            {inbox.labels.reject}
          </button>
          <button
            type="button"
            className={mtActionBtnClass("primary")}
            onClick={() => inbox.onApprove(item.task)}
            onKeyDown={onKeyDown}
          >
            {inbox.labels.approve}
          </button>
        </>
      )}
    </div>
  );
}

interface InboxItemPanelProps extends InboxActionsProps {
  panelId: string;
  waitText: string;
}

function InboxItemPanel({ item, inbox, panelId, waitText, onKeyDown }: InboxItemPanelProps) {
  const isFailed = item.kind === "failed";
  return (
    <div
      id={panelId}
      data-slot="mission-timeline-inbox-panel"
      className="border-0 border-t border-solid border-border/70 px-3 pt-2 pb-3"
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
        <span
          className={cn(
            "rounded-sm px-1.5 py-0.5 font-medium",
            isFailed ? "bg-destructive-soft text-destructive" : "bg-warning-soft text-warning",
          )}
        >
          {isFailed ? inbox.labels.failedTag : inbox.labels.waitingTag}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {inbox.labels.waitingFor(waitText)}
        </span>
      </div>
      <p className="m-0 text-xs leading-5 text-muted-foreground">{item.description}</p>
      <InboxItemActions item={item} inbox={inbox} onKeyDown={onKeyDown} />
    </div>
  );
}

interface InboxItemCardProps {
  item: TimelineInboxItem;
  expanded: boolean;
  inbox: TimelineNeedsInboxProps;
  onToggle: () => void;
  onCollapse: () => void;
}

function InboxItemCard({ item, expanded, inbox, onToggle, onCollapse }: InboxItemCardProps) {
  const panelId = useId();
  const waitText = formatWaitClock(Math.max(0, inbox.clockNow - item.waitingSince));
  const highlighted = inbox.hoveredAgentId !== null && inbox.hoveredAgentId === item.agent.id;
  const dimmed = inbox.hoveredAgentId !== null && inbox.hoveredAgentId !== item.agent.id;
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "Escape" || !expanded) return;
    event.preventDefault();
    onCollapse();
  };

  return (
    <div
      data-slot="mission-timeline-inbox-item"
      data-agent-id={item.agent.id}
      data-kind={item.kind}
      data-expanded={expanded ? "true" : "false"}
      data-highlighted={highlighted ? "true" : undefined}
      data-dimmed={dimmed ? "true" : undefined}
      className={mtInboxCardClass(item.kind, expanded, highlighted, dimmed)}
      onMouseEnter={() => inbox.onHoverAgent(item.agent.id)}
      onMouseLeave={() => inbox.onHoverAgent(null)}
    >
      <InboxItemTrigger
        item={item}
        expanded={expanded}
        panelId={panelId}
        waitText={waitText}
        onToggle={onToggle}
        onKeyDown={onKeyDown}
      />
      {expanded ? (
        <InboxItemPanel
          item={item}
          inbox={inbox}
          panelId={panelId}
          waitText={waitText}
          onKeyDown={onKeyDown}
        />
      ) : null}
    </div>
  );
}

interface InboxListProps {
  expandedId: string | null;
  inbox: TimelineNeedsInboxProps;
  onSelect: (id: string | null) => void;
}

function InboxList({ expandedId, inbox, onSelect }: InboxListProps) {
  if (inbox.items.length === 0) {
    return (
      <div
        data-slot="mission-timeline-inbox-empty"
        className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center text-xs text-muted-foreground"
      >
        <CheckCircle2 size={18} aria-hidden="true" className="text-success" />
        <span>{inbox.labels.inboxEmpty}</span>
      </div>
    );
  }
  return (
    <>
      {inbox.items.map((item) => {
        const isExpanded = expandedId === item.id;
        return (
          <InboxItemCard
            key={item.id}
            item={item}
            expanded={isExpanded}
            inbox={inbox}
            onToggle={() => onSelect(isExpanded ? null : item.id)}
            onCollapse={() => onSelect(null)}
          />
        );
      })}
    </>
  );
}

interface TimelineNeedsInboxProps extends InboxHandlers {
  surface: MissionTimelineSurface;
  items: readonly TimelineInboxItem[];
  clockNow: number;
  hoveredAgentId: string | null;
  labels: MissionTimelineLabels;
}

function TimelineNeedsInbox(props: TimelineNeedsInboxProps) {
  const [selectedId, setSelectedId] = useState<string | null | undefined>(undefined);
  const expandedId =
    selectedId === null
      ? null
      : selectedId !== undefined && props.items.some((item) => item.id === selectedId)
        ? selectedId
        : (props.items[0]?.id ?? null);
  const count = props.items.length;

  return (
    <aside
      aria-label={props.labels.inboxTitle}
      data-slot="mission-timeline-inbox"
      className={mtCardClass(props.surface, "flex min-h-[324px] flex-col overflow-hidden")}
    >
      <div className="flex min-h-12 items-center justify-between gap-2 border-0 border-b border-solid border-border px-3.5 py-2">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground">
          <Inbox size={14} aria-hidden="true" className="text-warning" />
          {props.labels.inboxTitle}
        </span>
        <span
          data-slot="mission-timeline-inbox-count"
          className={cn(
            "inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1.5 text-[11px] font-medium tabular-nums",
            count > 0 ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground",
          )}
        >
          {count}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <InboxList expandedId={expandedId} inbox={props} onSelect={setSelectedId} />
      </div>
    </aside>
  );
}
const DEFAULT_SPAN_MS = 30 * 60_000;

function pickMissionSectionAttrs(
  props: MissionTimelineProps<unknown>,
): Omit<ComponentProps<"section">, "children" | "title"> {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _sf,
    title: _t,
    label: _lb,
    span: _sp,
    now: _nw,
    live: _lv,
    filter: _fl,
    defaultFilter: _df,
    onFilterChange: _ofc,
    onApprove: _oa,
    onReject: _or,
    onRetryTask: _ort,
    onOpenTask: _oot,
    labels: _lbs,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

interface MutationState {
  source: MissionTimelineData;
  data: MissionTimelineData;
}

interface MissionTimelineState {
  status: DataStatus;
  labels: MissionTimelineLabels;
  filter: MissionTimelineFilter;
  setFilter: (next: MissionTimelineFilter) => void;
  counts: MissionTimelineCounts;
  workingData: MissionTimelineData | undefined;
  filtered: FilteredTimelineView;
  inboxItems: TimelineInboxItem[];
  span: number;
  clockNow: number;
  hoveredAgentId: string | null;
  setHoveredAgentId: (agentId: string | null) => void;
  onApprove: (task: LaneTask) => void;
  onReject: (task: LaneTask) => void;
  onRetryTask: (task: LaneTask) => void;
}

function useLiveTimelineClock(
  pinnedNow: number | undefined,
  dataNow: number | undefined,
  live: boolean | undefined,
): number {
  const [mountNow] = useState(() => Date.now());
  const [tickSeconds, setTickSeconds] = useState(0);
  const shouldTick = live ?? pinnedNow === undefined;

  useEffect(() => {
    if (!shouldTick) return;
    const timer = window.setInterval(() => {
      setTickSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [shouldTick]);

  const baseNow = pinnedNow ?? dataNow ?? mountNow;
  return shouldTick ? baseNow + tickSeconds * 1000 : baseNow;
}

function useTimelineFilterControl(
  controlled: MissionTimelineFilter | undefined,
  defaultFilter: MissionTimelineFilter | undefined,
  onChange: ((next: MissionTimelineFilter) => void) | undefined,
) {
  const [innerFilter, setInnerFilter] = useState<MissionTimelineFilter>(defaultFilter ?? "all");
  const filter = controlled ?? innerFilter;
  const setFilter = (next: MissionTimelineFilter) => {
    if (controlled === undefined) setInnerFilter(next);
    onChange?.(next);
  };
  return { filter, setFilter };
}

function useTimelineWorkingData(adapted: MissionTimelineData | undefined) {
  const [mutation, setMutation] = useState<MutationState | null>(null);
  const workingData =
    adapted === undefined
      ? undefined
      : mutation && mutation.source === adapted
        ? mutation.data
        : adapted;
  const applyAction = (task: LaneTask, action: MissionTimelineAction, now: number) => {
    if (!adapted || !workingData) return;
    setMutation({ source: adapted, data: applyTimelineAction(workingData, task.id, action, now) });
  };
  return { workingData, applyAction };
}

function useTimelineDerived(
  workingData: MissionTimelineData | undefined,
  filter: MissionTimelineFilter,
  labelOverrides: Partial<MissionTimelineLabels> | undefined,
) {
  const labels = useMemo(
    () => ({ ...DEFAULT_MISSION_TIMELINE_LABELS, ...labelOverrides }),
    [labelOverrides],
  );
  const counts = useMemo(() => computeTimelineCounts(workingData), [workingData]);
  const filtered = useMemo(() => filterTimelineData(workingData, filter), [workingData, filter]);
  const inboxItems = useMemo(
    () => buildInboxItems(filtered.agents, filtered.tasks),
    [filtered.agents, filtered.tasks],
  );
  return { labels, counts, filtered, inboxItems };
}

function useMissionTimelineState<TSource>(
  props: MissionTimelineProps<TSource>,
): MissionTimelineState {
  const adapted = useAdaptedData<MissionTimelineData, TSource>(props);
  const { workingData, applyAction } = useTimelineWorkingData(adapted);
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null);
  const { filter, setFilter } = useTimelineFilterControl(
    props.filter,
    props.defaultFilter,
    props.onFilterChange,
  );
  const clockNow = useLiveTimelineClock(props.now, workingData?.now, props.live);
  const derived = useTimelineDerived(workingData, filter, props.labels);
  const status = resolveDataStatus(props.status, !workingData || workingData.agents.length === 0);
  const span = Math.max(1, props.span ?? workingData?.span ?? DEFAULT_SPAN_MS);

  return {
    status,
    ...derived,
    filter,
    setFilter,
    workingData,
    span,
    clockNow,
    hoveredAgentId,
    setHoveredAgentId,
    onApprove: (task) => {
      applyAction(task, "approve", clockNow);
      props.onApprove?.(task);
    },
    onReject: (task) => {
      applyAction(task, "reject", clockNow);
      props.onReject?.(task);
    },
    onRetryTask: (task) => {
      applyAction(task, "retry", clockNow);
      props.onRetryTask?.(task);
    },
  };
}
const FILTER_ORDER: readonly MissionTimelineFilter[] = ["all", "running", "waiting", "failed"];
const FILTER_SPRING = { type: "spring", stiffness: 460, damping: 34, mass: 0.65 } as const;

const resolveNextFilterIndex = (key: string, currentIndex: number): number | null => {
  const total = FILTER_ORDER.length;
  if (key === "ArrowRight") return (currentIndex + 1) % total;
  if (key === "ArrowLeft") return (currentIndex - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
};

interface FilterPillButtonProps {
  filterKey: MissionTimelineFilter;
  label: string;
  count: number;
  active: boolean;
  surface: MissionTimelineSurface;
  groupId: string;
  reduced: boolean | null;
  registerRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

function FilterPillButton({
  filterKey,
  label,
  count,
  active,
  surface,
  groupId,
  reduced,
  registerRef,
  onSelect,
  onKeyDown,
}: FilterPillButtonProps) {
  return (
    <button
      ref={registerRef}
      type="button"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="radio"
      aria-checked={active}
      tabIndex={active ? 0 : -1}
      data-slot="mission-timeline-filter"
      data-filter={filterKey}
      data-state={active ? "active" : "inactive"}
      className={mtFilterPillClass(active)}
      onClick={onSelect}
      onKeyDown={onKeyDown}
    >
      {active ? (
        <motion.span
          layoutId={`mt-filter-thumb-${groupId}`}
          transition={reduced ? { duration: 0 } : FILTER_SPRING}
          className={mtFilterThumbClass(surface)}
        />
      ) : null}
      <span className="relative z-10">{label}</span>
      <span className="relative z-10 text-[11px] tabular-nums opacity-75">{count}</span>
    </button>
  );
}

interface FilterBarProps {
  surface: MissionTimelineSurface;
  filter: MissionTimelineFilter;
  counts: MissionTimelineCounts;
  labels: MissionTimelineLabels;
  onSelect: (next: MissionTimelineFilter) => void;
}

function TimelineFilterBar({ surface, filter, counts, labels, onSelect }: FilterBarProps) {
  const groupId = useId();
  const reduced = useReducedMotion();
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pillMeta: Record<MissionTimelineFilter, { label: string; count: number }> = {
    all: { label: labels.filterAll, count: counts.all },
    running: { label: labels.filterRunning, count: counts.running },
    waiting: { label: labels.filterWaiting, count: counts.waiting },
    failed: { label: labels.filterFailed, count: counts.failed },
  };

  const handleKeyDown = (index: number) => (event: KeyboardEvent<HTMLButtonElement>) => {
    const nextIdx = resolveNextFilterIndex(event.key, index);
    if (nextIdx === null) return;
    event.preventDefault();
    onSelect(FILTER_ORDER[nextIdx]!);
    buttonRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={labels.filterGroupLabel}
      data-slot="mission-timeline-filters"
      className={mtFilterGroupClass(surface)}
    >
      {FILTER_ORDER.map((key, index) => (
        <FilterPillButton
          key={key}
          filterKey={key}
          label={pillMeta[key].label}
          count={pillMeta[key].count}
          active={filter === key}
          surface={surface}
          groupId={groupId}
          reduced={reduced}
          registerRef={(el) => {
            buttonRefs.current[index] = el;
          }}
          onSelect={() => onSelect(key)}
          onKeyDown={handleKeyDown(index)}
        />
      ))}
    </div>
  );
}

interface MissionTimelineBodyProps {
  surface: MissionTimelineSurface;
  state: MissionTimelineState;
  onOpenTask?: (task: LaneTask) => void;
}

function MissionTimelineBody({ surface, state, onOpenTask }: MissionTimelineBodyProps) {
  const lanesData = useMemo(
    () => ({ agents: state.filtered.agents, tasks: state.filtered.tasks }),
    [state.filtered.agents, state.filtered.tasks],
  );
  if (!state.workingData) return null;
  const recapSince = state.workingData.since ?? state.clockNow - 45 * 60_000;

  return (
    <>
      <TimelineRecapStrip
        surface={surface}
        since={recapSince}
        now={state.clockNow}
        events={state.filtered.events}
        agents={state.workingData.agents}
        hoveredAgentId={state.hoveredAgentId}
        onHoverAgent={state.setHoveredAgentId}
        labels={state.labels}
      />
      <div data-slot="mission-timeline-grid" className={mtMainGridClass}>
        <AgentLanes
          data={lanesData}
          title={state.labels.lanesTitle}
          span={state.span}
          now={state.clockNow}
          onApprove={state.onApprove}
          onReject={state.onReject}
          onOpen={onOpenTask}
          labels={{ empty: state.labels.lanesEmpty }}
          className={mtLanesClass(surface)}
        />
        <TimelineNeedsInbox
          surface={surface}
          items={state.inboxItems}
          clockNow={state.clockNow}
          hoveredAgentId={state.hoveredAgentId}
          onHoverAgent={state.setHoveredAgentId}
          onApprove={state.onApprove}
          onReject={state.onReject}
          onRetry={state.onRetryTask}
          labels={state.labels}
        />
      </div>
    </>
  );
}

interface MissionTimelineHeaderProps {
  titleId: string;
  heading: MissionTimelineProps["title"];
  surface: MissionTimelineSurface;
  state: MissionTimelineState;
}

function MissionTimelineHeader({ titleId, heading, surface, state }: MissionTimelineHeaderProps) {
  return (
    <header
      data-slot="mission-timeline-header"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <h2
        id={titleId}
        className="m-0 text-base leading-6 font-semibold tracking-tight text-foreground"
      >
        {heading}
      </h2>
      {state.status === "success" ? (
        <TimelineFilterBar
          surface={surface}
          filter={state.filter}
          counts={state.counts}
          labels={state.labels}
          onSelect={state.setFilter}
        />
      ) : null}
    </header>
  );
}

export function MissionTimeline<TSource = MissionTimelineData>(
  props: MissionTimelineProps<TSource>,
) {
  const titleId = useId();
  const surface = props.surface ?? "clean";
  const state = useMissionTimelineState(props);
  const heading = props.title ?? state.workingData?.title ?? state.labels.title;

  return (
    <section
      aria-label={props.label}
      aria-labelledby={props.label ? undefined : titleId}
      aria-busy={state.status === "loading" || undefined}
      data-slot="mission-timeline"
      data-surface={surface}
      data-status={state.status}
      className={mtRootClass(props.className)}
      {...pickMissionSectionAttrs(props as MissionTimelineProps<unknown>)}
    >
      <MissionTimelineHeader titleId={titleId} heading={heading} surface={surface} state={state} />
      <DataState
        status={state.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        skeletonRows={5}
      >
        <MissionTimelineBody surface={surface} state={state} onOpenTask={props.onOpenTask} />
      </DataState>
    </section>
  );
}
