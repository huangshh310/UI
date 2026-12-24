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
import { Hash, Inbox, Mail, MessageSquare, Phone, Ticket, X } from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const AR_PALETTE = [
  "var(--ui-palette-blue)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-green)",
  "var(--ui-palette-orange)",
  "var(--ui-palette-pink)",
] as const;

export const AR_COLORS = {
  blue: "var(--ui-palette-blue)",
  amber: "var(--ui-palette-amber)",
  pink: "var(--ui-palette-pink)",
  green: "var(--ui-palette-green)",
} as const;

export const DEFAULT_AGENT_ROUTER_LABELS: AgentRouterLabels = {
  loading: "正在加载路由拓扑",
  empty: "暂无工单路由数据",
  error: "路由拓扑加载失败",
  retry: "重试",
  title: "工单路由收件箱",
  waitingSlot: "等待下一条请求",
  waitingHint: "新请求到达后将自动分发",
  humanLabel: "人工坐席",
  queueTitle: "任务队列",
  emptyQueue: "暂无排队工单",
  newStatus: "新请求",
  routingStatus: "路由中",
  routedStatus: "已分发",
  escalatedStatus: "需人工",
  doneStatus: "已完成",
  routingAction: "正在识别意图与置信度",
  idleAction: "监听新工单接入",
  clickToInspect: "点击查看评分与改派",
  confidenceText: (pct) => `${pct}% 把握`,
  queuedCount: (count) => `${count} 排队中`,
  lastDispatched: (title, target) => `最近分发：${title} → ${target}`,
  summaryRouting: (count) => `${count} 路由中`,
  summaryEscalated: (count) => `${count} 需人工`,
  summaryRouted: (count) => `${count} 已分发`,
  scoresHeading: "Scores · 目标置信度评分（点击改派）",
  reasonHeading: "路由依据",
  rerouteHint: "点击任意专家或人工坐席即可立即改派队列",
  currentTargetTag: "当前",
  closeDialog: "关闭请求详情",
  regionLabel: "多智能体意图路由拓扑",
  clearFocus: "显示全部",
  reroutedAnnouncement: (title, target) => `已将「${title}」改派至 ${target}`,
  focusedAnnouncement: (name) => `已聚焦 ${name} 的路由链路与任务队列`,
  clearedFocusAnnouncement: "已恢复显示全部智能体链路",
};

export const AGENT_ROUTER_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-ar-beam {
  from { stroke-dashoffset: 180; opacity: 0.25; }
  20% { opacity: 1; }
  85% { opacity: 1; }
  to { stroke-dashoffset: 0; opacity: 0.2; }
}
@keyframes matt-ar-arrive { 0%, 100% { opacity: 0.25; } 45% { opacity: 0.9; } }
@keyframes matt-ar-shimmer { from { background-position: 140% 0; } to { background-position: -40% 0; } }
@keyframes matt-ar-pixel { 0%, 100% { opacity: 0.32; } 50% { opacity: 1; } }
@keyframes matt-ar-spin { to { transform: rotate(360deg); } }
[data-slot="ar-beam"] { stroke-dasharray: 28 152; animation: matt-ar-beam 1.35s linear infinite; }
[data-slot="ar-arrive-glow"] { animation: matt-ar-arrive 1.8s ease-in-out infinite; }
[data-slot="ar-shimmer-text"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-ar-shimmer 2.1s linear infinite;
}
[data-slot="ar-pixel-busy"] { animation: matt-ar-pixel 1.4s ease-in-out infinite; }
[data-slot="ar-lane-spin"] { animation: matt-ar-spin 1s linear infinite; transform-origin: center; }
}`;

export const arGlowGradient = (color: string) =>
  `radial-gradient(80% 100% at 50% 0%, color-mix(in srgb, ${color} 26%, transparent), transparent)`;

export const arRootClass = (surface: AgentRouterSurface, className?: string) =>
  cn(
    "@container/ar relative box-border flex w-full max-w-[820px] min-w-0 flex-col bg-card p-4 font-sans text-foreground antialiased @[640px]/ar:p-5 [&_*]:box-border",
    surface === "classic"
      ? "rounded-[18px] border border-border shadow-xs"
      : "rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-4px_rgba(0,0,0,0.08)]",
    className,
  );

export const arCardClass = (surface: AgentRouterSurface, interactive = false) =>
  cn(
    "relative overflow-hidden rounded-xl bg-card text-left text-card-foreground transition-[box-shadow,border-color,opacity] duration-(--ui-duration-fast) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-2xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_-3px_rgba(0,0,0,0.1)]",
    interactive &&
      "cursor-pointer outline-none hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_4px_14px_-4px_rgba(0,0,0,0.14)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  );

export const arEmptySlotClass = (surface: AgentRouterSurface) =>
  cn(
    "flex flex-col items-center justify-center rounded-xl bg-secondary/55 px-3 text-center text-muted-foreground",
    surface === "classic"
      ? "border border-dashed border-border-strong"
      : "shadow-[inset_0_0_0_1px_var(--ui-border)]",
  );

export const arStatusPillClass = (status: RouterRequestStatus): string => {
  const base =
    "inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[10px] leading-3 font-medium whitespace-nowrap";
  if (status === "new") {
    return cn(
      base,
      "bg-[color-mix(in_srgb,var(--ui-palette-pink)_12%,transparent)] text-[var(--ui-commit-release)]",
    );
  }
  if (status === "routing") return cn(base, "bg-info-soft text-info");
  if (status === "escalated") return cn(base, "bg-warning-soft text-warning");
  return cn(base, "bg-success-soft text-success");
};

export const arQueueShellClass = (surface: AgentRouterSurface) =>
  cn(
    "relative flex min-h-[146px] flex-col overflow-hidden rounded-[14px] bg-secondary/75 p-2.5",
    surface === "classic" ? "border border-border" : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const arQueueCardClass = (surface: AgentRouterSurface) =>
  cn(
    "group relative flex w-full cursor-pointer appearance-none flex-col gap-1.5 rounded-[10px] bg-card px-2.5 py-2 text-left text-card-foreground outline-none transition-[box-shadow,border-color] duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border hover:border-border-strong"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_3px_8px_-2px_rgba(0,0,0,0.12)]",
  );

export const arHumanPillClass = (surface: AgentRouterSurface, active: boolean) =>
  cn(
    "inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs font-medium text-foreground outline-none transition-[box-shadow,opacity,border-color] duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-2xs hover:border-border-strong"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_6px_-2px_rgba(0,0,0,0.1)]",
    active && "ring-2 ring-warning/50",
  );

export const arLaneWrapClass = (dimmed: boolean) =>
  cn(
    "z-1 flex min-w-0 flex-col gap-2.5 transition-opacity duration-200 motion-reduce:transition-none",
    dimmed && "opacity-35",
  );

export const arLaneBtnClass = (surface: AgentRouterSurface, focused: boolean) =>
  cn(
    arCardClass(surface, true),
    "flex w-full appearance-none flex-col gap-2 p-3",
    focused && "ring-2 ring-ring/50",
  );

export const arIncomingCardClass = (surface: AgentRouterSurface, layout: "lanes" | "columns") =>
  cn(
    arCardClass(surface, true),
    layout === "lanes" ? "h-[124px] w-[224px]" : "min-h-[124px] w-full",
    "flex appearance-none flex-col p-3",
  );

export const arHubCardClass = (surface: AgentRouterSurface, layout: "lanes" | "columns") =>
  cn(
    arCardClass(surface),
    layout === "lanes" ? "h-[132px] w-[224px]" : "min-h-[132px] w-full",
    "z-1 flex flex-col justify-between p-3",
  );

export const arStateWrapClass = (surface: AgentRouterSurface) =>
  cn(
    "w-full rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const AR_LANE_GRID: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 @[520px]/ar:grid-cols-2",
  3: "grid-cols-1 @[520px]/ar:grid-cols-3",
  4: "grid-cols-1 @[520px]/ar:grid-cols-4",
};

export const AR_CLS = {
  queueFade:
    "pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-secondary to-transparent",
  dialogBackdrop:
    "fixed inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4 backdrop-blur-[2px]",
  dialogCard:
    "relative m-0 flex w-full max-w-[460px] flex-col gap-3.5 rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-lg outline-none",
  closeBtn:
    "inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  scoreRow:
    "flex w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border border-transparent bg-secondary/45 px-2.5 py-2 text-left text-xs text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:border-border-strong hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  scoreRowActive: "border-border-strong bg-accent/70",
  clearBtn:
    "cursor-pointer rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  humanItem:
    "cursor-pointer truncate rounded-md border-0 bg-secondary/70 px-2 py-1 text-left text-[11px] font-medium text-foreground outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring",
  tagPill: "rounded-full bg-secondary px-1.5 py-0.5 text-[10px] leading-3 text-muted-foreground",
  pixelGrid: "grid shrink-0 grid-cols-3 gap-[1.5px] rounded-[4px] bg-secondary p-[2px]",
  pixelHuman: "inline-block shrink-0 rounded-[4px] bg-foreground",
  arriveGlow: "pointer-events-none absolute inset-x-0 top-0 h-7",
  columnsGrid: "grid grid-cols-1 items-start gap-4 @[600px]/ar:grid-cols-3",
  lanesStage: "relative mx-auto flex w-full max-w-[760px] flex-col items-center pt-2",
  humanAnchor:
    "mt-3 @[600px]/ar:absolute @[600px]/ar:top-[50px] @[600px]/ar:right-1 @[600px]/ar:mt-0",
  queueHead:
    "mb-2 flex items-center justify-between px-0.5 text-[11px] font-medium text-muted-foreground",
  queueEmpty: "flex flex-1 items-center justify-center py-4 text-[11px] text-muted-foreground",
  meterFill: "h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none",
} as const;

const OWNED_ROUTER_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,title,subtitle,router,agents,requests,activeRequestId,surface,layout,selectedAgentId,defaultSelectedAgentId,onSelectedAgentChange,onReroute,onRequestSelect,labels,className".split(
    ",",
  ),
);

export const pickDataStateProps = (props: AgentRouterProps<unknown>) => ({
  error: props.error,
  onRetry: props.onRetry,
  loadingState: props.loadingState,
  emptyState: props.emptyState,
  errorState: props.errorState,
});

export const omitAgentRouterProps = (
  props: AgentRouterProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWNED_ROUTER_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"section">, "title">;
};
export type AgentRouterSurface = "clean" | "classic";
export type RouterLayout = "lanes" | "columns";
export type RouterRequestStatus = "new" | "routing" | "routed" | "escalated" | "done";
export type RouterChannel = "email" | "chat" | "ticket" | "call" | "slack";

export interface RouterTag {
  label: string;
  color?: string;
}

export interface RouterAgent {
  id: string;
  name: string;
  model?: string;
  role?: string;
  color?: string;
  human?: boolean;
  busy?: boolean;
  activeAction?: string;
  queueLimit?: number;
}

export interface RouterRequest {
  id: string;
  title: string;
  from: string;
  channel?: RouterChannel;
  status: RouterRequestStatus;
  summary?: string;
  body?: string;
  agentId?: string;
  confidence?: number;
  scores?: Readonly<Record<string, number>>;
  reason?: string;
  tags?: readonly RouterTag[];
  receivedAt?: string;
}

export interface AgentRouterData {
  title?: string;
  subtitle?: string;
  router: RouterAgent;
  agents: readonly RouterAgent[];
  requests: readonly RouterRequest[];
  activeRequestId?: string;
}

export interface AgentRouterLabels extends DataStateLabels {
  title: string;
  waitingSlot: string;
  waitingHint: string;
  humanLabel: string;
  queueTitle: string;
  emptyQueue: string;
  newStatus: string;
  routingStatus: string;
  routedStatus: string;
  escalatedStatus: string;
  doneStatus: string;
  routingAction: string;
  idleAction: string;
  clickToInspect: string;
  confidenceText: (pct: number) => string;
  queuedCount: (count: number) => string;
  lastDispatched: (title: string, target: string) => string;
  summaryRouting: (count: number) => string;
  summaryEscalated: (count: number) => string;
  summaryRouted: (count: number) => string;
  scoresHeading: string;
  reasonHeading: string;
  rerouteHint: string;
  currentTargetTag: string;
  closeDialog: string;
  regionLabel: string;
  clearFocus: string;
  reroutedAnnouncement: (title: string, target: string) => string;
  focusedAnnouncement: (name: string) => string;
  clearedFocusAnnouncement: string;
}

export interface AgentRouterBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  title?: string;
  subtitle?: string;
  router?: RouterAgent;
  agents?: readonly RouterAgent[];
  requests?: readonly RouterRequest[];
  activeRequestId?: string;
  surface?: AgentRouterSurface;
  layout?: RouterLayout;
  selectedAgentId?: string | null;
  defaultSelectedAgentId?: string | null;
  onSelectedAgentChange?: (agentId: string | null) => void;
  onReroute?: (requestId: string, targetAgentId: string, previousAgentId?: string) => void;
  onRequestSelect?: (request: RouterRequest) => void;
  labels?: Partial<AgentRouterLabels>;
}

export type AgentRouterProps<TSource = AgentRouterData> = AgentRouterBaseProps &
  DataSourceProps<AgentRouterData, TSource>;

export interface RouterMetrics {
  routing: number;
  escalated: number;
  routed: number;
}

export interface RouterRerouteOverride {
  targetId: string;
  fromAgentId: string | undefined;
  isHuman: boolean;
}

export interface RouterViewContext {
  surface: AgentRouterSurface;
  layout: RouterLayout;
  labels: AgentRouterLabels;
  reducedMotion: boolean;
}

export interface RouterHubSnapshot {
  isRouting: boolean;
  status: RouterRequestStatus;
  pct: number;
  color: string;
  action: string;
  dispatchLine: string;
}

export interface RouterPixelMarkProps {
  id: string;
  color: string;
  human?: boolean;
  busy?: boolean;
  size?: number;
  reducedMotion?: boolean;
}

export interface MeterBarProps {
  label: string;
  pct: number;
  color: string;
}

export interface AgentIdentityProps {
  agent: RouterAgent;
  color: string;
  busy: boolean;
  reducedMotion: boolean;
}

export interface IncomingRequestCardProps {
  request?: RouterRequest;
  ctx: RouterViewContext;
  onSelect: (request: RouterRequest) => void;
}

export interface RouterHubCardProps {
  router: RouterAgent;
  topo: TopologyComputed;
  ctx: RouterViewContext;
}

export interface QueueTicketItemProps {
  request: RouterRequest;
  ctx: RouterViewContext;
  onSelect: (request: RouterRequest) => void;
}

export interface LaneQueuePanelProps {
  queue: readonly RouterRequest[];
  ctx: RouterViewContext;
  onSelect: (request: RouterRequest) => void;
}

export interface SpecialistLaneColumnProps {
  agent: RouterAgent;
  color: string;
  queue: readonly RouterRequest[];
  focused: boolean;
  dimmed: boolean;
  receiving: boolean;
  ctx: RouterViewContext;
  onToggleFocus: (agentId: string) => void;
  onSelectRequest: (request: RouterRequest) => void;
}

export interface TopologyComputed {
  incoming?: RouterRequest;
  latest?: RouterRequest;
  byAgent: Record<string, RouterRequest[]>;
  humanQueue: RouterRequest[];
  humanId: string;
  targetName?: string;
  gridCls: string;
}

export interface SummaryBarProps {
  title: string;
  subtitle?: string;
  metrics: RouterMetrics;
  focusedName?: string;
  labels: AgentRouterLabels;
  onClearFocus: () => void;
}

export interface HumanBranchProps {
  humanAgent?: RouterAgent;
  humanQueue: readonly RouterRequest[];
  focused: boolean;
  dimmed: boolean;
  ctx: RouterViewContext;
  onToggleFocus: (id: string) => void;
  onSelectRequest: (req: RouterRequest) => void;
}

export interface ScoreCandidate {
  agent: RouterAgent;
  color: string;
  pct: number;
  current: boolean;
}

export interface DialogHeadProps {
  request: RouterRequest;
  titleId: string;
  labels: AgentRouterLabels;
  onClose: () => void;
}

export interface ScoreRowListProps {
  requestId: string;
  candidates: readonly ScoreCandidate[];
  labels: AgentRouterLabels;
  onReroute: (requestId: string, targetAgentId: string) => void;
}

export interface AgentRouterDialogProps {
  request: RouterRequest;
  targets: readonly RouterAgent[];
  labels: AgentRouterLabels;
  onReroute: (requestId: string, targetAgentId: string) => void;
  onClose: () => void;
}

export interface RouterStageProps {
  data: AgentRouterData;
  specialists: readonly RouterAgent[];
  humanAgent?: RouterAgent;
  topo: TopologyComputed;
  ctx: RouterViewContext;
  selectedId: string | null;
  onToggleFocus: (agentId: string) => void;
  onSelectRequest: (req: RouterRequest) => void;
}
const pickDefined = <T,>(first: T | undefined, fallback: T | undefined): T | undefined =>
  first !== undefined ? first : fallback;

const resolveAgentRouterData = (
  direct: Partial<AgentRouterData>,
  adapted: AgentRouterData | undefined,
): AgentRouterData | undefined => {
  const router = pickDefined(direct.router, adapted?.router);
  if (!router) return undefined;
  return {
    title: pickDefined(direct.title, adapted?.title),
    subtitle: pickDefined(direct.subtitle, adapted?.subtitle),
    router,
    agents: pickDefined(direct.agents, adapted?.agents) ?? [],
    requests: pickDefined(direct.requests, adapted?.requests) ?? [],
    activeRequestId: pickDefined(direct.activeRequestId, adapted?.activeRequestId),
  };
};

const splitRouterAgents = (agents: readonly RouterAgent[]) => {
  const specialists: RouterAgent[] = [];
  let humanAgent: RouterAgent | undefined;
  for (const agent of agents) {
    if (agent.human && !humanAgent) humanAgent = agent;
    else if (!agent.human) specialists.push(agent);
  }
  return { specialists, humanAgent };
};

const resolveAgentColor = (agent: RouterAgent | undefined, index: number): string => {
  if (!agent) return AR_COLORS.blue;
  if (agent.color) return agent.color;
  if (agent.human) return AR_COLORS.amber;
  return AR_PALETTE[index % AR_PALETTE.length] ?? AR_COLORS.blue;
};

const formatRouterPct = (score?: number): number => {
  if (typeof score !== "number" || !Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score <= 1 ? score * 100 : score)));
};

const statusLabelOf = (status: RouterRequestStatus, labels: AgentRouterLabels): string => {
  if (status === "new") return labels.newStatus;
  if (status === "routing") return labels.routingStatus;
  if (status === "escalated") return labels.escalatedStatus;
  return status === "done" ? labels.doneStatus : labels.routedStatus;
};

const applyRerouteOverrides = (
  requests: readonly RouterRequest[],
  overrides: Readonly<Record<string, RouterRerouteOverride>>,
): readonly RouterRequest[] =>
  requests.map((req) => {
    const patch = Object.hasOwn(overrides, req.id) ? overrides[req.id] : undefined;
    if (!patch || patch.fromAgentId !== req.agentId) return req;
    const score =
      req.scores && Object.hasOwn(req.scores, patch.targetId)
        ? req.scores[patch.targetId]
        : req.confidence;
    return {
      ...req,
      agentId: patch.targetId,
      status: patch.isHuman ? "escalated" : "routed",
      confidence: score,
    };
  });

const countRouterMetrics = (requests: readonly RouterRequest[]): RouterMetrics => {
  let routing = 0;
  let escalated = 0;
  let routed = 0;
  for (const req of requests) {
    if (req.status === "new" || req.status === "routing") routing += 1;
    else if (req.status === "escalated") escalated += 1;
    else routed += 1;
  }
  return { routing, escalated, routed };
};

const selectIncomingRequest = (
  requests: readonly RouterRequest[],
  activeRequestId?: string,
): RouterRequest | undefined => {
  if (activeRequestId) {
    const exact = requests.find(
      (r) => r.id === activeRequestId && (r.status === "new" || r.status === "routing"),
    );
    if (exact) return exact;
  }
  return requests.find((r) => r.status === "routing") ?? requests.find((r) => r.status === "new");
};

const selectLatestDispatched = (
  requests: readonly RouterRequest[],
  activeRequestId?: string,
): RouterRequest | undefined => {
  if (activeRequestId) {
    const exact = requests.find(
      (r) => r.id === activeRequestId && (r.status === "routed" || r.status === "escalated"),
    );
    if (exact) return exact;
  }
  return requests.find((r) => r.status === "routed" || r.status === "escalated");
};

const resolveDispatchText = (
  latest: RouterRequest | undefined,
  targetName: string | undefined,
  labels: AgentRouterLabels,
): string => {
  if (latest && targetName) return labels.lastDispatched(latest.title, targetName);
  return labels.idleAction;
};

const buildHubSnapshot = (
  router: RouterAgent,
  incoming: RouterRequest | undefined,
  latest: RouterRequest | undefined,
  latestTargetName: string | undefined,
  labels: AgentRouterLabels,
): RouterHubSnapshot => {
  const isRouting = Boolean(incoming && incoming.status === "routing");
  const current = incoming ?? latest;
  const defaultAction = isRouting ? labels.routingAction : labels.idleAction;
  return {
    isRouting,
    status: current ? current.status : "routed",
    pct: formatRouterPct(current ? current.confidence : 0.94),
    color: router.color ?? AR_COLORS.blue,
    action: router.activeAction ?? defaultAction,
    dispatchLine: resolveDispatchText(latest, latestTargetName, labels),
  };
};

const groupQueuesByAgent = (
  requests: readonly RouterRequest[],
  specialists: readonly RouterAgent[],
  humanAgent?: RouterAgent,
) => {
  const byAgent: Record<string, RouterRequest[]> = Object.create(null);
  for (const agent of specialists) byAgent[agent.id] = [];
  const humanQueue: RouterRequest[] = [];
  for (const req of requests) {
    if (req.status === "new" || req.status === "routing") continue;
    if (req.status === "escalated" || (humanAgent && req.agentId === humanAgent.id)) {
      humanQueue.push(req);
    } else if (req.agentId && Object.hasOwn(byAgent, req.agentId)) {
      byAgent[req.agentId]!.push(req);
    }
  }
  return { byAgent, humanQueue };
};

const computeTopology = (
  data: AgentRouterData,
  requests: readonly RouterRequest[],
  specialists: readonly RouterAgent[],
  humanAgent: RouterAgent | undefined,
  labels: AgentRouterLabels,
): TopologyComputed => {
  const incoming = selectIncomingRequest(requests, data.activeRequestId);
  const latest = selectLatestDispatched(requests, data.activeRequestId);
  const { byAgent, humanQueue } = groupQueuesByAgent(requests, specialists, humanAgent);
  const matched = latest ? data.agents.find((a) => a.id === latest.agentId) : undefined;
  const cols = Math.min(4, Math.max(1, specialists.length));
  return {
    incoming,
    latest,
    byAgent,
    humanQueue,
    humanId: humanAgent ? humanAgent.id : "human",
    targetName: latest ? (matched ? matched.name : labels.humanLabel) : undefined,
    gridCls: AR_LANE_GRID[cols] ?? AR_LANE_GRID[3]!,
  };
};

const deriveRouterModel = (
  resolved: AgentRouterData | undefined,
  overrides: Readonly<Record<string, RouterRerouteOverride>>,
  labels: AgentRouterLabels,
) => {
  const requests = resolved ? applyRerouteOverrides(resolved.requests, overrides) : [];
  const { specialists, humanAgent } = splitRouterAgents(resolved?.agents ?? []);
  const targets = humanAgent ? [...specialists, humanAgent] : specialists;
  const topo = resolved
    ? computeTopology(resolved, requests, specialists, humanAgent, labels)
    : undefined;
  return {
    requests,
    specialists,
    humanAgent,
    targets,
    topo,
    metrics: countRouterMetrics(requests),
  };
};

const hashRouterSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const buildRouterPixelGrid = (id: string): readonly boolean[] => {
  const seed = hashRouterSeed(id || "router");
  const cells = Array.from({ length: 9 }, () => false);
  for (let row = 0; row < 3; row += 1) {
    const edge = Boolean((seed >>> (row * 2)) & 1);
    cells[row * 3] = edge;
    cells[row * 3 + 2] = edge;
    cells[row * 3 + 1] = Boolean((seed >>> (row * 2 + 1)) & 1);
  }
  cells[4] = true;
  if (cells.filter(Boolean).length < 4) {
    cells[0] = true;
    cells[2] = true;
    cells[7] = true;
  }
  return cells;
};

const buildLaneAria = (
  agent: RouterAgent,
  count: number,
  focused: boolean,
  labels: AgentRouterLabels,
): string =>
  `${agent.name}，${labels.queuedCount(count)}，${focused ? "已聚焦，再次点击取消" : "点击聚焦该智能体"}`;

const buildRequestAria = (req: RouterRequest, labels: AgentRouterLabels): string =>
  `${req.title}，来自 ${req.from}，${statusLabelOf(req.status, labels)}，置信度 ${formatRouterPct(req.confidence)}%。${labels.clickToInspect}`;

const nextLaneIndex = (key: string, idx: number, len: number): number | null => {
  if (key === "ArrowRight" || key === "ArrowDown") return (idx + 1) % len;
  if (key === "ArrowLeft" || key === "ArrowUp") return (idx - 1 + len) % len;
  if (key === "Home") return 0;
  return key === "End" ? len - 1 : null;
};

const attachLaneKeyboard = (
  node: HTMLElement,
  canClearFocus: boolean,
  onClearFocus: () => void,
): (() => void) => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && canClearFocus) {
      event.preventDefault();
      onClearFocus();
      return;
    }
    const buttons = Array.from(
      node.querySelectorAll<HTMLButtonElement>('[data-ar-lane-btn="true"]'),
    );
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (idx < 0) return;
    const next = nextLaneIndex(event.key, idx, buttons.length);
    if (next === null) return;
    event.preventDefault();
    buttons[next]?.focus();
  };
  node.addEventListener("keydown", onKeyDown);
  return () => node.removeEventListener("keydown", onKeyDown);
};
interface ChannelGlyphProps {
  channel?: RouterChannel;
}

function ChannelGlyph({ channel }: ChannelGlyphProps) {
  const cls = "shrink-0 text-muted-foreground";
  if (channel === "email") return <Mail aria-hidden="true" size={12} className={cls} />;
  if (channel === "chat") return <MessageSquare aria-hidden="true" size={12} className={cls} />;
  if (channel === "call") return <Phone aria-hidden="true" size={12} className={cls} />;
  if (channel === "slack") return <Hash aria-hidden="true" size={12} className={cls} />;
  return <Ticket aria-hidden="true" size={12} className={cls} />;
}

interface LaneRingProps {
  busy: boolean;
  color: string;
  reducedMotion: boolean;
}

function LaneRing({ busy, color, reducedMotion }: LaneRingProps) {
  if (!busy) {
    return (
      <span
        aria-hidden="true"
        className="size-4 shrink-0 rounded-full border-[1.5px] border-dashed border-border-strong"
      />
    );
  }
  return (
    <svg aria-hidden="true" width={16} height={16} viewBox="0 0 16 16" className="shrink-0">
      <circle cx={8} cy={8} r={6} fill="none" stroke="var(--ui-border)" strokeWidth={1.75} />
      <circle
        data-slot={reducedMotion ? undefined : "ar-lane-spin"}
        cx={8}
        cy={8}
        r={6}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeDasharray="14 26"
      />
    </svg>
  );
}

interface AgentRouterWiresProps {
  specialists: readonly RouterAgent[];
  topo: TopologyComputed;
  focusedAgentId: string | null;
  reducedMotion: boolean;
}

const CANVAS_W = 760;
const CENTER_X = 380;
const INCOMING_BOTTOM_Y = 132;
const HUB_TOP_Y = 184;
const HUB_MID_Y = 250;
const HUB_RIGHT_X = 492;
const HUB_BOTTOM_Y = 316;
const BUS_MID_Y = 348;
const LANE_TOP_Y = 382;
const LANE_GAP = 16;

const laneCenterX = (index: number, count: number): number => {
  if (count <= 1) return CENTER_X;
  const colW = (CANVAS_W - (count - 1) * LANE_GAP) / count;
  return index * (colW + LANE_GAP) + colW / 2;
};

const buildOrthogonalPath = (x1: number, y1: number, x2: number, y2: number): string => {
  if (Math.abs(x1 - x2) < 2) return `M ${x1} ${y1} V ${y2}`;
  const dir = x2 > x1 ? 1 : -1;
  const r = Math.min(8, Math.abs(x2 - x1) / 2);
  return `M ${x1} ${y1} V ${BUS_MID_Y - r} Q ${x1} ${BUS_MID_Y} ${x1 + dir * r} ${BUS_MID_Y} H ${x2 - dir * r} Q ${x2} ${BUS_MID_Y} ${x2} ${BUS_MID_Y + r} V ${y2}`;
};

interface WirePortProps {
  cx: number;
  cy: number;
  stroke: string;
}

function WirePort({ cx, cy, stroke }: WirePortProps) {
  return <circle cx={cx} cy={cy} r={3} fill="var(--ui-card)" stroke={stroke} strokeWidth={1.75} />;
}

interface WirePathProps {
  d: string;
  color: string;
  active: boolean;
  dimmed: boolean;
  reducedMotion: boolean;
  maskId?: string;
}

function WirePath({ d, color, active, dimmed, reducedMotion, maskId }: WirePathProps) {
  const stroke = active ? color : "var(--ui-border-strong)";
  return (
    <g
      mask={maskId ? `url(#${maskId})` : undefined}
      className={cn("transition-opacity duration-200", dimmed && "opacity-20")}
    >
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {active && !reducedMotion ? (
        <path
          data-slot="ar-beam"
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </g>
  );
}

interface EscalationDefsProps {
  gradId: string;
  maskId: string;
}

function EscalationDefs({ gradId, maskId }: EscalationDefsProps) {
  return (
    <defs>
      <linearGradient
        id={gradId}
        gradientUnits="userSpaceOnUse"
        x1={HUB_RIGHT_X}
        y1={HUB_MID_Y}
        x2={CANVAS_W - 14}
        y2={HUB_MID_Y}
      >
        <stop offset="0%" stopColor="white" stopOpacity={1} />
        <stop offset="68%" stopColor="white" stopOpacity={0.95} />
        <stop offset="100%" stopColor="white" stopOpacity={0} />
      </linearGradient>
      <mask id={maskId} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse">
        <rect
          x={HUB_RIGHT_X}
          y={HUB_MID_Y - 12}
          width={CANVAS_W - HUB_RIGHT_X}
          height={24}
          fill={`url(#${gradId})`}
        />
      </mask>
    </defs>
  );
}

interface TrunkWiresProps {
  maskId: string;
  topActive: boolean;
  escActive: boolean;
  escDimmed: boolean;
  reducedMotion: boolean;
}

function TrunkWires({ maskId, topActive, escActive, escDimmed, reducedMotion }: TrunkWiresProps) {
  return (
    <>
      <WirePath
        d={`M ${CENTER_X} ${INCOMING_BOTTOM_Y} V ${HUB_TOP_Y}`}
        color={AR_COLORS.blue}
        active={topActive}
        dimmed={false}
        reducedMotion={reducedMotion}
      />
      <WirePort cx={CENTER_X} cy={INCOMING_BOTTOM_Y} stroke={AR_COLORS.blue} />
      <WirePort cx={CENTER_X} cy={HUB_TOP_Y} stroke={AR_COLORS.blue} />
      <WirePath
        d={`M ${HUB_RIGHT_X} ${HUB_MID_Y} H ${CANVAS_W - 14}`}
        color={AR_COLORS.amber}
        active={escActive}
        dimmed={escDimmed}
        reducedMotion={reducedMotion}
        maskId={maskId}
      />
      <WirePort
        cx={HUB_RIGHT_X}
        cy={HUB_MID_Y}
        stroke={escActive ? AR_COLORS.amber : AR_COLORS.blue}
      />
    </>
  );
}

interface SpecialistBranchesProps {
  specialists: readonly RouterAgent[];
  dispatchedStatus?: RouterRequestStatus;
  dispatchedAgentId?: string;
  focusedAgentId: string | null;
  reducedMotion: boolean;
}

function SpecialistBranches(props: SpecialistBranchesProps) {
  const { specialists, dispatchedStatus, dispatchedAgentId, focusedAgentId, reducedMotion } = props;
  return (
    <>
      {specialists.map((agent, index) => {
        const cx = laneCenterX(index, specialists.length);
        const color = resolveAgentColor(agent, index);
        const active = dispatchedStatus === "routed" && dispatchedAgentId === agent.id;
        const dimmed = Boolean(focusedAgentId && focusedAgentId !== agent.id);
        return (
          <g key={agent.id}>
            <WirePath
              d={buildOrthogonalPath(CENTER_X, HUB_BOTTOM_Y, cx, LANE_TOP_Y)}
              color={color}
              active={active}
              dimmed={dimmed}
              reducedMotion={reducedMotion}
            />
            <WirePort cx={cx} cy={LANE_TOP_Y} stroke={active ? color : AR_COLORS.blue} />
          </g>
        );
      })}
      <WirePort cx={CENTER_X} cy={HUB_BOTTOM_Y} stroke={AR_COLORS.blue} />
    </>
  );
}

function AgentRouterWires({
  specialists,
  topo,
  focusedAgentId,
  reducedMotion,
}: AgentRouterWiresProps) {
  const uid = useId();
  const safeUid = uid.replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `${safeUid}-esc-grad`;
  const maskId = `${safeUid}-esc-mask`;
  return (
    <svg
      aria-hidden="true"
      data-slot="ar-wires"
      viewBox="0 0 760 620"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 hidden h-[620px] w-full overflow-visible @[600px]/ar:block"
    >
      <EscalationDefs gradId={gradId} maskId={maskId} />
      <TrunkWires
        maskId={maskId}
        topActive={topo.incoming?.status === "routing"}
        escActive={topo.latest?.status === "escalated"}
        escDimmed={Boolean(focusedAgentId && focusedAgentId !== topo.humanId)}
        reducedMotion={reducedMotion}
      />
      <SpecialistBranches
        specialists={specialists}
        dispatchedStatus={topo.latest?.status}
        dispatchedAgentId={topo.latest?.agentId}
        focusedAgentId={focusedAgentId}
        reducedMotion={reducedMotion}
      />
    </svg>
  );
}
function RouterPixelMark(p: RouterPixelMarkProps) {
  const { id, color, human = false, busy = false, size = 18, reducedMotion = false } = p;
  const box = { width: size, height: size };
  if (human) {
    return (
      <span
        aria-hidden="true"
        data-slot="ar-pixel-human"
        style={box}
        className={AR_CLS.pixelHuman}
      />
    );
  }
  const live = busy && !reducedMotion;
  return (
    <span aria-hidden="true" data-slot="ar-pixel-mark" style={box} className={AR_CLS.pixelGrid}>
      {buildRouterPixelGrid(id).map((lit, i) => {
        const delay = lit && live ? `${(i % 5) * 180}ms` : undefined;
        return (
          <span
            key={i}
            data-slot={lit && live ? "ar-pixel-busy" : undefined}
            style={{ backgroundColor: lit ? color : "transparent", animationDelay: delay }}
            className="rounded-[1px]"
          />
        );
      })}
    </span>
  );
}

function MeterBar({ label, pct, color }: MeterBarProps) {
  return (
    <div className="flex w-full flex-col gap-1">
      <div className="flex items-center justify-between text-[10px] leading-3 text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums">{pct}%</span>
      </div>
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div style={{ width: `${pct}%`, backgroundColor: color }} className={AR_CLS.meterFill} />
      </div>
    </div>
  );
}

function AgentIdentity({ agent, color, busy, reducedMotion }: AgentIdentityProps) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <RouterPixelMark id={agent.id} color={color} busy={busy} reducedMotion={reducedMotion} />
      <div className="min-w-0">
        <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
          {agent.name}
        </div>
        {agent.model ? (
          <div className="truncate text-[10px] leading-3 text-muted-foreground">{agent.model}</div>
        ) : null}
      </div>
    </div>
  );
}

function IncomingRequestCard({ request, ctx, onSelect }: IncomingRequestCardProps) {
  const emptySize = ctx.layout === "lanes" ? "h-[124px] w-[224px]" : "min-h-[124px] w-full";
  if (!request) {
    return (
      <div data-slot="ar-incoming-empty" className={cn(arEmptySlotClass(ctx.surface), emptySize)}>
        <Inbox aria-hidden="true" size={16} className="mb-1 text-muted-foreground" />
        <span className="text-xs font-medium text-foreground">{ctx.labels.waitingSlot}</span>
        <span className="mt-0.5 text-[11px] text-muted-foreground">{ctx.labels.waitingHint}</span>
      </div>
    );
  }
  const copy = request.summary ?? request.body ?? ctx.labels.clickToInspect;
  return (
    <button
      type="button"
      data-slot="ar-incoming-card"
      aria-label={buildRequestAria(request, ctx.labels)}
      onClick={() => onSelect(request)}
      className={arIncomingCardClass(ctx.surface, ctx.layout)}
    >
      <div className="flex w-full items-center justify-between gap-1.5">
        <span className="inline-flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
          <ChannelGlyph channel={request.channel} />
          <span className="truncate">{request.from}</span>
        </span>
        <span className={arStatusPillClass(request.status)}>
          {statusLabelOf(request.status, ctx.labels)}
        </span>
      </div>
      <span className="mt-1.5 line-clamp-1 text-[13px] leading-4 font-semibold text-foreground">
        {request.title}
      </span>
      <span className="mt-1 line-clamp-2 text-[11px] leading-4 text-muted-foreground">{copy}</span>
      <span className="mt-auto pt-1 text-[10px] leading-3 text-muted-foreground">
        {ctx.labels.clickToInspect}
      </span>
    </button>
  );
}

function RouterHubCard({ router, topo, ctx }: RouterHubCardProps) {
  const snap = buildHubSnapshot(router, topo.incoming, topo.latest, topo.targetName, ctx.labels);
  const glow = snap.isRouting ? arGlowGradient(snap.color) : undefined;
  const shimmer = snap.isRouting && !ctx.reducedMotion ? "ar-shimmer-text" : undefined;
  return (
    <div
      data-slot="ar-hub-card"
      data-routing={snap.isRouting ? "true" : "false"}
      className={arHubCardClass(ctx.surface, ctx.layout)}
    >
      {glow ? (
        <span
          aria-hidden="true"
          data-slot="ar-arrive-glow"
          style={{ backgroundImage: glow }}
          className={AR_CLS.arriveGlow}
        />
      ) : null}
      <div className="flex items-center justify-between gap-2">
        <AgentIdentity
          agent={router}
          color={snap.color}
          busy={snap.isRouting}
          reducedMotion={ctx.reducedMotion}
        />
        <span className={arStatusPillClass(snap.status)}>
          {statusLabelOf(snap.status, ctx.labels)}
        </span>
      </div>
      <div
        data-slot={shimmer}
        className="truncate text-[11px] leading-4 font-medium text-muted-foreground"
      >
        {snap.action}
      </div>
      <MeterBar label={ctx.labels.confidenceText(snap.pct)} pct={snap.pct} color={snap.color} />
      <div className="truncate text-[10px] leading-3 text-muted-foreground">
        {snap.dispatchLine}
      </div>
    </div>
  );
}

function QueueTicketItem({ request, ctx, onSelect }: QueueTicketItemProps) {
  const tags = request.tags?.slice(0, 3) ?? [];
  return (
    <button
      type="button"
      data-slot="ar-queue-card"
      data-request-id={request.id}
      aria-label={buildRequestAria(request, ctx.labels)}
      onClick={() => onSelect(request)}
      className={arQueueCardClass(ctx.surface)}
    >
      <div className="flex w-full items-start justify-between gap-1.5">
        <span className="line-clamp-1 text-xs leading-4 font-medium text-foreground">
          {request.title}
        </span>
        <span className="shrink-0 text-[10px] leading-4 font-medium text-muted-foreground tabular-nums">
          {formatRouterPct(request.confidence)}%
        </span>
      </div>
      <span className="inline-flex items-center gap-1 text-[11px] leading-4 text-muted-foreground">
        <ChannelGlyph channel={request.channel} />
        <span className="truncate">{request.from}</span>
      </span>
      {tags.length > 0 ? (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {tags.map((t) => (
            <span key={t.label} className={AR_CLS.tagPill}>
              {t.label}
            </span>
          ))}
        </div>
      ) : null}
    </button>
  );
}

function LaneQueuePanel({ queue, ctx, onSelect }: LaneQueuePanelProps) {
  const items = queue.map((req) => (
    <QueueTicketItem key={req.id} request={req} ctx={ctx} onSelect={onSelect} />
  ));
  return (
    <div data-slot="ar-queue-shell" className={arQueueShellClass(ctx.surface)}>
      <div className={AR_CLS.queueHead}>
        <span>{ctx.labels.queueTitle}</span>
        <span className="tabular-nums">{queue.length}</span>
      </div>
      {queue.length > 0 ? (
        <div className="flex flex-col gap-1.5 pb-3">{items}</div>
      ) : (
        <div className={AR_CLS.queueEmpty}>{ctx.labels.emptyQueue}</div>
      )}
      <div aria-hidden="true" className={AR_CLS.queueFade} />
    </div>
  );
}

function SpecialistLaneColumn(p: SpecialistLaneColumnProps) {
  const { agent, color, queue, focused, dimmed, receiving, ctx } = p;
  const loadPct = Math.min(100, Math.round((queue.length / (agent.queueLimit || 5)) * 100));
  const busy = Boolean(agent.busy || receiving);
  const glow = receiving ? arGlowGradient(color) : undefined;
  return (
    <div
      data-slot="ar-lane"
      data-agent-id={agent.id}
      data-focused={focused ? "true" : "false"}
      data-dimmed={dimmed ? "true" : "false"}
      className={arLaneWrapClass(dimmed)}
    >
      <button
        type="button"
        data-slot="ar-lane-card"
        data-ar-lane-btn="true"
        aria-pressed={focused}
        aria-label={buildLaneAria(agent, queue.length, focused, ctx.labels)}
        onClick={() => p.onToggleFocus(agent.id)}
        className={arLaneBtnClass(ctx.surface, focused)}
      >
        {glow ? (
          <span
            aria-hidden="true"
            data-slot="ar-arrive-glow"
            style={{ backgroundImage: glow }}
            className={AR_CLS.arriveGlow}
          />
        ) : null}
        <div className="flex w-full items-center justify-between gap-2">
          <AgentIdentity
            agent={agent}
            color={color}
            busy={busy}
            reducedMotion={ctx.reducedMotion}
          />
          <LaneRing busy={busy} color={color} reducedMotion={ctx.reducedMotion} />
        </div>
        <MeterBar label={ctx.labels.queuedCount(queue.length)} pct={loadPct} color={color} />
      </button>
      <LaneQueuePanel queue={queue} ctx={ctx} onSelect={p.onSelectRequest} />
    </div>
  );
}
function RouterSummaryBar(p: SummaryBarProps) {
  return (
    <div
      data-slot="ar-summary-bar"
      className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3"
    >
      <div className="min-w-0">
        <h3 className="m-0 truncate text-sm leading-5 font-semibold text-foreground">{p.title}</h3>
        {p.subtitle ? (
          <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">{p.subtitle}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium tabular-nums">
        <span className="rounded-full bg-info-soft px-2 py-0.5 text-info">
          {p.labels.summaryRouting(p.metrics.routing)}
        </span>
        <span className="rounded-full bg-warning-soft px-2 py-0.5 text-warning">
          {p.labels.summaryEscalated(p.metrics.escalated)}
        </span>
        <span className="rounded-full bg-success-soft px-2 py-0.5 text-success">
          {p.labels.summaryRouted(p.metrics.routed)}
        </span>
        {p.focusedName ? (
          <button type="button" onClick={p.onClearFocus} className={AR_CLS.clearBtn}>
            {p.labels.clearFocus}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function HumanBranch(p: HumanBranchProps) {
  const id = p.humanAgent?.id ?? "human";
  const name = p.humanAgent?.name ?? p.ctx.labels.humanLabel;
  return (
    <div
      data-slot="ar-human-branch"
      className={cn(
        "z-1 flex flex-col items-end gap-1.5 transition-opacity duration-200",
        p.dimmed && "opacity-35",
      )}
    >
      <button
        type="button"
        data-slot="ar-human-pill"
        aria-pressed={p.focused}
        onClick={() => p.onToggleFocus(id)}
        className={arHumanPillClass(p.ctx.surface, p.focused)}
      >
        <RouterPixelMark id={id} color={AR_COLORS.amber} human size={14} />
        <span>{name}</span>
        <span className="rounded-full bg-warning-soft px-1.5 py-0.5 text-[10px] leading-3 font-semibold text-warning tabular-nums">
          {p.humanQueue.length}
        </span>
      </button>
      {p.focused && p.humanQueue.length > 0 ? (
        <div className="flex w-[192px] flex-col gap-1 rounded-xl border border-border bg-popover p-2 shadow-md">
          {p.humanQueue.map((req) => (
            <button
              key={req.id}
              type="button"
              onClick={() => p.onSelectRequest(req)}
              className={AR_CLS.humanItem}
            >
              {req.title}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function handleDialogKeys(
  event: ReactKeyboardEvent<HTMLDialogElement>,
  dialog: HTMLDialogElement | null,
  onClose: () => void,
) {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    onClose();
    return;
  }
  if (event.key !== "Tab" || !dialog) return;
  const items = Array.from(
    dialog.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
  );
  if (items.length === 0) return;
  const first = items[0]!;
  const last = items[items.length - 1]!;
  if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function useRouterDialogDismiss(
  dialogRef: RefObject<HTMLDialogElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    dialogRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!dialogRef.current?.contains(event.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [dialogRef, onClose]);
}

const buildCandidates = (
  request: RouterRequest,
  targets: readonly RouterAgent[],
): readonly ScoreCandidate[] => {
  const out: ScoreCandidate[] = [];
  for (let index = 0; index < targets.length; index += 1) {
    const agent = targets[index]!;
    const raw =
      request.scores && Object.hasOwn(request.scores, agent.id)
        ? request.scores[agent.id]
        : request.agentId === agent.id
          ? request.confidence
          : 0.12;
    const current =
      request.agentId === agent.id || (Boolean(agent.human) && request.status === "escalated");
    const item: ScoreCandidate = {
      agent,
      color: resolveAgentColor(agent, index),
      pct: formatRouterPct(raw),
      current,
    };
    const pos = out.findIndex((c) => item.pct > c.pct);
    out.splice(pos < 0 ? out.length : pos, 0, item);
  }
  return out;
};

function DialogHead({ request, titleId, labels, onClose }: DialogHeadProps) {
  return (
    <>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <ChannelGlyph channel={request.channel} />
          <span className="truncate">{request.from}</span>
          <span className={arStatusPillClass(request.status)}>
            {statusLabelOf(request.status, labels)}
          </span>
        </span>
        <button
          type="button"
          aria-label={labels.closeDialog}
          onClick={onClose}
          className={AR_CLS.closeBtn}
        >
          <X aria-hidden="true" size={14} />
        </button>
      </div>
      <h2 id={titleId} className="m-0 text-sm leading-5 font-semibold text-foreground">
        {request.title}
      </h2>
      {request.body || request.summary ? (
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {request.body ?? request.summary}
        </p>
      ) : null}
    </>
  );
}

function ScoreRowList({ requestId, candidates, labels, onReroute }: ScoreRowListProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-[11px] font-medium text-muted-foreground">{labels.scoresHeading}</div>
      {candidates.map(({ agent, color, pct, current }) => (
        <button
          key={agent.id}
          type="button"
          data-slot="ar-score-option"
          data-target-id={agent.id}
          aria-pressed={current}
          onClick={() => onReroute(requestId, agent.id)}
          className={cn(AR_CLS.scoreRow, current && AR_CLS.scoreRowActive)}
        >
          <RouterPixelMark id={agent.id} color={color} human={agent.human} size={16} />
          <span className="min-w-0 flex-1 truncate font-medium text-foreground">{agent.name}</span>
          {current ? (
            <span className="rounded-full bg-info-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-info">
              {labels.currentTargetTag}
            </span>
          ) : null}
          <span className="h-[3px] w-[56px] shrink-0 overflow-hidden rounded-full bg-border">
            <span
              style={{ width: `${pct}%`, backgroundColor: color }}
              className="block h-full rounded-full"
            />
          </span>
          <span className="w-8 shrink-0 text-right text-[11px] font-medium text-muted-foreground tabular-nums">
            {pct}%
          </span>
        </button>
      ))}
    </div>
  );
}

function AgentRouterDialog({
  request,
  targets,
  labels,
  onReroute,
  onClose,
}: AgentRouterDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  useRouterDialogDismiss(dialogRef, onClose);
  const candidates = useMemo(() => buildCandidates(request, targets), [request, targets]);
  return (
    <div data-slot="ar-dialog-backdrop" className={AR_CLS.dialogBackdrop}>
      <dialog
        open
        ref={dialogRef}
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby={titleId}
        data-slot="ar-dialog"
        onKeyDown={(e) => handleDialogKeys(e, dialogRef.current, onClose)}
        className={AR_CLS.dialogCard}
      >
        <DialogHead request={request} titleId={titleId} labels={labels} onClose={onClose} />
        <ScoreRowList
          requestId={request.id}
          candidates={candidates}
          labels={labels}
          onReroute={onReroute}
        />
        {request.reason ? (
          <div className="rounded-lg bg-secondary/60 px-3 py-2 text-xs leading-relaxed">
            <div className="mb-0.5 text-[11px] font-medium text-foreground">
              {labels.reasonHeading}
            </div>
            <p className="m-0 text-muted-foreground">{request.reason}</p>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
function renderStageParts(p: RouterStageProps) {
  const { data, specialists, humanAgent, topo, ctx, selectedId } = p;
  return {
    incoming: (
      <IncomingRequestCard request={topo.incoming} ctx={ctx} onSelect={p.onSelectRequest} />
    ),
    hub: <RouterHubCard router={data.router} topo={topo} ctx={ctx} />,
    human: (
      <HumanBranch
        humanAgent={humanAgent}
        humanQueue={topo.humanQueue}
        focused={selectedId === topo.humanId}
        dimmed={Boolean(selectedId && selectedId !== topo.humanId)}
        ctx={ctx}
        onToggleFocus={p.onToggleFocus}
        onSelectRequest={p.onSelectRequest}
      />
    ),
    lanes: specialists.map((agent, i) => (
      <SpecialistLaneColumn
        key={agent.id}
        agent={agent}
        color={resolveAgentColor(agent, i)}
        queue={topo.byAgent[agent.id] ?? []}
        focused={selectedId === agent.id}
        dimmed={Boolean(selectedId && selectedId !== agent.id)}
        receiving={topo.latest?.status === "routed" && topo.latest.agentId === agent.id}
        ctx={ctx}
        onToggleFocus={p.onToggleFocus}
        onSelectRequest={p.onSelectRequest}
      />
    )),
  };
}

function RouterStage(p: RouterStageProps) {
  const parts = renderStageParts(p);
  if (p.ctx.layout === "columns") {
    return (
      <div data-slot="ar-columns" className={AR_CLS.columnsGrid}>
        <div className="flex flex-col gap-3">{parts.incoming}</div>
        <div className="flex flex-col gap-3">
          {parts.hub}
          {parts.human}
        </div>
        <div className="flex flex-col gap-3">{parts.lanes}</div>
      </div>
    );
  }
  return (
    <div data-slot="ar-lanes-stage" className={AR_CLS.lanesStage}>
      <AgentRouterWires
        specialists={p.specialists}
        topo={p.topo}
        focusedAgentId={p.selectedId}
        reducedMotion={p.ctx.reducedMotion}
      />
      {parts.incoming}
      <div className="relative mt-[52px] flex w-full items-center justify-center">
        {parts.hub}
        <div className={AR_CLS.humanAnchor}>{parts.human}</div>
      </div>
      <div className={cn("mt-[66px] grid w-full gap-4", p.topo.gridCls)}>{parts.lanes}</div>
    </div>
  );
}

function useRouterSelection<TSource>(
  props: AgentRouterProps<TSource>,
  targets: readonly { id: string; name: string }[],
  labels: AgentRouterLabels,
  announce: (text: string) => void,
) {
  const { selectedAgentId, defaultSelectedAgentId, onSelectedAgentChange } = props;
  const [internal, setInternal] = useState<string | null>(defaultSelectedAgentId ?? null);
  const controlled = selectedAgentId !== undefined;
  const selectedId = controlled ? selectedAgentId : internal;
  const setSelection = useCallback(
    (next: string | null) => {
      if (!controlled) setInternal(next);
      onSelectedAgentChange?.(next);
    },
    [controlled, onSelectedAgentChange],
  );
  const toggleFocus = useCallback(
    (id: string) => {
      const next = selectedId === id ? null : id;
      setSelection(next);
      const name = targets.find((a) => a.id === next)?.name ?? labels.humanLabel;
      announce(next ? labels.focusedAnnouncement(name) : labels.clearedFocusAnnouncement);
    },
    [selectedId, setSelection, targets, labels, announce],
  );
  const clearFocus = useCallback(() => {
    setSelection(null);
    announce(labels.clearedFocusAnnouncement);
  }, [setSelection, labels, announce]);
  return { selectedId, toggleFocus, clearFocus };
}

function useRouterViewContext<TSource>(props: AgentRouterProps<TSource>): RouterViewContext {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo<AgentRouterLabels>(
    () => ({ ...DEFAULT_AGENT_ROUTER_LABELS, ...props.labels }),
    [props.labels],
  );
  const surface = props.surface ?? "clean";
  const layout = props.layout ?? "lanes";
  return useMemo(
    () => ({ surface, layout, labels, reducedMotion }),
    [surface, layout, labels, reducedMotion],
  );
}

function useRouterController<TSource>(props: AgentRouterProps<TSource>, ctx: RouterViewContext) {
  const { onReroute, onRequestSelect } = props;
  const { labels } = ctx;
  const adapted = useAdaptedData<AgentRouterData, TSource>(props);
  const resolved = resolveAgentRouterData(props, adapted);
  const [overrides, setOverrides] = useState<Record<string, RouterRerouteOverride>>({});
  const [dialogId, setDialogId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const m = useMemo(
    () => deriveRouterModel(resolved, overrides, labels),
    [resolved, overrides, labels],
  );
  const sel = useRouterSelection(props, m.targets, labels, setAnnouncement);

  const reroute = useCallback(
    (requestId: string, targetId: string) => {
      const origin = resolved?.requests.find((r) => r.id === requestId);
      const cur = m.requests.find((r) => r.id === requestId);
      const target = m.targets.find((a) => a.id === targetId);
      const patch = { targetId, fromAgentId: origin?.agentId, isHuman: Boolean(target?.human) };
      setOverrides((prev) => ({ ...prev, [requestId]: patch }));
      onReroute?.(requestId, targetId, cur?.agentId);
      if (cur && target) setAnnouncement(labels.reroutedAnnouncement(cur.title, target.name));
      setDialogId(null);
    },
    [resolved, m.requests, m.targets, onReroute, labels],
  );
  const selectRequest = useCallback(
    (req: RouterRequest) => {
      setDialogId(req.id);
      onRequestSelect?.(req);
    },
    [onRequestSelect],
  );
  const dialogRequest = dialogId ? m.requests.find((r) => r.id === dialogId) : undefined;
  const closeDialog = useCallback(() => setDialogId(null), []);
  const status = resolveDataStatus(props.status, !resolved);
  return {
    ...m,
    ...sel,
    ctx,
    resolved,
    status,
    dialogRequest,
    announcement,
    selectRequest,
    reroute,
    closeDialog,
  };
}

interface RouterBodyProps {
  ctrl: ReturnType<typeof useRouterController>;
}

function RouterBody({ ctrl }: RouterBodyProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canClear = Boolean(ctrl.selectedId && !ctrl.dialogRequest);
  useEffect(() => {
    if (!hostRef.current) return;
    return attachLaneKeyboard(hostRef.current, canClear, ctrl.clearFocus);
  }, [canClear, ctrl.clearFocus]);
  if (!ctrl.resolved || !ctrl.topo) return null;
  const focusedName = ctrl.targets.find((a) => a.id === ctrl.selectedId)?.name;
  return (
    <div ref={hostRef}>
      <RouterSummaryBar
        title={ctrl.resolved.title ?? ctrl.ctx.labels.title}
        subtitle={ctrl.resolved.subtitle}
        metrics={ctrl.metrics}
        focusedName={focusedName}
        labels={ctrl.ctx.labels}
        onClearFocus={ctrl.clearFocus}
      />
      <RouterStage
        {...ctrl}
        data={ctrl.resolved}
        topo={ctrl.topo}
        onToggleFocus={ctrl.toggleFocus}
        onSelectRequest={ctrl.selectRequest}
      />
    </div>
  );
}

export function AgentRouter<TSource = AgentRouterData>(props: AgentRouterProps<TSource>) {
  const ctx = useRouterViewContext(props);
  const ctrl = useRouterController(props, ctx);
  const { surface, layout, labels } = ctx;
  const raw = props as AgentRouterProps<unknown>;
  const dlg = ctrl.dialogRequest;
  return (
    <section
      aria-label={labels.regionLabel}
      data-slot="agent-router"
      data-surface={surface}
      data-layout={layout}
      data-status={ctrl.status}
      aria-busy={ctrl.status === "loading" || undefined}
      className={arRootClass(surface, props.className)}
      {...omitAgentRouterProps(raw)}
    >
      <style>{AGENT_ROUTER_CSS}</style>
      <DataState
        status={ctrl.status}
        labels={labels}
        skeletonRows={4}
        className={arStateWrapClass(surface)}
        {...pickDataStateProps(raw)}
      >
        <RouterBody ctrl={ctrl} />
      </DataState>
      {dlg ? (
        <AgentRouterDialog
          request={dlg}
          targets={ctrl.targets}
          labels={labels}
          onReroute={ctrl.reroute}
          onClose={ctrl.closeDialog}
        />
      ) : null}
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {ctrl.announcement}
      </p>
    </section>
  );
}
