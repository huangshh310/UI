import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentOverlapMapLabels,
  OverlapConflict,
  OverlapPerson,
  OverlapSeverity,
  OverlapSide,
} from "./agent-overlap-map.types.js";

export interface OverlapAgentNode {
  key: string;
  person: OverlapPerson;
  firstName: string;
  agentName: string;
  harness?: string;
  conflictIds: string[];
  hue: number;
}

export interface NormalizedConflict {
  id: string;
  label: string;
  title: string;
  severity: OverlapSeverity;
  agentKeys: string[];
}

export interface OverlapModel {
  agents: Map<string, OverlapAgentNode>;
  left: OverlapAgentNode[];
  right: OverlapAgentNode[];
  allAgents: OverlapAgentNode[];
  conflicts: NormalizedConflict[];
  inSync: OverlapPerson[];
}

const AGENT_HUES = [278, 224, 342, 260, 162, 54, 206, 194, 238, 320];
const SEVERITY_RANK: Record<OverlapSeverity, number> = { high: 0, medium: 1, low: 2 };

const numberFormat = new Intl.NumberFormat();

export const DEFAULT_AGENT_OVERLAP_MAP_LABELS: AgentOverlapMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体冲突图谱",
  severityHigh: "需决策",
  severityMedium: "需关注",
  severityLow: "轻微",
  noConflicts: "当前无重叠冲突 — 所有智能体均保持同步",
  inSyncSummary: (names) => `${names} 已同步`,
  agentConflictsSr: (personName, count) => `（${personName}，${count} 项冲突）`,
  conflictSr: (severity, title) => `（${severity}：${title}）`,
};

export function severityLabel(
  severity: OverlapSeverity,
  labels: AgentOverlapMapLabels = DEFAULT_AGENT_OVERLAP_MAP_LABELS,
): string {
  return {
    high: labels.severityHigh,
    medium: labels.severityMedium,
    low: labels.severityLow,
  }[severity];
}

export function formatOverlapCount(value: number, formatValue?: (value: number) => string): string {
  return formatValue ? formatValue(value) : numberFormat.format(value);
}

function sortedBy<T>(items: readonly T[], compare: (a: T, b: T) => number): T[] {
  const out = [...items];
  for (let i = 1; i < out.length; i += 1) {
    const cur = out[i]!;
    let j = i - 1;
    while (j >= 0 && compare(out[j]!, cur) > 0) {
      out[j + 1] = out[j]!;
      j -= 1;
    }
    out[j + 1] = cur;
  }
  return out;
}

export function extractFirstName(name: string): string {
  const parts = name.trim().split(/\s+/);
  for (const part of parts) {
    if (/\p{L}/u.test(part)) return part;
  }
  return parts[0] ?? name;
}

export function agentNodeKey(personId: string, agentName: string): string {
  return `${personId}::${agentName}`;
}

function normalizeSides(
  sides: readonly OverlapSide[],
  peopleMap: Map<string, OverlapPerson>,
  agents: Map<string, OverlapAgentNode>,
  conflictId: string,
): string[] {
  const keys: string[] = [];
  const seen = new Set<string>();
  for (const side of sides) {
    const person = peopleMap.get(side.personId);
    if (!person) continue;
    const key = agentNodeKey(side.personId, side.agentName);
    if (seen.has(key)) continue;
    seen.add(key);
    keys.push(key);
    const existing = agents.get(key);
    if (existing) {
      existing.conflictIds.push(conflictId);
      if (!existing.harness && side.harness) existing.harness = side.harness;
    } else {
      agents.set(key, {
        key,
        person,
        firstName: extractFirstName(person.name),
        agentName: side.agentName,
        harness: side.harness,
        conflictIds: [conflictId],
        hue: AGENT_HUES[agents.size % AGENT_HUES.length]!,
      });
    }
  }
  return keys;
}

function linkPeers(peers: Map<string, Set<string>>, keys: readonly string[]) {
  for (const a of keys) {
    const bucket = peers.get(a) ?? new Set<string>();
    peers.set(a, bucket);
    for (const b of keys) {
      if (a !== b) bucket.add(b);
    }
  }
}

function buildPeerMap(conflicts: readonly NormalizedConflict[]): Map<string, Set<string>> {
  const peers = new Map<string, Set<string>>();
  for (const c of conflicts) {
    linkPeers(peers, c.agentKeys);
  }
  return peers;
}

function sideBalance(peers: Set<string> | undefined, sideOf: Map<string, "L" | "R">): number {
  let balance = 0;
  if (!peers) return balance;
  for (const p of peers) {
    const s = sideOf.get(p);
    if (s === "L") balance += 1;
    if (s === "R") balance -= 1;
  }
  return balance;
}

function partitionAgents(
  nodes: readonly OverlapAgentNode[],
  conflicts: readonly NormalizedConflict[],
): { left: OverlapAgentNode[]; right: OverlapAgentNode[] } {
  const left: OverlapAgentNode[] = [];
  const right: OverlapAgentNode[] = [];
  const sideOf = new Map<string, "L" | "R">();
  const targetLeft = Math.ceil(nodes.length / 2);
  const targetRight = nodes.length - targetLeft;
  const peers = buildPeerMap(conflicts);
  const ranked = sortedBy(nodes, (a, b) => b.conflictIds.length - a.conflictIds.length);
  for (const node of ranked) {
    const balance = sideBalance(peers.get(node.key), sideOf);
    const putLeft = left.length < targetLeft && (right.length >= targetRight || balance <= 0);
    if (putLeft) {
      left.push(node);
      sideOf.set(node.key, "L");
    } else {
      right.push(node);
      sideOf.set(node.key, "R");
    }
  }
  return { left, right };
}

function averagePos(ids: readonly string[], pos: Map<string, number>, fallback: number): number {
  let sum = 0;
  let count = 0;
  for (const id of ids) {
    const p = pos.get(id);
    if (p !== undefined) {
      sum += p;
      count += 1;
    }
  }
  return count > 0 ? sum / count : fallback;
}

function orderColumns(
  left: readonly OverlapAgentNode[],
  right: readonly OverlapAgentNode[],
  conflicts: readonly NormalizedConflict[],
): { left: OverlapAgentNode[]; right: OverlapAgentNode[]; conflicts: NormalizedConflict[] } {
  let curLeft = [...left];
  let curRight = [...right];
  let curConflicts = sortedBy(
    conflicts,
    (a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity],
  );
  for (let pass = 0; pass < 2; pass += 1) {
    const cPos = new Map(
      curConflicts.map((c, i) => [c.id, i / Math.max(1, curConflicts.length - 1)]),
    );
    curLeft = sortedBy(
      curLeft,
      (a, b) => averagePos(a.conflictIds, cPos, 0.5) - averagePos(b.conflictIds, cPos, 0.5),
    );
    curRight = sortedBy(
      curRight,
      (a, b) => averagePos(a.conflictIds, cPos, 0.5) - averagePos(b.conflictIds, cPos, 0.5),
    );
    const aPos = new Map<string, number>();
    curLeft.forEach((a, i) => aPos.set(a.key, i / Math.max(1, curLeft.length - 1)));
    curRight.forEach((a, i) => aPos.set(a.key, i / Math.max(1, curRight.length - 1)));
    curConflicts = sortedBy(curConflicts, (a, b) => {
      const diff = averagePos(a.agentKeys, aPos, 0.5) - averagePos(b.agentKeys, aPos, 0.5);
      return Math.abs(diff) > 0.08 ? diff : SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
    });
  }
  return { left: curLeft, right: curRight, conflicts: curConflicts };
}

export function buildOverlapModel(
  people: readonly OverlapPerson[],
  rawConflicts: readonly OverlapConflict[],
): OverlapModel {
  const peopleMap = new Map<string, OverlapPerson>();
  for (const p of people) {
    if (!peopleMap.has(p.id)) peopleMap.set(p.id, p);
  }
  const agents = new Map<string, OverlapAgentNode>();
  const validConflicts: NormalizedConflict[] = [];
  const seenConflict = new Set<string>();
  for (const c of rawConflicts) {
    if (seenConflict.has(c.id)) continue;
    const agentKeys = normalizeSides(c.sides, peopleMap, agents, c.id);
    if (agentKeys.length === 0) continue;
    seenConflict.add(c.id);
    validConflicts.push({
      id: c.id,
      label: c.label,
      title: c.title,
      severity: c.severity,
      agentKeys,
    });
  }
  const activePeople = new Set<string>();
  for (const node of agents.values()) activePeople.add(node.person.id);
  const inSync = [...peopleMap.values()].filter((p) => !activePeople.has(p.id));
  const split = partitionAgents([...agents.values()], validConflicts);
  const ordered = orderColumns(split.left, split.right, validConflicts);
  return {
    agents,
    left: ordered.left,
    right: ordered.right,
    allAgents: [...ordered.left, ...ordered.right],
    conflicts: ordered.conflicts,
    inSync,
  };
}
