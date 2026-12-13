import type { OrgAgentStatus, OrgEscalation, OrgNode } from "./agent-org-chart.types.js";

export interface ResolvedEscalation {
  escalation: OrgEscalation;
  from: OrgNode;
  to: OrgNode;
}

export interface OrgMeta {
  node: OrgNode;
  depth: number;
  posInSet: number;
  setSize: number;
  parentId?: string;
  children: string[];
  directPeople: OrgNode[];
  ownedAgents: OrgNode[];
  owner?: OrgNode;
  effectiveStatus?: OrgAgentStatus;
  escalations: ResolvedEscalation[];
  leafSpan: number;
}

export interface OrgModel {
  roots: string[];
  order: string[];
  levels: string[][];
  byId: Map<string, OrgMeta>;
  escalations: ResolvedEscalation[];
  escalationEdges: Set<string>;
  peopleCount: number;
  agentCount: number;
  workingCount: number;
  waitingCount: number;
  treeMinWidth: number;
}

const HUES = [242, 286, 168, 344, 152, 54, 212] as const;

export function orgAgentColor(node: OrgNode, index: number): string {
  if (node.color) return node.color;
  const hue = HUES[index % HUES.length] ?? 242;
  return `oklch(from var(--ui-info, var(--primary)) l c ${hue})`;
}

export function orgStatusLabel(status?: OrgAgentStatus): string {
  if (status === "waiting") return "待确认";
  if (status === "idle") return "空闲";
  return "工作中";
}

function nearestPerson(id: string | undefined, map: Map<string, OrgNode>): OrgNode | undefined {
  const seen = new Set<string>();
  let cur = id;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const node = map.get(cur);
    if (!node) return undefined;
    if (node.kind === "person") return node;
    cur = node.parent;
  }
  return undefined;
}

function collectOwnedAgents(
  id: string,
  childrenMap: Map<string, string[]>,
  map: Map<string, OrgNode>,
): OrgNode[] {
  const result: OrgNode[] = [];
  const init = childrenMap.get(id) ?? [];
  const stack: string[] = [];
  for (let i = init.length - 1; i >= 0; i -= 1) stack.push(init[i]!);
  const seen = new Set<string>();
  while (stack.length > 0) {
    const cid = stack.pop();
    if (!cid || seen.has(cid)) continue;
    seen.add(cid);
    const child = map.get(cid);
    if (!child || child.kind !== "agent") continue;
    result.push(child);
    const sub = childrenMap.get(cid) ?? [];
    for (let i = sub.length - 1; i >= 0; i -= 1) stack.push(sub[i]!);
  }
  return result;
}

function traceEscalationEdges(
  fromId: string,
  toId: string,
  map: Map<string, OrgNode>,
  edges: Set<string>,
) {
  let cur: string | undefined = fromId;
  const guard = new Set<string>();
  while (cur && cur !== toId && !guard.has(cur)) {
    guard.add(cur);
    const parent: string | undefined = map.get(cur)?.parent;
    if (!parent) break;
    edges.add(`${parent}>${cur}`);
    cur = parent;
  }
}

function resolveEscalations(escalations: OrgEscalation[] | undefined, map: Map<string, OrgNode>) {
  const list: ResolvedEscalation[] = [];
  const edges = new Set<string>();
  const byTarget = new Map<string, ResolvedEscalation[]>();
  const waiting = new Set<string>();

  for (const esc of escalations ?? []) {
    const from = map.get(esc.from);
    const to = from
      ? ((esc.to ? map.get(esc.to) : undefined) ?? nearestPerson(from.parent, map))
      : undefined;
    if (!from || !to) continue;
    const resolved: ResolvedEscalation = { escalation: esc, from, to };
    list.push(resolved);
    waiting.add(from.id);
    const bucket = byTarget.get(to.id) ?? [];
    bucket.push(resolved);
    byTarget.set(to.id, bucket);
    traceEscalationEdges(from.id, to.id, map, edges);
  }
  return { list, edges, byTarget, waiting };
}

function indexNodes(nodes: OrgNode[]) {
  const map = new Map<string, OrgNode>();
  const valid: OrgNode[] = [];
  for (const n of nodes) {
    if (!n.id || map.has(n.id)) continue;
    map.set(n.id, n);
    valid.push(n);
  }
  const childrenMap = new Map<string, string[]>();
  const roots: string[] = [];
  for (const n of valid) {
    if (n.parent && n.parent !== n.id && map.has(n.parent)) {
      const list = childrenMap.get(n.parent) ?? [];
      list.push(n.id);
      childrenMap.set(n.parent, list);
    } else {
      roots.push(n.id);
    }
  }
  return { map, valid, childrenMap, roots };
}

function countOrgSummary(valid: OrgNode[], byId: Map<string, OrgMeta>) {
  let peopleCount = 0;
  let agentCount = 0;
  let workingCount = 0;
  for (const n of valid) {
    if (n.kind === "person") peopleCount += 1;
    else {
      agentCount += 1;
      if (byId.get(n.id)?.effectiveStatus === "working") workingCount += 1;
    }
  }
  return { peopleCount, agentCount, workingCount };
}

function createMeta(
  node: OrgNode,
  depth: number,
  posInSet: number,
  setSize: number,
  parentId: string | undefined,
  kids: string[],
  map: Map<string, OrgNode>,
  childrenMap: Map<string, string[]>,
  esc: ReturnType<typeof resolveEscalations>,
): OrgMeta {
  const effectiveStatus =
    node.kind === "agent"
      ? esc.waiting.has(node.id)
        ? "waiting"
        : (node.status ?? "working")
      : undefined;
  return {
    node,
    depth,
    posInSet,
    setSize,
    parentId,
    children: kids,
    directPeople: kids.map((k) => map.get(k)!).filter((k) => k.kind === "person"),
    ownedAgents: collectOwnedAgents(node.id, childrenMap, map),
    owner: node.kind === "agent" ? nearestPerson(parentId, map) : undefined,
    effectiveStatus,
    escalations: esc.byTarget.get(node.id) ?? [],
    leafSpan: 1,
  };
}

export function buildOrgModel(nodes: OrgNode[], escalations?: OrgEscalation[]): OrgModel {
  const { map, valid, childrenMap, roots } = indexNodes(nodes);
  const esc = resolveEscalations(escalations, map);
  const byId = new Map<string, OrgMeta>();
  const order: string[] = [];
  const levels: string[][] = [];
  const visited = new Set<string>();

  function walk(
    id: string,
    depth: number,
    posInSet: number,
    setSize: number,
    parentId?: string,
  ): number {
    if (visited.has(id)) return 1;
    visited.add(id);
    const node = map.get(id)!;
    const kids = (childrenMap.get(id) ?? []).filter((k) => !visited.has(k));
    order.push(id);
    (levels[depth] ??= []).push(id);
    const meta = createMeta(node, depth, posInSet, setSize, parentId, kids, map, childrenMap, esc);
    byId.set(id, meta);
    const span = kids.reduce(
      (acc, kid, i) => acc + walk(kid, depth + 1, i + 1, kids.length, id),
      0,
    );
    meta.leafSpan = Math.max(1, span);
    return meta.leafSpan;
  }

  const totalSpan = roots.reduce((acc, rid, i) => acc + walk(rid, 0, i + 1, roots.length), 0);
  const counts = countOrgSummary(valid, byId);
  return {
    roots,
    order,
    levels,
    byId,
    escalations: esc.list,
    escalationEdges: esc.edges,
    ...counts,
    waitingCount: esc.list.length,
    treeMinWidth: Math.max(1, totalSpan) * 212,
  };
}

export function chainToRoot(id: string | null, byId: Map<string, OrgMeta>): Set<string> {
  const set = new Set<string>();
  let cur = id ?? undefined;
  while (cur && !set.has(cur)) {
    set.add(cur);
    cur = byId.get(cur)?.parentId;
  }
  return set;
}

function nextListFocus(
  key: string,
  currentId: string,
  meta: OrgMeta,
  order: string[],
): string | null {
  const idx = order.indexOf(currentId);
  if (key === "ArrowUp") return order[Math.max(0, idx - 1)] ?? null;
  if (key === "ArrowDown") return order[Math.min(order.length - 1, idx + 1)] ?? null;
  if (key === "ArrowLeft") return meta.parentId ?? null;
  if (key === "ArrowRight") return meta.children[0] ?? null;
  return null;
}

function nextTreeFocus(
  key: string,
  currentId: string,
  meta: OrgMeta,
  levels: string[][],
): string | null {
  if (key === "ArrowUp") return meta.parentId ?? null;
  if (key === "ArrowDown") return meta.children[0] ?? null;
  const row = levels[meta.depth] ?? [];
  const col = row.indexOf(currentId);
  if (key === "ArrowLeft") return row[Math.max(0, col - 1)] ?? null;
  if (key === "ArrowRight") return row[Math.min(row.length - 1, col + 1)] ?? null;
  return null;
}

export function nextOrgFocus(
  key: string,
  currentId: string,
  model: OrgModel,
  listMode: boolean,
): string | null {
  const meta = model.byId.get(currentId);
  if (!meta) return null;
  if (key === "Home") return model.order[0] ?? null;
  if (key === "End") return model.order[model.order.length - 1] ?? null;
  return listMode
    ? nextListFocus(key, currentId, meta, model.order)
    : nextTreeFocus(key, currentId, meta, model.levels);
}
