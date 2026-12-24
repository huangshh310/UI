import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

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
