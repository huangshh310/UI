// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AgentFleet,
  type FleetAction,
  type FleetAgent,
  type FleetStatus,
} from "@/components/ui/agent-fleet";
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
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  RotateCw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

export const missionRootClass = (className?: string): string =>
  cn(
    "flex w-full min-w-0 flex-col gap-4 font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const missionTrayClass = (surface: MissionControlSurface, className?: string): string =>
  cn(
    "flex min-w-0 flex-col",
    surface === "classic"
      ? "rounded-2xl bg-muted p-1 shadow-xs ring-1 ring-border/70"
      : "rounded-xl bg-foreground/[0.02] p-0.5 ring-1 ring-inset ring-border/75 dark:bg-foreground/[0.03]",
    className,
  );

export const missionPanelClass = (surface: MissionControlSurface, className?: string): string =>
  cn(
    "flex min-w-0 flex-1 flex-col bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-xl shadow-2xs ring-1 ring-border/50"
      : "rounded-[10px] ring-1 ring-border/40",
    className,
  );

export const missionFilterTrackClass = (surface: MissionControlSurface): string =>
  cn(
    "inline-flex flex-wrap items-center gap-0.5 rounded-full p-0.5 ring-1 ring-border/60",
    surface === "classic" ? "bg-muted shadow-2xs" : "bg-muted/70",
  );

export const missionFilterPillClass = (active: boolean): string =>
  cn(
    "relative inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-transparent px-2.5 text-xs font-medium outline-none transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
  );

export const MISSION_FILTER_THUMB_CLASS =
  "pointer-events-none absolute inset-0 rounded-full bg-card shadow-xs ring-1 ring-border/50";

export const MISSION_RECAP_DOT_TONE: Record<MissionControlEventKind, string> = {
  done: "bg-success",
  needs: "bg-warning",
  failed: "bg-destructive",
};

export const MISSION_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const missionInboxCardClass = (highlighted: boolean, dimmed: boolean): string =>
  cn(
    "flex flex-col rounded-lg bg-card p-2.5 text-left ring-1 transition-[opacity,box-shadow,background-color] duration-(--ui-duration-fast) motion-reduce:transition-none",
    highlighted ? "shadow-sm ring-info/70" : "ring-border/60 hover:bg-muted/30 hover:ring-border",
    dimmed && "opacity-40",
  );

export const MISSION_BTN_PRIMARY = cn(
  "inline-flex h-7 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-foreground px-2.5 text-[11px] font-medium text-background transition-colors duration-(--ui-duration-fast) hover:bg-foreground/90 motion-reduce:transition-none",
  MISSION_FOCUS_RING,
);

export const MISSION_BTN_SECONDARY = cn(
  "inline-flex h-7 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-[11px] font-medium text-foreground ring-1 ring-border/70 transition-colors duration-(--ui-duration-fast) hover:bg-muted motion-reduce:transition-none",
  MISSION_FOCUS_RING,
);
export type MissionControlSurface = "clean" | "classic";

export type MissionFilter = "all" | "running" | "waiting" | "failed";

export type MissionControlEventKind = "done" | "needs" | "failed";

export interface MissionControlAgent extends Omit<FleetAgent, "children"> {
  waitingSince?: number;
  children?: readonly MissionControlAgent[];
}

export interface MissionControlEvent {
  id: string;
  at: number;
  title: string;
  kind: MissionControlEventKind;
  agent: string;
  count?: number;
}

export interface MissionControlData {
  title?: string;
  since: number;
  until?: number;
  agents: readonly MissionControlAgent[];
  events: readonly MissionControlEvent[];
}

export interface MissionControlLabels extends DataStateLabels {
  regionLabel: string;
  title: string;
  filterGroupLabel: string;
  filterAll: string;
  filterRunning: string;
  filterWaiting: string;
  filterFailed: string;
  recapTitle: string;
  recapSince: (time: string) => string;
  recapDuration: (minutes: number) => string;
  recapDone: string;
  recapNeeds: string;
  recapFailed: string;
  recapNow: string;
  fleetTitle: string;
  inboxTitle: string;
  inboxEmpty: string;
  inboxWaiting: (elapsed: string) => string;
  inboxFailed: string;
  approve: string;
  reject: string;
  retryAction: string;
  dismiss: string;
}

export interface MissionControlBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  surface?: MissionControlSurface;
  title?: ReactNode;
  filter?: MissionFilter;
  defaultFilter?: MissionFilter;
  onFilterChange?: (filter: MissionFilter) => void;
  openLeadId?: string | null;
  defaultOpenLeadId?: string | null;
  onOpenLeadChange?: (id: string | null) => void;
  onResolve?: (agent: MissionControlAgent, action: FleetAction) => void;
  onSelectAgent?: (agent: MissionControlAgent) => void;
  now?: number;
  formatValue?: (amount: number) => string;
  label?: string;
  labels?: Partial<MissionControlLabels>;
}

export type MissionControlProps<TSource = MissionControlData> = MissionControlBaseProps &
  DataSourceProps<MissionControlData, TSource>;

export interface MissionCounts {
  all: number;
  running: number;
  waiting: number;
  failed: number;
}

export interface MissionInboxItem {
  agent: MissionControlAgent;
  leadId: string;
  leadName: string;
}

export interface RecapDotPoint {
  event: MissionControlEvent;
  time: string;
  leftPercent: number;
  topPx: number;
}

export interface RecapCurveResult {
  linePath: string;
  dots: RecapDotPoint[];
}

export interface RecapKindTotals {
  done: number;
  needs: number;
  failed: number;
}
const RECAP_SAMPLES = 320;
const RECAP_BASELINE = 88;

export const DEFAULT_MISSION_CONTROL_LABELS: MissionControlLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无智能体运行数据",
  regionLabel: "多智能体总控台",
  title: "多智能体总控台",
  filterGroupLabel: "按智能体状态筛选",
  filterAll: "全部",
  filterRunning: "运行中",
  filterWaiting: "需你处理",
  filterFailed: "失败",
  recapTitle: "离开期间动态",
  recapSince: (time) => `自 ${time} 起`,
  recapDuration: (minutes) => `${Math.max(1, minutes)} 分钟`,
  recapDone: "已完成",
  recapNeeds: "需你处理",
  recapFailed: "失败",
  recapNow: "现在",
  fleetTitle: "智能体编队",
  inboxTitle: "需你处理",
  inboxEmpty: "暂无待处理项",
  inboxWaiting: (elapsed) => `等待你确认 · ${elapsed}`,
  inboxFailed: "执行失败",
  approve: "批准",
  reject: "拒绝",
  retryAction: "重试",
  dismiss: "忽略",
};

function flattenMissionAgents(agents: readonly MissionControlAgent[]): MissionControlAgent[] {
  const list: MissionControlAgent[] = [];
  const visit = (nodes: readonly MissionControlAgent[]) => {
    for (const node of nodes) {
      list.push(node);
      if (node.children?.length) visit(node.children);
    }
  };
  visit(agents);
  return list;
}

function countMissionAgents(agents: readonly MissionControlAgent[]): MissionCounts {
  const counts: MissionCounts = { all: 0, running: 0, waiting: 0, failed: 0 };
  for (const agent of flattenMissionAgents(agents)) {
    counts.all += 1;
    if (agent.status === "running") counts.running += 1;
    if (agent.status === "waiting" || agent.status === "failed") counts.waiting += 1;
    if (agent.status === "failed") counts.failed += 1;
  }
  return counts;
}

function matchesMissionFilter(status: FleetStatus, filter: MissionFilter): boolean {
  if (filter === "all") return true;
  if (filter === "running") return status === "running";
  if (filter === "waiting") return status === "waiting" || status === "failed";
  return status === "failed";
}

function filterMissionAgents(
  agents: readonly MissionControlAgent[],
  filter: MissionFilter,
): MissionControlAgent[] {
  if (filter === "all") return [...agents];
  const result: MissionControlAgent[] = [];
  for (const agent of agents) {
    const children = agent.children ? filterMissionAgents(agent.children, filter) : undefined;
    if (!matchesMissionFilter(agent.status, filter) && (!children || children.length === 0)) {
      continue;
    }
    result.push(children ? { ...agent, children } : { ...agent });
  }
  return result;
}

function filterMissionEvents(
  events: readonly MissionControlEvent[],
  agents: readonly MissionControlAgent[],
  filter: MissionFilter,
): MissionControlEvent[] {
  if (filter === "all") return [...events];
  if (filter === "failed") return events.filter((e) => e.kind === "failed");
  if (filter === "waiting") return events.filter((e) => e.kind === "needs" || e.kind === "failed");
  const runningIds = new Set(
    flattenMissionAgents(agents)
      .filter((a) => a.status === "running")
      .map((a) => a.id),
  );
  return events.filter((e) => runningIds.has(e.agent));
}

function containsAgentId(node: MissionControlAgent, targetId: string): boolean {
  if (node.id === targetId) return true;
  return Boolean(node.children?.some((child) => containsAgentId(child, targetId)));
}

function findOwnerLeadId(agents: readonly MissionControlAgent[], targetId: string): string | null {
  for (const lead of agents) {
    if (containsAgentId(lead, targetId)) return lead.id;
  }
  return null;
}

function buildInboxItems(
  agents: readonly MissionControlAgent[],
  filter: MissionFilter,
): MissionInboxItem[] {
  if (filter === "running") return [];
  const items: MissionInboxItem[] = [];
  const collect = (nodes: readonly MissionControlAgent[], leadId: string, leadName: string) => {
    for (const node of nodes) {
      const needsAction = node.status === "waiting" || node.status === "failed";
      if (needsAction && matchesMissionFilter(node.status, filter)) {
        items.push({ agent: node, leadId, leadName });
      }
      if (node.children?.length) collect(node.children, leadId, leadName);
    }
  };
  for (const lead of agents) collect([lead], lead.id, lead.name);
  return items;
}

function nextAgentForAction(
  agent: MissionControlAgent,
  action: FleetAction,
  now: number,
): MissionControlAgent {
  if (action === "approve") return { ...agent, status: "running", ended: undefined };
  if (action === "reject") {
    return {
      ...agent,
      status: "failed",
      ended: now,
      error: agent.error ?? agent.ask ?? "已拒绝执行",
    };
  }
  if (action === "retry") return { ...agent, status: "running", started: now, ended: undefined };
  return { ...agent, status: "done", ended: now };
}

function applyAgentAction(
  agents: readonly MissionControlAgent[],
  targetId: string,
  action: FleetAction,
  now: number,
): MissionControlAgent[] {
  return agents.map((agent) => {
    const children = agent.children
      ? applyAgentAction(agent.children, targetId, action, now)
      : undefined;
    const base = agent.id === targetId ? nextAgentForAction(agent, action, now) : agent;
    return children ? { ...base, children } : base;
  });
}

function nextEventKind(
  kind: MissionControlEventKind,
  action: FleetAction,
): MissionControlEventKind {
  if (action === "reject") return kind === "needs" ? "failed" : kind;
  return "done";
}

function syncEventsAfterAction(
  events: readonly MissionControlEvent[],
  targetId: string,
  action: FleetAction,
): MissionControlEvent[] {
  return events.map((event) =>
    event.agent !== targetId || event.kind === "done"
      ? event
      : { ...event, kind: nextEventKind(event.kind, action) },
  );
}

function formatClockHHMM(ms: number): string {
  const date = new Date(ms);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function formatElapsedWait(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(totalSeconds / 60)}m ${String(totalSeconds % 60).padStart(2, "0")}s`;
}

function accumulateHeights(
  events: readonly MissionControlEvent[],
  since: number,
  span: number,
): Float64Array {
  const heights = new Float64Array(RECAP_SAMPLES + 1);
  for (const event of events) {
    const ratio = Math.max(0.03, Math.min(0.97, (event.at - since) / span));
    const peak = Math.round(ratio * RECAP_SAMPLES);
    const amp = 46 + Math.min(26, (event.count ?? 1) * 4);
    for (let i = Math.max(0, peak - 32); i <= Math.min(RECAP_SAMPLES, peak + 32); i += 1) {
      const dist = (i - peak) / 8.5;
      heights[i] = (heights[i] ?? 0) + amp * Math.exp(-0.5 * dist * dist);
    }
  }
  return heights;
}

function buildRecapCurve(
  events: readonly MissionControlEvent[],
  since: number,
  until: number,
): RecapCurveResult {
  const span = Math.max(1, until - since);
  const heights = accumulateHeights(events, since, span);
  const scale = 74 / Math.max(76, ...heights);
  let linePath = "";
  for (let i = 0; i <= RECAP_SAMPLES; i += 1) {
    const y = RECAP_BASELINE - (heights[i] ?? 0) * scale;
    heights[i] = y;
    linePath += `${i === 0 ? "M" : "L"}${i} ${y.toFixed(2)}`;
  }
  const dots = events.map((event) => {
    const ratio = Math.max(0.03, Math.min(0.97, (event.at - since) / span));
    const idx = Math.round(ratio * RECAP_SAMPLES);
    return {
      event,
      time: formatClockHHMM(event.at),
      leftPercent: (idx / RECAP_SAMPLES) * 100,
      topPx: heights[idx] ?? RECAP_BASELINE,
    };
  });
  return { linePath, dots };
}

function countEventKinds(events: readonly MissionControlEvent[]): RecapKindTotals {
  const totals: RecapKindTotals = { done: 0, needs: 0, failed: 0 };
  for (const event of events) totals[event.kind] += 1;
  return totals;
}

function resolveInboxMeta(
  agent: MissionControlAgent,
  clockNow: number,
  labels: MissionControlLabels,
) {
  const isFailed = agent.status === "failed";
  const headline = isFailed ? (agent.error ?? agent.task) : (agent.ask ?? agent.task);
  const origin = agent.waitingSince ?? agent.started ?? clockNow;
  const statusText = isFailed
    ? labels.inboxFailed
    : labels.inboxWaiting(formatElapsedWait(clockNow - origin));
  return { isFailed, headline, statusText };
}
const GRID_Y = [24, 48, 72] as const;

interface RecapHeaderProps {
  sinceText: string;
  durationMinutes: number;
  totals: RecapKindTotals;
  labels: MissionControlLabels;
}

function RecapHeader({ sinceText, durationMinutes, totals, labels }: RecapHeaderProps) {
  return (
    <div
      data-slot="mission-recap-header"
      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-foreground">{labels.recapTitle}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {labels.recapSince(sinceText)}
        </span>
        <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
          {labels.recapDuration(durationMinutes)}
        </span>
      </div>
      <div className="flex items-center gap-3 text-xs tabular-nums">
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <CheckCircle2 aria-hidden="true" className="size-3.5 text-success" />
          <span>{labels.recapDone}</span>
          <strong className="font-medium text-foreground">{totals.done}</strong>
        </span>
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <Clock3 aria-hidden="true" className="size-3.5 text-warning" />
          <span>{labels.recapNeeds}</span>
          <strong className="font-medium text-foreground">{totals.needs}</strong>
        </span>
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <XCircle aria-hidden="true" className="size-3.5 text-destructive" />
          <span>{labels.recapFailed}</span>
          <strong className="font-medium text-foreground">{totals.failed}</strong>
        </span>
      </div>
    </div>
  );
}

interface RecapSvgLayerProps {
  linePath: string;
  nowPercent: number;
}

function RecapGridLines() {
  return (
    <>
      {GRID_Y.map((y) => (
        <line
          key={y}
          x1="0"
          x2={RECAP_SAMPLES}
          y1={y}
          y2={y}
          stroke="currentColor"
          strokeOpacity="0.12"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </>
  );
}

function RecapSvgLayer({ linePath, nowPercent }: RecapSvgLayerProps) {
  const gradId = useId();
  const nowX = (nowPercent / 100) * RECAP_SAMPLES;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${RECAP_SAMPLES} 96`}
      preserveAspectRatio="none"
      className="block size-full overflow-visible"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.14" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <RecapGridLines />
      <path d={`${linePath}V96H0Z`} fill={`url(#${gradId})`} className="text-foreground" />
      <path
        d={linePath}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.5"
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="text-foreground"
      />
      <line
        x1={nowX}
        x2={nowX}
        y1="6"
        y2="94"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeDasharray="3 2"
        vectorEffect="non-scaling-stroke"
        className="text-info"
      />
    </svg>
  );
}

interface RecapDotButtonProps {
  dot: RecapDotPoint;
  active: boolean;
  onActivate: (dot: RecapDotPoint | null) => void;
}

function RecapDotButton({ dot, active, onActivate }: RecapDotButtonProps) {
  return (
    <button
      type="button"
      data-slot="mission-recap-dot"
      data-kind={dot.event.kind}
      aria-label={`${dot.time} · ${dot.event.title}`}
      onMouseEnter={() => onActivate(dot)}
      onMouseLeave={() => onActivate(null)}
      onFocus={() => onActivate(dot)}
      onBlur={() => onActivate(null)}
      style={{ left: `${dot.leftPercent}%`, top: `${dot.topPx}px` }}
      className={cn(
        "absolute m-0 inline-flex size-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0",
        MISSION_FOCUS_RING,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "block size-2 rounded-full ring-2 ring-card transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          MISSION_RECAP_DOT_TONE[dot.event.kind],
          active && "scale-[1.6]",
        )}
      />
    </button>
  );
}

interface RecapDotsProps {
  dots: readonly RecapDotPoint[];
  activeId: string | null;
  onActivate: (dot: RecapDotPoint | null) => void;
}

function RecapEventDots({ dots, activeId, onActivate }: RecapDotsProps) {
  const activeDot = activeId ? dots.find((d) => d.event.id === activeId) : undefined;
  return (
    <>
      {dots.map((dot) => (
        <RecapDotButton
          key={dot.event.id}
          dot={dot}
          active={dot.event.id === activeId}
          onActivate={onActivate}
        />
      ))}
      {activeDot ? (
        <span
          data-slot="mission-recap-tooltip"
          style={{
            left: `clamp(6.5rem, ${activeDot.leftPercent}%, calc(100% - 6.5rem))`,
            top: `${Math.max(12, activeDot.topPx - 14)}px`,
          }}
          className="pointer-events-none absolute z-10 max-w-[min(90%,16rem)] -translate-x-1/2 -translate-y-full truncate rounded-md bg-foreground px-2 py-1 text-[11px] leading-3.5 font-medium text-background shadow-sm tabular-nums"
        >
          {activeDot.time} · {activeDot.event.title}
        </span>
      ) : null}
    </>
  );
}

interface MissionRecapStripProps {
  since: number;
  until: number;
  clockNow: number;
  events: readonly MissionControlEvent[];
  surface: MissionControlSurface;
  labels: MissionControlLabels;
  onHoverAgent: (agentId: string | null) => void;
}

function MissionRecapStrip(props: MissionRecapStripProps) {
  const { since, until, clockNow, events, surface, labels, onHoverAgent } = props;
  const [activeId, setActiveId] = useState<string | null>(null);
  const { linePath, dots } = useMemo(
    () => buildRecapCurve(events, since, until),
    [events, since, until],
  );
  const totals = useMemo(() => countEventKinds(events), [events]);
  const durationMinutes = Math.max(1, Math.round((until - since) / 60_000));
  const nowRatio = Math.max(0.02, Math.min(0.98, (clockNow - since) / Math.max(1, until - since)));

  function handleActivate(dot: RecapDotPoint | null) {
    setActiveId(dot?.event.id ?? null);
    onHoverAgent(dot?.event.agent ?? null);
  }

  return (
    <div data-slot="mission-recap" className={missionTrayClass(surface)}>
      <RecapHeader
        sinceText={formatClockHHMM(since)}
        durationMinutes={durationMinutes}
        totals={totals}
        labels={labels}
      />
      <div className={missionPanelClass(surface, "px-3 pt-2 pb-2.5")}>
        <div className="relative h-24 w-full text-muted-foreground">
          <RecapSvgLayer linePath={linePath} nowPercent={nowRatio * 100} />
          <RecapEventDots dots={dots} activeId={activeId} onActivate={handleActivate} />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
          <span>{formatClockHHMM(since)}</span>
          <span className="inline-flex items-center gap-1 text-info">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-info" />
            {labels.recapNow} · {formatClockHHMM(until)}
          </span>
        </div>
      </div>
    </div>
  );
}
function handleEscapeCollapse(
  event: KeyboardEvent<HTMLButtonElement>,
  expanded: boolean,
  onCollapse: () => void,
) {
  if (event.key !== "Escape" || !expanded) return;
  event.preventDefault();
  onCollapse();
}

interface InboxCardActionsProps {
  agent: MissionControlAgent;
  labels: MissionControlLabels;
  onResolve: (agent: MissionControlAgent, action: FleetAction) => void;
  onCollapse: () => void;
}

function InboxCardActions({ agent, labels, onResolve, onCollapse }: InboxCardActionsProps) {
  const run = (action: FleetAction) => {
    onResolve(agent, action);
    onCollapse();
  };
  const onEsc = (e: KeyboardEvent<HTMLButtonElement>) => handleEscapeCollapse(e, true, onCollapse);
  const actions: { action: FleetAction; label: string; primary: boolean }[] =
    agent.status === "waiting"
      ? [
          { action: "reject", label: labels.reject, primary: false },
          { action: "approve", label: labels.approve, primary: true },
        ]
      : [{ action: "retry", label: labels.retryAction, primary: true }];

  return (
    <div data-slot="mission-inbox-expanded" className="mt-2.5 border-t border-border/60 pt-2.5">
      <p className="m-0 text-[11px] leading-4 text-muted-foreground">{agent.task}</p>
      {agent.model ? (
        <p className="m-0 mt-1 text-[11px] text-muted-foreground/80">{agent.model}</p>
      ) : null}
      <div className="mt-2.5 flex items-center justify-end gap-1.5">
        {actions.map((item) => (
          <button
            key={item.action}
            type="button"
            className={item.primary ? MISSION_BTN_PRIMARY : MISSION_BTN_SECONDARY}
            onKeyDown={onEsc}
            onClick={() => run(item.action)}
          >
            {item.action === "approve" ? <Check aria-hidden="true" className="size-3.5" /> : null}
            {item.action === "retry" ? <RotateCw aria-hidden="true" className="size-3" /> : null}
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface InboxCardSummaryProps {
  item: MissionInboxItem;
  clockNow: number;
  expanded: boolean;
  labels: MissionControlLabels;
}

function InboxCardSummary({ item, clockNow, expanded, labels }: InboxCardSummaryProps) {
  const { agent, leadId, leadName } = item;
  const { isFailed, headline, statusText } = resolveInboxMeta(agent, clockNow, labels);
  const StatusIcon = isFailed ? AlertCircle : Clock3;

  return (
    <>
      <div className="flex w-full items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <span className="truncate">{agent.name}</span>
            {leadId !== agent.id ? (
              <span className="truncate text-[11px] font-normal text-muted-foreground">
                · {leadName}
              </span>
            ) : null}
          </div>
          <p className="m-0 mt-0.5 line-clamp-2 text-xs leading-4 text-card-foreground/90">
            {headline}
          </p>
        </div>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
            expanded && "rotate-180",
          )}
        />
      </div>
      <div
        className={cn(
          "inline-flex items-center gap-1 text-[11px] font-medium tabular-nums",
          isFailed ? "text-destructive" : "text-warning",
        )}
      >
        <StatusIcon aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{statusText}</span>
      </div>
    </>
  );
}

interface InboxCardProps {
  item: MissionInboxItem;
  clockNow: number;
  expanded: boolean;
  highlighted: boolean;
  dimmed: boolean;
  labels: MissionControlLabels;
  onToggle: () => void;
  onCollapse: () => void;
  onHoverAgent: (agentId: string | null) => void;
  onResolve: (agent: MissionControlAgent, action: FleetAction) => void;
}

function InboxCard(props: InboxCardProps) {
  const { item, clockNow, expanded, highlighted, dimmed, labels } = props;
  const { agent } = item;

  return (
    <article
      data-slot="mission-inbox-card"
      data-agent-id={agent.id}
      data-highlighted={highlighted ? "true" : undefined}
      className={missionInboxCardClass(highlighted, dimmed)}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={props.onToggle}
        onKeyDown={(event) => handleEscapeCollapse(event, expanded, props.onCollapse)}
        onMouseEnter={() => props.onHoverAgent(agent.id)}
        onMouseLeave={() => props.onHoverAgent(null)}
        onFocus={() => props.onHoverAgent(agent.id)}
        onBlur={() => props.onHoverAgent(null)}
        className={cn(
          "m-0 flex w-full cursor-pointer appearance-none flex-col gap-1.5 rounded-md border-0 bg-transparent p-0 text-left",
          MISSION_FOCUS_RING,
        )}
      >
        <InboxCardSummary item={item} clockNow={clockNow} expanded={expanded} labels={labels} />
      </button>
      {expanded ? (
        <InboxCardActions
          agent={agent}
          labels={labels}
          onResolve={props.onResolve}
          onCollapse={props.onCollapse}
        />
      ) : null}
    </article>
  );
}

interface InboxHeaderProps {
  title: string;
  count: number;
}

function InboxHeader({ title, count }: InboxHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 px-3 py-2.5">
      <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground">
        <Sparkles aria-hidden="true" className="size-3.5 text-warning" />
        {title}
      </span>
      <span
        data-slot="mission-inbox-count"
        className="inline-flex min-w-5 items-center justify-center rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground tabular-nums"
      >
        {count}
      </span>
    </div>
  );
}

interface MissionNeedsInboxProps {
  items: readonly MissionInboxItem[];
  clockNow: number;
  surface: MissionControlSurface;
  hoveredAgentId: string | null;
  labels: MissionControlLabels;
  onHoverAgent: (agentId: string | null) => void;
  onResolve: (agent: MissionControlAgent, action: FleetAction) => void;
}

function isInboxHighlighted(item: MissionInboxItem, hoveredAgentId: string | null): boolean {
  return (
    hoveredAgentId !== null && (item.agent.id === hoveredAgentId || item.leadId === hoveredAgentId)
  );
}

interface InboxEmptyProps {
  label: string;
}

function InboxEmpty({ label }: InboxEmptyProps) {
  return (
    <div
      data-slot="mission-inbox-empty"
      className="flex flex-1 flex-col items-center justify-center gap-1.5 py-8 text-center text-xs text-muted-foreground"
    >
      <Check aria-hidden="true" className="size-4 text-success" />
      <span>{label}</span>
    </div>
  );
}

function MissionNeedsInbox(props: MissionNeedsInboxProps) {
  const { items, clockNow, surface, hoveredAgentId, labels, onHoverAgent, onResolve } = props;
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const activeExpanded =
    expandedId && items.some((i) => i.agent.id === expandedId) ? expandedId : null;

  return (
    <aside
      aria-label={labels.inboxTitle}
      data-slot="mission-inbox"
      className={missionTrayClass(surface, "min-h-[304px]")}
    >
      <InboxHeader title={labels.inboxTitle} count={items.length} />
      <div className={missionPanelClass(surface, "min-h-[260px] gap-2 p-2.5")}>
        {items.length === 0 ? (
          <InboxEmpty label={labels.inboxEmpty} />
        ) : (
          items.map((item) => {
            const highlighted = isInboxHighlighted(item, hoveredAgentId);
            const expanded = activeExpanded === item.agent.id;
            return (
              <InboxCard
                key={item.agent.id}
                item={item}
                clockNow={clockNow}
                expanded={expanded}
                highlighted={highlighted}
                dimmed={hoveredAgentId !== null && !highlighted}
                labels={labels}
                onToggle={() => setExpandedId(expanded ? null : item.agent.id)}
                onCollapse={() => setExpandedId(null)}
                onHoverAgent={onHoverAgent}
                onResolve={onResolve}
              />
            );
          })
        )}
      </div>
    </aside>
  );
}
const EMPTY_AGENTS: readonly MissionControlAgent[] = [];
const EMPTY_EVENTS: readonly MissionControlEvent[] = [];

const OWN_PROP_KEYS = new Set([
  "data",
  "adapter",
  "status",
  "error",
  "onRetry",
  "loadingState",
  "emptyState",
  "errorState",
  "surface",
  "title",
  "filter",
  "defaultFilter",
  "onFilterChange",
  "openLeadId",
  "defaultOpenLeadId",
  "onOpenLeadChange",
  "onResolve",
  "onSelectAgent",
  "now",
  "formatValue",
  "label",
  "labels",
  "className",
]);

function pickMissionSectionAttrs<TSource>(
  props: MissionControlProps<TSource>,
): Omit<ComponentProps<"section">, "title" | "children"> {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWN_PROP_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"section">, "title" | "children">;
}

interface LocalMissionSnapshot {
  source: MissionControlData | undefined;
  agents: readonly MissionControlAgent[];
  events: readonly MissionControlEvent[];
}

function useMissionClock(fixedNow: number | undefined, ticking: boolean): number {
  const [clockNow, setClockNow] = useState<number>(() => fixedNow ?? Date.now());

  useEffect(() => {
    if (fixedNow !== undefined || !ticking) return;
    const timer = setInterval(() => setClockNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [fixedNow, ticking]);

  return fixedNow ?? clockNow;
}

function useMissionFilterState(
  controlled: MissionFilter | undefined,
  defaultFilter: MissionFilter | undefined,
  onFilterChange: ((filter: MissionFilter) => void) | undefined,
) {
  const [innerFilter, setInnerFilter] = useState<MissionFilter>(defaultFilter ?? "all");
  const filter = controlled ?? innerFilter;

  function setFilter(next: MissionFilter) {
    if (controlled === undefined) setInnerFilter(next);
    onFilterChange?.(next);
  }

  return { filter, setFilter };
}

function useMissionLeadState(
  filteredAgents: readonly MissionControlAgent[],
  controlledOpen: string | null | undefined,
  defaultOpen: string | null | undefined,
  onOpenChange: ((id: string | null) => void) | undefined,
) {
  const [innerOpen, setInnerOpen] = useState<string | null | undefined>(defaultOpen);
  const candidate =
    controlledOpen !== undefined
      ? controlledOpen
      : innerOpen === undefined
        ? (filteredAgents[0]?.id ?? null)
        : innerOpen;
  const openLeadId =
    candidate !== null && filteredAgents.some((a) => a.id === candidate)
      ? candidate
      : (filteredAgents[0]?.id ?? null);

  function setOpenLeadId(next: string | null) {
    if (controlledOpen === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  }

  return { openLeadId, setOpenLeadId };
}

function useMissionSnapshot(adapted: MissionControlData | undefined) {
  const [snapshot, setSnapshot] = useState<LocalMissionSnapshot>(() => ({
    source: adapted,
    agents: adapted?.agents ?? EMPTY_AGENTS,
    events: adapted?.events ?? EMPTY_EVENTS,
  }));
  const currentAgents =
    snapshot.source === adapted ? snapshot.agents : (adapted?.agents ?? EMPTY_AGENTS);
  const currentEvents =
    snapshot.source === adapted ? snapshot.events : (adapted?.events ?? EMPTY_EVENTS);

  function applyAction(agentId: string, action: FleetAction, now: number) {
    setSnapshot({
      source: adapted,
      agents: applyAgentAction(currentAgents, agentId, action, now),
      events: syncEventsAfterAction(currentEvents, agentId, action),
    });
  }

  return { currentAgents, currentEvents, applyAction };
}

function useMissionHover(
  filteredAgents: readonly MissionControlAgent[],
  openLeadId: string | null,
  setOpenLeadId: (next: string | null) => void,
) {
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null);

  function handleHoverAgent(agentId: string | null) {
    setHoveredAgentId(agentId);
    if (!agentId) return;
    const owner = findOwnerLeadId(filteredAgents, agentId);
    if (owner && owner !== openLeadId) setOpenLeadId(owner);
  }

  return { hoveredAgentId, handleHoverAgent };
}

interface MissionControlViewState {
  status: DataStatus;
  labels: MissionControlLabels;
  filter: MissionFilter;
  setFilter: (next: MissionFilter) => void;
  clockNow: number;
  since: number;
  until: number;
  counts: MissionCounts;
  filteredAgents: readonly MissionControlAgent[];
  filteredEvents: readonly MissionControlEvent[];
  inboxItems: readonly MissionInboxItem[];
  openLeadId: string | null;
  setOpenLeadId: (next: string | null) => void;
  hoveredAgentId: string | null;
  handleHoverAgent: (agentId: string | null) => void;
  handleResolve: (agent: MissionControlAgent, action: FleetAction) => void;
  dataTitle?: string;
}

function useMissionDerived(
  currentAgents: readonly MissionControlAgent[],
  currentEvents: readonly MissionControlEvent[],
  filter: MissionFilter,
) {
  const counts = useMemo(() => countMissionAgents(currentAgents), [currentAgents]);
  const filteredAgents = useMemo(
    () => filterMissionAgents(currentAgents, filter),
    [currentAgents, filter],
  );
  const filteredEvents = useMemo(
    () => filterMissionEvents(currentEvents, currentAgents, filter),
    [currentEvents, currentAgents, filter],
  );
  const inboxItems = useMemo(() => buildInboxItems(currentAgents, filter), [currentAgents, filter]);
  return { counts, filteredAgents, filteredEvents, inboxItems };
}

function useMissionInteraction<TSource>(
  filteredAgents: readonly MissionControlAgent[],
  props: MissionControlProps<TSource>,
) {
  const { openLeadId, setOpenLeadId } = useMissionLeadState(
    filteredAgents,
    props.openLeadId,
    props.defaultOpenLeadId,
    props.onOpenLeadChange,
  );
  const { hoveredAgentId, handleHoverAgent } = useMissionHover(
    filteredAgents,
    openLeadId,
    setOpenLeadId,
  );
  return { openLeadId, setOpenLeadId, hoveredAgentId, handleHoverAgent };
}

function useMissionControlState<TSource>(
  props: MissionControlProps<TSource>,
): MissionControlViewState {
  const adapted = useAdaptedData<MissionControlData, TSource>(props);
  const { currentAgents, currentEvents, applyAction } = useMissionSnapshot(adapted);
  const status = resolveDataStatus(props.status, !adapted || currentAgents.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_MISSION_CONTROL_LABELS, ...props.labels }),
    [props.labels],
  );
  const { filter, setFilter } = useMissionFilterState(
    props.filter,
    props.defaultFilter,
    props.onFilterChange,
  );
  const derived = useMissionDerived(currentAgents, currentEvents, filter);
  const ticking = status === "success" && derived.counts.running + derived.counts.waiting > 0;
  const clockNow = useMissionClock(props.now, ticking);
  const interaction = useMissionInteraction(derived.filteredAgents, props);

  function handleResolve(agent: MissionControlAgent, action: FleetAction) {
    applyAction(agent.id, action, clockNow);
    props.onResolve?.(agent, action);
  }

  return {
    status,
    labels,
    filter,
    setFilter,
    clockNow,
    since: adapted?.since ?? clockNow - 45 * 60_000,
    until: adapted?.until ?? clockNow,
    ...derived,
    ...interaction,
    handleResolve,
    dataTitle: adapted?.title,
  };
}
const FILTER_ORDER: readonly MissionFilter[] = ["all", "running", "waiting", "failed"];
const SPRING_TRANSITION = { type: "spring", stiffness: 460, damping: 34, mass: 0.65 } as const;

function nextFilterIndex(key: string, current: number, total: number): number | null {
  if (key === "ArrowRight") return (current + 1) % total;
  if (key === "ArrowLeft") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

interface FilterOption {
  id: MissionFilter;
  label: string;
  count: number;
}

function buildFilterOptions(labels: MissionControlLabels, counts: MissionCounts): FilterOption[] {
  return [
    { id: "all", label: labels.filterAll, count: counts.all },
    { id: "running", label: labels.filterRunning, count: counts.running },
    { id: "waiting", label: labels.filterWaiting, count: counts.waiting },
    { id: "failed", label: labels.filterFailed, count: counts.failed },
  ];
}

interface MissionFilterPillProps {
  option: FilterOption;
  active: boolean;
  groupId: string;
  reduced: boolean;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

function MissionFilterPill(props: MissionFilterPillProps) {
  const { option, active, groupId, reduced, onSelect, onKeyDown } = props;
  return (
    <button
      type="button"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="radio"
      aria-checked={active}
      tabIndex={active ? 0 : -1}
      data-slot="mission-filter-pill"
      data-filter={option.id}
      data-state={active ? "active" : "inactive"}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={missionFilterPillClass(active)}
    >
      {active ? (
        <motion.span
          layoutId={`mc-filter-${groupId}`}
          transition={reduced ? { duration: 0 } : SPRING_TRANSITION}
          className={MISSION_FILTER_THUMB_CLASS}
        />
      ) : null}
      <span className="relative z-10">{option.label}</span>
      <span className="relative z-10 text-[11px] opacity-75 tabular-nums">{option.count}</span>
    </button>
  );
}

interface MissionFilterBarProps {
  filter: MissionFilter;
  counts: MissionCounts;
  surface: MissionControlSurface;
  labels: MissionControlLabels;
  onChange: (next: MissionFilter) => void;
}

function MissionFilterBar({ filter, counts, surface, labels, onChange }: MissionFilterBarProps) {
  const groupId = useId();
  const reduced = useReducedMotion() === true;
  const options = buildFilterOptions(labels, counts);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const nextIdx = nextFilterIndex(event.key, index, options.length);
    if (nextIdx === null) return;
    event.preventDefault();
    const nextFilter = FILTER_ORDER[nextIdx];
    if (!nextFilter) return;
    onChange(nextFilter);
    const radios =
      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    radios?.[nextIdx]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={labels.filterGroupLabel}
      data-slot="mission-filter-bar"
      className={missionFilterTrackClass(surface)}
    >
      {options.map((option, index) => (
        <MissionFilterPill
          key={option.id}
          option={option}
          active={option.id === filter}
          groupId={groupId}
          reduced={reduced}
          onSelect={() => onChange(option.id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        />
      ))}
    </div>
  );
}

interface MissionHeaderProps {
  title: ReactNode;
  showFilters: boolean;
  filter: MissionFilter;
  counts: MissionCounts;
  surface: MissionControlSurface;
  labels: MissionControlLabels;
  onFilterChange: (next: MissionFilter) => void;
}

function MissionHeader(props: MissionHeaderProps) {
  return (
    <header
      data-slot="mission-control-header"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <h2 className="m-0 text-base leading-6 font-medium tracking-tight text-foreground">
        {props.title}
      </h2>
      {props.showFilters ? (
        <MissionFilterBar
          filter={props.filter}
          counts={props.counts}
          surface={props.surface}
          labels={props.labels}
          onChange={props.onFilterChange}
        />
      ) : null}
    </header>
  );
}

interface MissionWorkspaceProps {
  state: MissionControlViewState;
  surface: MissionControlSurface;
  formatValue?: (amount: number) => string;
  onSelectAgent?: (agent: MissionControlAgent) => void;
}

function MissionWorkspace({ state, surface, formatValue, onSelectAgent }: MissionWorkspaceProps) {
  return (
    <div className="flex flex-col gap-4">
      <MissionRecapStrip
        since={state.since}
        until={state.until}
        clockNow={state.clockNow}
        events={state.filteredEvents}
        surface={surface}
        labels={state.labels}
        onHoverAgent={state.handleHoverAgent}
      />
      <div className="@container/mcc w-full min-w-0">
        <div className="grid grid-cols-1 items-stretch gap-4 @[820px]/mcc:grid-cols-[minmax(0,1fr)_304px]">
          <div data-slot="mission-fleet-pane" className={missionTrayClass(surface)}>
            <div className={missionPanelClass(surface, "p-3")}>
              <AgentFleet
                data={state.filteredAgents}
                title={state.labels.fleetTitle}
                open={state.openLeadId}
                onOpenChange={state.setOpenLeadId}
                onResolve={state.handleResolve}
                onSelect={onSelectAgent}
                now={state.clockNow}
                formatValue={formatValue}
                className="mx-0 max-w-none"
                labels={{ empty: state.labels.empty }}
              />
            </div>
          </div>
          <MissionNeedsInbox
            items={state.inboxItems}
            clockNow={state.clockNow}
            surface={surface}
            hoveredAgentId={state.hoveredAgentId}
            labels={state.labels}
            onHoverAgent={state.handleHoverAgent}
            onResolve={state.handleResolve}
          />
        </div>
      </div>
    </div>
  );
}

export function MissionControl<TSource = MissionControlData>(props: MissionControlProps<TSource>) {
  const regionId = useId();
  const surface = props.surface ?? "clean";
  const state = useMissionControlState(props);
  const title = props.title ?? state.dataTitle ?? state.labels.title;

  return (
    <section
      {...pickMissionSectionAttrs(props)}
      aria-label={props.label ?? `${state.labels.regionLabel} ${regionId}`}
      aria-busy={state.status === "loading" || undefined}
      data-slot="mission-control"
      data-surface={surface}
      data-status={state.status}
      className={missionRootClass(props.className)}
    >
      <MissionHeader
        title={title}
        showFilters={state.status === "success"}
        filter={state.filter}
        counts={state.counts}
        surface={surface}
        labels={state.labels}
        onFilterChange={state.setFilter}
      />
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
        <MissionWorkspace
          state={state}
          surface={surface}
          formatValue={props.formatValue}
          onSelectAgent={props.onSelectAgent}
        />
      </DataState>
    </section>
  );
}
