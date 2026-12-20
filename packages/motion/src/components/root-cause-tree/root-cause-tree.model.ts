import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  CauseGate,
  CauseNode,
  CauseStatus,
  FailureRoot,
  RootCauseTreeLabels,
} from "./root-cause-tree.types.js";

export const DEFAULT_ROOT_CAUSE_LABELS: RootCauseTreeLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "根因定位",
  treeAriaLabel: (rootTitle) => `故障分析：${rootTitle}`,
  checking: "排查中",
  hideRuledOut: "隐藏已排除",
  filter: "筛选",
  summaryDesktop: (total, ruledOut) => `${total} 项假设 · 已排除 ${ruledOut} 项`,
  summaryCompact: (total, ruledOut) => `${ruledOut}/${total} 已排除`,
  rootCause: "根因",
  confirmed: "已确认",
  ruledOut: "已排除",
  open: "待排查",
  failure: "失败",
  locatedRootCause: "已定位根因",
  pendingLocation: "待定位",
  gateHint: (gate, count) => `，${gate === "and" ? "需同时满足" : "满足任意一项"}下方 ${count} 项`,
  copyEvidence: "复制证据内容",
  copiedEvidence: "已复制证据内容",
  copy: "复制",
  copied: "已复制",
  retryAction: "从此重试",
  fixAction: "立即修复",
  verdictResolved: (rootCount, ruledCount) =>
    `已定位 ${rootCount} 项根因，共排除 ${ruledCount} 项干扰假设。`,
  verdictPending: (total) => `共 ${total} 项假设待排查。`,
  verdictChecking: "正在验证该假设并采集诊断日志…",
  verdictOpen: "尚未执行该分支排查。",
  verdictDefault: "已记录排查结果。",
};

export interface ResolvedCause {
  node: CauseNode;
  id: string;
  parentId: string | null;
  depth: number;
  isRoot: boolean;
  isLeaf: boolean;
  gate: CauseGate;
  status: CauseStatus;
  lit: boolean;
  children: ResolvedCause[];
}

export interface WideNodeBox {
  item: ResolvedCause;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WideEdge {
  id: string;
  fromId: string;
  toId: string;
  path: string;
  lit: boolean;
  ruledOut: boolean;
  depth: number;
}

export interface GateMarker {
  id: string;
  gate: CauseGate;
  x: number;
  y: number;
  lit: boolean;
}

export interface WideLayout {
  width: number;
  height: number;
  nodes: WideNodeBox[];
  edges: WideEdge[];
  gates: GateMarker[];
}

export interface TreeSummary {
  root: ResolvedCause;
  byId: Map<string, ResolvedCause>;
  flat: ResolvedCause[];
  totalHypotheses: number;
  ruledOutCount: number;
  checkingCount: number;
  rootCauses: ResolvedCause[];
  defaultSelectedId: string;
}

export const CARD_HEIGHT = 86;
export const ROOT_WIDTH = 216;
const LEVEL_GAP = 42;
const COL_GAP = 14;

function isGateSatisfied(gate: CauseGate, children: ResolvedCause[]) {
  return gate === "and"
    ? children.every((c) => c.status === "confirmed")
    : children.some((c) => c.status === "confirmed");
}

function deriveStatus(node: CauseNode, children: ResolvedCause[]): CauseStatus {
  const base = node.status ?? "open";
  if (children.length === 0 || base === "ruled-out") return base;
  if (base === "confirmed" || isGateSatisfied(node.gate ?? "or", children)) return "confirmed";
  if (children.every((c) => c.status === "ruled-out")) return "ruled-out";
  if (base === "checking" || children.some((c) => c.status === "checking")) return "checking";
  return base;
}

function buildResolved(
  node: CauseNode,
  parentId: string | null,
  depth: number,
  hideRuledOut: boolean,
): ResolvedCause {
  const rawChildren = node.children ?? [];
  const visibleRaw = hideRuledOut
    ? rawChildren.filter((child) => child.status !== "ruled-out")
    : rawChildren;
  const children = visibleRaw.map((child) =>
    buildResolved(child, node.id, depth + 1, hideRuledOut),
  );
  const allResolved = rawChildren.map((child) => buildResolved(child, node.id, depth + 1, false));
  const status = deriveStatus(node, allResolved);
  return {
    node,
    id: node.id,
    parentId,
    depth,
    isRoot: parentId === null,
    isLeaf: rawChildren.length === 0,
    gate: node.gate ?? "or",
    status,
    lit: status === "confirmed",
    children,
  };
}

function collectStats(
  node: ResolvedCause,
  out: ResolvedCause[],
  allStats: { total: number; ruled: number; checking: number },
) {
  out.push(node);
  if (!node.isRoot) {
    allStats.total += 1;
    if (node.status === "ruled-out") allStats.ruled += 1;
    if (node.status === "checking") allStats.checking += 1;
  }
  for (const child of node.children) collectStats(child, out, allStats);
}

export function buildTreeSummary(failure: FailureRoot, hideRuledOut: boolean): TreeSummary {
  const fullRoot = buildResolved(failure, null, 0, false);
  const fullFlat: ResolvedCause[] = [];
  const counts = { total: 0, ruled: 0, checking: 0 };
  collectStats(fullRoot, fullFlat, counts);

  const root = hideRuledOut ? buildResolved(failure, null, 0, true) : fullRoot;
  const flat: ResolvedCause[] = [];
  collectStats(root, flat, { total: 0, ruled: 0, checking: 0 });

  const byId = new Map(flat.map((item) => [item.id, item]));
  const rootCauses = fullFlat.filter(
    (item) => !item.isRoot && item.isLeaf && item.status === "confirmed",
  );
  const activeChecking = fullFlat.find((item) => !item.isRoot && item.status === "checking");
  const defaultSelectedId = rootCauses[0]?.id ?? activeChecking?.id ?? root.id;
  return {
    root,
    byId,
    flat,
    totalHypotheses: counts.total,
    ruledOutCount: counts.ruled,
    checkingCount: counts.checking,
    rootCauses,
    defaultSelectedId,
  };
}

function leafWeight(node: ResolvedCause): number {
  if (node.children.length === 0) return 1;
  return node.children.reduce((acc, child) => acc + leafWeight(child), 0);
}

function placeSubtree(
  node: ResolvedCause,
  left: number,
  spanWidth: number,
  colUnit: number,
  boxes: WideNodeBox[],
) {
  const y = node.depth * (CARD_HEIGHT + LEVEL_GAP);
  const w = node.isRoot
    ? Math.min(spanWidth, ROOT_WIDTH)
    : Math.max(126, Math.min(colUnit, spanWidth));
  const x = left + (spanWidth - w) / 2;
  boxes.push({ item: node, x, y, w, h: CARD_HEIGHT });
  if (node.children.length === 0) return;

  const totalWeight = leafWeight(node);
  const usable = spanWidth - COL_GAP * (node.children.length - 1);
  let cursor = left;
  for (const child of node.children) {
    const childSpan = (usable * leafWeight(child)) / totalWeight;
    placeSubtree(child, cursor, childSpan, colUnit, boxes);
    cursor += childSpan + COL_GAP;
  }
}

function buildElbowPath(x1: number, y1: number, x2: number, y2: number, midY: number) {
  const dx = x2 - x1;
  if (Math.abs(dx) < 2) return `M ${x1} ${y1} L ${x2} ${y2}`;
  const r = Math.min(8, Math.abs(dx) / 2, Math.abs(midY - y1), Math.abs(y2 - midY));
  const sign = dx > 0 ? 1 : -1;
  return [
    `M ${x1} ${y1}`,
    `L ${x1} ${midY - r}`,
    `Q ${x1} ${midY} ${x1 + sign * r} ${midY}`,
    `L ${x2 - sign * r} ${midY}`,
    `Q ${x2} ${midY} ${x2} ${midY + r}`,
    `L ${x2} ${y2}`,
  ].join(" ");
}

export function computeWideLayout(root: ResolvedCause, width: number): WideLayout {
  const safeW = Math.max(520, width);
  const totalLeaves = Math.max(1, leafWeight(root));
  const colUnit = Math.min(204, (safeW - COL_GAP * (totalLeaves - 1)) / totalLeaves);
  const nodes: WideNodeBox[] = [];
  placeSubtree(root, 0, safeW, colUnit, nodes);

  const boxById = new Map(nodes.map((b) => [b.item.id, b]));
  const edges: WideEdge[] = [];
  const gates: GateMarker[] = [];
  for (const box of nodes) {
    if (box.item.children.length === 0) continue;
    const x1 = box.x + box.w / 2;
    const y1 = box.y + box.h;
    const midY = y1 + LEVEL_GAP * 0.56;
    gates.push({ id: box.item.id, gate: box.item.gate, x: x1, y: y1 + 14, lit: box.item.lit });
    for (const child of box.item.children) {
      const cBox = boxById.get(child.id);
      if (!cBox) continue;
      const x2 = cBox.x + cBox.w / 2;
      const y2 = cBox.y;
      const lit = box.item.lit && child.lit;
      edges.push({
        id: `${box.item.id}->${child.id}`,
        fromId: box.item.id,
        toId: child.id,
        path: lit ? buildElbowPath(x2, y2, x1, y1, midY) : buildElbowPath(x1, y1, x2, y2, midY),
        lit,
        ruledOut: child.status === "ruled-out",
        depth: child.depth,
      });
    }
  }
  const maxY = nodes.reduce((m, n) => Math.max(m, n.y + n.h), CARD_HEIGHT);
  return { width: safeW, height: maxY + 4, nodes, edges, gates };
}

export function formatDefaultTime(ms: number): string {
  const secs = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

export function basenameFile(path: string): string {
  const parts = path.split("/");
  return parts[parts.length - 1] || path;
}
