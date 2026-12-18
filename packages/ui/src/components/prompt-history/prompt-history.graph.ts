import type { PromptHistoryFilter, PromptTurn } from "./prompt-history.types.js";

export interface LaidOutTurn {
  turn: PromptTurn;
  rowIndex: number;
  lane: number;
  version: number | null;
  isLive: boolean;
  isHead: boolean;
  branchLeaf: PromptTurn;
  siblingOriginId: string | null;
}

export interface RailEdge {
  key: string;
  d: string;
  isLive: boolean;
  isFork: boolean;
}

export interface RailNodeDot {
  id: string;
  cx: number;
  cy: number;
  isLive: boolean;
  isHead: boolean;
}

export interface PromptGraphLayout {
  rows: LaidOutTurn[];
  edges: RailEdge[];
  dots: RailNodeDot[];
  laneCount: number;
  versionCount: number;
  railWidth: number;
  gutter: number;
  totalHeight: number;
  headId: string | null;
}

export interface DiffToken {
  type: "same" | "add" | "del";
  text: string;
}

export interface VersionDiffSummary {
  baseTurn: PromptTurn;
  targetTurn: PromptTurn;
  tokens: DiffToken[];
  addedFiles: string[];
  removedFiles: string[];
  costDelta: number | null;
}

export function formatDefaultPromptCost(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

function collectLiveAncestors(
  turnMap: Map<string, PromptTurn>,
  headId: string | null,
): Set<string> {
  const live = new Set<string>();
  let cursor = headId;
  let guard = 0;
  while (cursor && !live.has(cursor) && guard < turnMap.size + 1) {
    live.add(cursor);
    cursor = turnMap.get(cursor)?.parent ?? null;
    guard += 1;
  }
  return live;
}

function findBranchLeaf(
  startTurn: PromptTurn,
  childrenMap: Map<string, PromptTurn[]>,
  laneMap: Map<string, number>,
): PromptTurn {
  const lane = laneMap.get(startTurn.id) ?? 0;
  let cursor = startTurn;
  const visited = new Set<string>([cursor.id]);
  while (true) {
    const children = childrenMap.get(cursor.id) ?? [];
    const sameLane = children.find((c) => laneMap.get(c.id) === lane && !visited.has(c.id));
    if (!sameLane) break;
    visited.add(sameLane.id);
    cursor = sameLane;
  }
  return cursor;
}

function assignLanesAndVersions(turns: readonly PromptTurn[]) {
  const laneMap = new Map<string, number>();
  const versionMap = new Map<string, number | null>();
  const siblingOriginMap = new Map<string, string | null>();
  const firstChildByParent = new Map<string, PromptTurn>();
  const childrenMap = new Map<string, PromptTurn[]>();

  let nextLane = 1;
  let versionCount = turns.length > 0 ? 1 : 0;

  for (const turn of turns) {
    const parentKey = turn.parent ?? "__root__";
    const siblings = childrenMap.get(parentKey) ?? [];
    siblings.push(turn);
    childrenMap.set(parentKey, siblings);

    const firstSibling = firstChildByParent.get(parentKey);
    if (!firstSibling) {
      firstChildByParent.set(parentKey, turn);
      const inheritedLane = turn.parent ? (laneMap.get(turn.parent) ?? 0) : 0;
      laneMap.set(turn.id, inheritedLane);
      versionMap.set(turn.id, null);
      siblingOriginMap.set(turn.id, null);
    } else {
      laneMap.set(turn.id, nextLane);
      nextLane += 1;
      versionCount += 1;
      versionMap.set(turn.id, versionCount);
      siblingOriginMap.set(turn.id, firstSibling.id);
    }
  }

  return { laneMap, versionMap, siblingOriginMap, childrenMap, laneCount: nextLane, versionCount };
}

function buildEdgePath(px: number, py: number, cx: number, cy: number, rowHeight: number): string {
  if (px === cx) return `M${px} ${py}V${cy}`;
  const midY = Number((py + rowHeight * 0.5).toFixed(1));
  const c2y = Number((py + rowHeight * 0.4).toFixed(1));
  const bendEndY = Number((py + rowHeight * 0.85).toFixed(1));
  if (cy <= bendEndY) {
    return `M${px} ${py}C${px} ${midY} ${cx} ${c2y} ${cx} ${cy}`;
  }
  return `M${px} ${py}C${px} ${midY} ${cx} ${c2y} ${cx} ${bendEndY}V${cy}`;
}

function buildRailEdges(
  rows: readonly LaidOutTurn[],
  rowIdxMap: Map<string, number>,
  laneMap: Map<string, number>,
  liveSet: Set<string>,
  rowHeight: number,
): RailEdge[] {
  const edges: RailEdge[] = [];
  for (const row of rows) {
    const parentId = row.turn.parent;
    if (!parentId || !rowIdxMap.has(parentId)) continue;
    const pIdx = rowIdxMap.get(parentId)!;
    const px = 22 + (laneMap.get(parentId) ?? 0) * 14;
    const py = pIdx * rowHeight + rowHeight / 2;
    const cx = 22 + row.lane * 14;
    const cy = row.rowIndex * rowHeight + rowHeight / 2;
    edges.push({
      key: `${parentId}->${row.turn.id}`,
      d: buildEdgePath(px, py, cx, cy, rowHeight),
      isLive: liveSet.has(parentId) && liveSet.has(row.turn.id),
      isFork: px !== cx,
    });
  }
  return edges;
}

export function buildPromptGraphLayout(
  turns: readonly PromptTurn[],
  headProp: string | undefined,
  rowHeight: number,
): PromptGraphLayout {
  const turnMap = new Map(turns.map((t) => [t.id, t]));
  const headId =
    headProp && turnMap.has(headProp) ? headProp : (turns[turns.length - 1]?.id ?? null);
  const liveSet = collectLiveAncestors(turnMap, headId);
  const { laneMap, versionMap, siblingOriginMap, childrenMap, laneCount, versionCount } =
    assignLanesAndVersions(turns);

  const rowIdxMap = new Map(turns.map((t, idx) => [t.id, idx]));
  const rows: LaidOutTurn[] = turns.map((turn, idx) => ({
    turn,
    rowIndex: idx,
    lane: laneMap.get(turn.id) ?? 0,
    version: versionMap.get(turn.id) ?? null,
    isLive: liveSet.has(turn.id),
    isHead: turn.id === headId,
    branchLeaf: findBranchLeaf(turn, childrenMap, laneMap),
    siblingOriginId: siblingOriginMap.get(turn.id) ?? null,
  }));

  const edges = buildRailEdges(rows, rowIdxMap, laneMap, liveSet, rowHeight);
  const dots: RailNodeDot[] = rows.map((row) => ({
    id: row.turn.id,
    cx: 22 + row.lane * 14,
    cy: row.rowIndex * rowHeight + rowHeight / 2,
    isLive: row.isLive,
    isHead: row.isHead,
  }));

  const safeLanes = Math.max(1, laneCount);
  const railWidth = safeLanes * 14 + 22;
  return {
    rows,
    edges,
    dots,
    laneCount: safeLanes,
    versionCount,
    railWidth,
    gutter: railWidth + 2,
    totalHeight: rows.length * rowHeight,
    headId,
  };
}

function matchesTurnFilter(
  turn: PromptTurn,
  filter: PromptHistoryFilter,
  liveSet: ReadonlySet<string>,
  pinnedSet: ReadonlySet<string>,
): boolean {
  if (filter === "active") return liveSet.has(turn.id);
  if (filter === "files") return Boolean(turn.files && turn.files.length > 0);
  if (filter === "pinned") return pinnedSet.has(turn.id);
  return true;
}

function matchesTurnQuery(turn: PromptTurn, normalized: string): boolean {
  if (!normalized) return true;
  const parts = [turn.prompt, turn.model ?? "", ...(turn.files ?? [])];
  return parts.join(" ").toLowerCase().includes(normalized);
}

export function filterPromptTurns(
  turns: readonly PromptTurn[],
  headProp: string | undefined,
  filter: PromptHistoryFilter,
  query: string,
  pinnedSet: ReadonlySet<string>,
): PromptTurn[] {
  const turnMap = new Map(turns.map((t) => [t.id, t]));
  const headId =
    headProp && turnMap.has(headProp) ? headProp : (turns[turns.length - 1]?.id ?? null);
  const liveSet = collectLiveAncestors(turnMap, headId);
  const normalized = query.trim().toLowerCase();

  return turns.filter(
    (turn) =>
      matchesTurnFilter(turn, filter, liveSet, pinnedSet) && matchesTurnQuery(turn, normalized),
  );
}

function tokenizeText(text: string): string[] {
  return text.trim().match(/[\u4e00-\u9fa5]|[A-Za-z0-9_.-]+|\s+|[^\s]/g) ?? [];
}

function buildLcsMatrix(a: readonly string[], b: readonly string[]): number[][] {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array.from({ length: n + 1 }, () => 0),
  );
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
    }
  }
  return dp;
}

function pushMergedToken(tokens: DiffToken[], type: DiffToken["type"], text: string) {
  const prev = tokens[tokens.length - 1];
  if (prev && prev.type === type) {
    prev.text += text;
  } else {
    tokens.push({ type, text });
  }
}

function backtrackLcs(a: readonly string[], b: readonly string[], dp: number[][]): DiffToken[] {
  const tokens: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      pushMergedToken(tokens, "same", a[i]!);
      i += 1;
      j += 1;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) {
      pushMergedToken(tokens, "del", a[i]!);
      i += 1;
    } else {
      pushMergedToken(tokens, "add", b[j]!);
      j += 1;
    }
  }
  while (i < a.length) pushMergedToken(tokens, "del", a[i++]!);
  while (j < b.length) pushMergedToken(tokens, "add", b[j++]!);
  return tokens;
}

export function computePromptDiff(
  baseTurn: PromptTurn,
  targetTurn: PromptTurn,
): VersionDiffSummary {
  const a = tokenizeText(baseTurn.prompt);
  const b = tokenizeText(targetTurn.prompt);
  const tokens = backtrackLcs(a, b, buildLcsMatrix(a, b));
  const baseFiles = new Set(baseTurn.files ?? []);
  const targetFiles = new Set(targetTurn.files ?? []);
  const addedFiles = [...targetFiles].filter((f) => !baseFiles.has(f));
  const removedFiles = [...baseFiles].filter((f) => !targetFiles.has(f));
  const hasBothCosts = typeof baseTurn.cost === "number" && typeof targetTurn.cost === "number";
  const costDelta = hasBothCosts ? targetTurn.cost! - baseTurn.cost! : null;

  return { baseTurn, targetTurn, tokens, addedFiles, removedFiles, costDelta };
}
