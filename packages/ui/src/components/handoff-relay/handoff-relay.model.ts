import type { ReactNode } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  HandoffRelayLabels,
  RelayAgent,
  RelayAgentStatus,
  RelayAgentTone,
  RelayEndStatus,
  RelayEvent,
} from "./handoff-relay.types.js";

export interface RelayHandoffNote {
  peerName: string;
  text: string;
}

export interface RelayView {
  labels: HandoffRelayLabels;
  formatCost: (amount: number) => string;
  formatDuration: (ms: number) => string;
}

export interface RelayAgentSnapshot {
  agent: RelayAgent;
  index: number;
  total: number;
  tone: RelayAgentTone;
  status: RelayAgentStatus;
  handoffIn?: RelayHandoffNote;
  handoffOut?: RelayHandoffNote;
  heldMs: number | null;
  stepCount: number;
  cost: number;
  toolLogos: { logo: ReactNode; fill?: boolean }[];
  jumpToMs: number;
}

export interface RelaySnapshot {
  currentTime: number;
  totalDurationMs: number;
  visibleEvents: RelayEvent[];
  activeAgentId: string | undefined;
  activeAgent: RelayAgent | undefined;
  agentSnapshots: RelayAgentSnapshot[];
  agentById: Map<string, RelayAgentSnapshot>;
  totalCost: number;
  handoffCount: number;
  endStatus: RelayEndStatus | undefined;
  finished: boolean;
}

export const DEFAULT_HANDOFF_RELAY_LABELS: HandoffRelayLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "接力交接",
  railLabel: "智能体接力轨道",
  logLabel: "接力执行日志",
  status: { waiting: "等待中", working: "执行中", done: "已完成" },
  endStatus: { approved: "已批准", failed: "已失败" },
  agentOrder: (index, total) => `智能体 ${index} / ${total}`,
  closeCard: "关闭智能体详情",
  from: "来自",
  to: "移交",
  handoffToSr: "移交至",
  heldDuration: "持有耗时",
  stepCount: "执行步数",
  cost: "分摊费用",
  jumpTo: (time) => `跳转至 ${time}`,
  summary: (duration, count) => `耗时 ${duration} · ${count} 次交接`,
  pausedAt: (time) => `已暂停于 ${time}`,
  replay: "重播",
  restart: "重新开始",
  pause: "暂停",
  resume: "继续",
  announceHandoff: (agentId) => `任务已交接至 ${agentId}`,
  announceFinish: (status) => `接力运行${status === "failed" ? "已失败" : "已完成"}`,
};

const DEFAULT_TONES: RelayAgentTone[] = ["blue", "violet", "orange", "green", "rose"];

const FALLBACK_PATTERN: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, 2],
  [2, 1],
];

const PATTERN_BANK: readonly (readonly (readonly [number, number])[])[] = [
  [
    [0, 2],
    [1, 1],
    [1, 2],
    [2, 0],
    [2, 1],
    [2, 2],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 0],
    [2, 2],
  ],
  [
    [0, 0],
    [0, 2],
    [1, 0],
    [1, 2],
    [2, 0],
    [2, 1],
    [2, 2],
  ],
  [
    [0, 0],
    [0, 2],
    [1, 1],
    [2, 0],
    [2, 2],
  ],
  FALLBACK_PATTERN,
];

export function resolvePixelPattern(agentId: string): readonly (readonly [number, number])[] {
  let hash = 0;
  for (let i = 0; i < agentId.length; i++) {
    hash = (hash * 31 + agentId.charCodeAt(i)) >>> 0;
  }
  return PATTERN_BANK[hash % PATTERN_BANK.length] ?? FALLBACK_PATTERN;
}

export function formatRelaySeconds(ms: number): string {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`;
}

export function defaultFormatRelayCost(amount: number): string {
  if (amount <= 0) return "$0.00";
  if (amount < 0.01) return "<$0.01";
  return `$${amount.toFixed(2)}`;
}

interface AgentAccum {
  startAt: number | null;
  endAt: number | null;
  handoffIn?: RelayHandoffNote;
  handoffOut?: RelayHandoffNote;
  stepCount: number;
  cost: number;
  toolLogos: { logo: ReactNode; fill?: boolean }[];
}

function recordAgentStep(acc: AgentAccum | undefined, ev: RelayEvent) {
  if (!acc) return;
  if (acc.startAt === null) acc.startAt = ev.at;
  acc.stepCount += 1;
  acc.cost += ev.cost ?? 0;
  if (ev.logo && acc.toolLogos.length < 4) {
    acc.toolLogos.push({ logo: ev.logo, fill: ev.logoFill });
  }
}

function recordHandoff(
  accMap: Map<string, AgentAccum>,
  ev: RelayEvent,
  nameMap: Map<string, string>,
) {
  if (!ev.to) return;
  const fromAcc = accMap.get(ev.agent);
  if (fromAcc) {
    fromAcc.endAt = ev.at;
    fromAcc.handoffOut = { peerName: nameMap.get(ev.to) ?? ev.to, text: ev.text };
  }
  const toAcc = accMap.get(ev.to);
  if (toAcc) {
    if (toAcc.startAt === null) toAcc.startAt = ev.at;
    toAcc.handoffIn = { peerName: nameMap.get(ev.agent) ?? ev.agent, text: ev.text };
  }
}

function collectVisibleMetrics(
  agents: readonly RelayAgent[],
  visibleEvents: readonly RelayEvent[],
  nameMap: Map<string, string>,
) {
  const accMap = new Map<string, AgentAccum>(
    agents.map((ag) => [
      ag.id,
      { startAt: null, endAt: null, stepCount: 0, cost: 0, toolLogos: [] },
    ]),
  );
  if (agents[0]) accMap.get(agents[0].id)!.startAt = visibleEvents[0]?.at ?? 0;

  let activeAgentId = agents[0]?.id;
  let handoffCount = 0;
  let totalCost = 0;
  let endStatus: RelayEndStatus | undefined;

  for (const ev of visibleEvents) {
    const acc = accMap.get(ev.agent);
    recordAgentStep(acc, ev);
    totalCost += ev.cost ?? 0;
    if (ev.to) {
      handoffCount += 1;
      recordHandoff(accMap, ev, nameMap);
      activeAgentId = ev.to;
    }
    if (ev.end) {
      endStatus = ev.end;
      if (acc) acc.endAt = ev.at;
    }
  }

  return { accMap, activeAgentId, handoffCount, totalCost, endStatus };
}

function computeJumpTarget(
  agentId: string,
  index: number,
  allEvents: readonly RelayEvent[],
): number {
  if (index === 0) return allEvents[0]?.at ?? 0;
  const incoming = allEvents.find((ev) => ev.to === agentId);
  if (incoming) return incoming.at;
  return allEvents.find((ev) => ev.agent === agentId)?.at ?? 0;
}

function resolveAgentStatus(
  agentId: string,
  acc: AgentAccum,
  activeAgentId: string | undefined,
  finished: boolean,
): RelayAgentStatus {
  if (acc.startAt === null) return "waiting";
  if (finished) return "done";
  if (agentId === activeAgentId) return "working";
  return acc.endAt !== null ? "done" : "waiting";
}

function sortEventsByTime(events: readonly RelayEvent[]): RelayEvent[] {
  const list = [...events];
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 目标库为 ES2022，不含 Array#toSorted；此处已在副本上原地排序
  list.sort((a, b) => a.at - b.at);
  return list;
}

export function deriveRelaySnapshot(
  agents: readonly RelayAgent[],
  events: readonly RelayEvent[],
  currentTime: number,
): RelaySnapshot {
  const sortedEvents = sortEventsByTime(events);
  const totalDurationMs = sortedEvents[sortedEvents.length - 1]?.at ?? 0;
  const clampedTime = Math.max(0, Math.min(totalDurationMs, currentTime));
  const visibleEvents = sortedEvents.filter((ev) => ev.at <= clampedTime);
  const finished = sortedEvents.length > 0 && clampedTime >= totalDurationMs;
  const nameMap = new Map(agents.map((ag) => [ag.id, ag.name]));

  const metrics = collectVisibleMetrics(agents, visibleEvents, nameMap);
  const agentById = new Map<string, RelayAgentSnapshot>();
  const agentSnapshots = agents.map((agent, index) => {
    const acc = metrics.accMap.get(agent.id)!;
    const status = resolveAgentStatus(agent.id, acc, metrics.activeAgentId, finished);
    const heldMs =
      acc.startAt === null ? null : Math.max(0, (acc.endAt ?? clampedTime) - acc.startAt);
    const snap: RelayAgentSnapshot = {
      agent,
      index,
      total: agents.length,
      tone: agent.tone ?? DEFAULT_TONES[index % DEFAULT_TONES.length]!,
      status,
      handoffIn: acc.handoffIn,
      handoffOut: acc.handoffOut,
      heldMs,
      stepCount: acc.stepCount,
      cost: acc.cost,
      toolLogos: acc.toolLogos,
      jumpToMs: computeJumpTarget(agent.id, index, sortedEvents),
    };
    agentById.set(agent.id, snap);
    return snap;
  });

  return {
    currentTime: clampedTime,
    totalDurationMs,
    visibleEvents,
    activeAgentId: metrics.activeAgentId,
    activeAgent: metrics.activeAgentId ? agentById.get(metrics.activeAgentId)?.agent : undefined,
    agentSnapshots,
    agentById,
    totalCost: metrics.totalCost,
    handoffCount: metrics.handoffCount,
    endStatus: metrics.endStatus,
    finished,
  };
}
