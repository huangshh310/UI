import type {
  AgentRouterData,
  AgentRouterLabels,
  RouterAgent,
  RouterHubSnapshot,
  RouterMetrics,
  RouterRequest,
  RouterRequestStatus,
  RouterRerouteOverride,
  TopologyComputed,
} from "./agent-router.types.js";
import { AR_COLORS, AR_LANE_GRID, AR_PALETTE } from "./agent-router.variants.js";

const pickDefined = <T>(first: T | undefined, fallback: T | undefined): T | undefined =>
  first !== undefined ? first : fallback;

export const resolveAgentRouterData = (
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

export const splitRouterAgents = (agents: readonly RouterAgent[]) => {
  const specialists: RouterAgent[] = [];
  let humanAgent: RouterAgent | undefined;
  for (const agent of agents) {
    if (agent.human && !humanAgent) humanAgent = agent;
    else if (!agent.human) specialists.push(agent);
  }
  return { specialists, humanAgent };
};

export const resolveAgentColor = (agent: RouterAgent | undefined, index: number): string => {
  if (!agent) return AR_COLORS.blue;
  if (agent.color) return agent.color;
  if (agent.human) return AR_COLORS.amber;
  return AR_PALETTE[index % AR_PALETTE.length] ?? AR_COLORS.blue;
};

export const formatRouterPct = (score?: number): number => {
  if (typeof score !== "number" || !Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score <= 1 ? score * 100 : score)));
};

export const statusLabelOf = (status: RouterRequestStatus, labels: AgentRouterLabels): string => {
  if (status === "new") return labels.newStatus;
  if (status === "routing") return labels.routingStatus;
  if (status === "escalated") return labels.escalatedStatus;
  return status === "done" ? labels.doneStatus : labels.routedStatus;
};

export const applyRerouteOverrides = (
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

export const countRouterMetrics = (requests: readonly RouterRequest[]): RouterMetrics => {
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

export const selectIncomingRequest = (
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

export const selectLatestDispatched = (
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

export const buildHubSnapshot = (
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

export const groupQueuesByAgent = (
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

export const computeTopology = (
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

export const deriveRouterModel = (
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

export const buildRouterPixelGrid = (id: string): readonly boolean[] => {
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

export const buildLaneAria = (
  agent: RouterAgent,
  count: number,
  focused: boolean,
  labels: AgentRouterLabels,
): string =>
  `${agent.name}，${labels.queuedCount(count)}，${focused ? "已聚焦，再次点击取消" : "点击聚焦该智能体"}`;

export const buildRequestAria = (req: RouterRequest, labels: AgentRouterLabels): string =>
  `${req.title}，来自 ${req.from}，${statusLabelOf(req.status, labels)}，置信度 ${formatRouterPct(req.confidence)}%。${labels.clickToInspect}`;

const nextLaneIndex = (key: string, idx: number, len: number): number | null => {
  if (key === "ArrowRight" || key === "ArrowDown") return (idx + 1) % len;
  if (key === "ArrowLeft" || key === "ArrowUp") return (idx - 1 + len) % len;
  if (key === "Home") return 0;
  return key === "End" ? len - 1 : null;
};

export const attachLaneKeyboard = (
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
