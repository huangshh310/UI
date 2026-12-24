import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { FleetAction, FleetStatus } from "../agent-fleet/index.js";
import type {
  MissionControlAgent,
  MissionControlEvent,
  MissionControlEventKind,
  MissionControlLabels,
  MissionCounts,
  MissionFilter,
  MissionInboxItem,
  RecapCurveResult,
  RecapKindTotals,
} from "./mission-control.types.js";

export type {
  MissionCounts,
  MissionInboxItem,
  RecapCurveResult,
  RecapDotPoint,
  RecapKindTotals,
} from "./mission-control.types.js";

export const RECAP_SAMPLES = 320;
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

export function flattenMissionAgents(
  agents: readonly MissionControlAgent[],
): MissionControlAgent[] {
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

export function countMissionAgents(agents: readonly MissionControlAgent[]): MissionCounts {
  const counts: MissionCounts = { all: 0, running: 0, waiting: 0, failed: 0 };
  for (const agent of flattenMissionAgents(agents)) {
    counts.all += 1;
    if (agent.status === "running") counts.running += 1;
    if (agent.status === "waiting" || agent.status === "failed") counts.waiting += 1;
    if (agent.status === "failed") counts.failed += 1;
  }
  return counts;
}

export function matchesMissionFilter(status: FleetStatus, filter: MissionFilter): boolean {
  if (filter === "all") return true;
  if (filter === "running") return status === "running";
  if (filter === "waiting") return status === "waiting" || status === "failed";
  return status === "failed";
}

export function filterMissionAgents(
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

export function filterMissionEvents(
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

export function findOwnerLeadId(
  agents: readonly MissionControlAgent[],
  targetId: string,
): string | null {
  for (const lead of agents) {
    if (containsAgentId(lead, targetId)) return lead.id;
  }
  return null;
}

export function buildInboxItems(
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

export function applyAgentAction(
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

export function syncEventsAfterAction(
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

export function formatClockHHMM(ms: number): string {
  const date = new Date(ms);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function formatElapsedWait(ms: number): string {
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

export function buildRecapCurve(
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

export function countEventKinds(events: readonly MissionControlEvent[]): RecapKindTotals {
  const totals: RecapKindTotals = { done: 0, needs: 0, failed: 0 };
  for (const event of events) totals[event.kind] += 1;
  return totals;
}

export function resolveInboxMeta(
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
