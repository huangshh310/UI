import { type RectBox, squarifyLayout } from "./repo-map.treemap.js";
import type {
  RepoAgent,
  RepoFile,
  RepoMapStatusFilter,
  RepoMapWeightMode,
} from "./repo-map.types.js";

export type { RectBox } from "./repo-map.treemap.js";

const MULTI_PALETTE = [
  "rgba(166, 81, 240, 0.88)",
  "rgba(20, 179, 240, 0.88)",
  "rgba(95, 200, 138, 0.9)",
  "rgba(238, 62, 158, 0.88)",
  "rgba(242, 138, 46, 0.9)",
];
const SOLO_COLOR = "rgba(20, 179, 240, 0.88)";

export interface ResolvedAgent extends RepoAgent {
  resolvedColor: string;
  actionType: "edit" | "read";
  touchedCount: number;
}

export interface EnrichedRepoFile {
  file: RepoFile;
  name: string;
  folder: string;
  weight: number;
  totalAdded: number;
  totalRemoved: number;
  lastEditor: ResolvedAgent | null;
  activeAgents: ResolvedAgent[];
  editingAgents: ResolvedAgent[];
  readingAgents: ResolvedAgent[];
  conflict: boolean;
  changed: boolean;
  state: "conflict" | "edit" | "read" | "changed" | "idle";
  tintColor: string | null;
}

export interface LayoutTile extends EnrichedRepoFile {
  box: RectBox;
}

export interface LayoutFolder {
  name: string;
  box: RectBox;
  tiles: LayoutTile[];
}

export function hashString(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function extractFolderKey(path: string, depth: number): string {
  const parts = path.replace(/^\/+/, "").split("/").filter(Boolean);
  if (parts.length <= 1) return "/";
  return parts.slice(0, -1).slice(0, Math.max(1, depth)).join("/");
}

export function extractFileName(path: string): string {
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? path;
}

export function resolveFileWeight(file: RepoFile, mode: RepoMapWeightMode): number {
  if (mode === "tokens") return Math.max(20, file.tokens ?? Math.round(file.lines * 9));
  if (mode === "churn") {
    let churn = 0;
    for (const edit of file.edits ?? []) churn += (edit.added ?? 0) + (edit.removed ?? 0);
    return Math.max(24, churn > 0 ? churn * 4 + 40 : 28);
  }
  return Math.max(20, file.lines || 20);
}

export function dedupeFiles(files: readonly RepoFile[]): RepoFile[] {
  const seen = new Set<string>();
  return files.filter((file) => {
    if (seen.has(file.path)) return false;
    seen.add(file.path);
    return true;
  });
}

function countTouchedFiles(agent: RepoAgent, files: readonly RepoFile[]): number {
  const touched = new Set<string>();
  if (agent.file) touched.add(agent.file);
  for (const file of files) {
    if (file.edits?.some((e) => e.agent === agent.id)) touched.add(file.path);
  }
  return touched.size;
}

function pickAgentColor(
  agent: RepoAgent,
  idx: number,
  solo: boolean,
  colors: readonly string[],
  palette?: readonly string[],
): string {
  if (agent.color) return agent.color;
  if (solo) return palette?.[0] ?? SOLO_COLOR;
  return colors[idx % colors.length] ?? SOLO_COLOR;
}

export function resolveAgents(
  agents: readonly RepoAgent[] | undefined,
  files: readonly RepoFile[],
  palette?: readonly string[],
): ResolvedAgent[] {
  const list = agents ?? [];
  const colors = palette && palette.length > 0 ? palette : MULTI_PALETTE;
  const solo = list.length === 1;
  return list.map((agent, idx) => ({
    ...agent,
    resolvedColor: pickAgentColor(agent, idx, solo, colors, palette),
    actionType: agent.action ?? "edit",
    touchedCount: countTouchedFiles(agent, files),
  }));
}

function summarizeFileEdits(file: RepoFile, agentMap: Map<string, ResolvedAgent>) {
  let totalAdded = 0;
  let totalRemoved = 0;
  for (const edit of file.edits ?? []) {
    totalAdded += edit.added ?? 0;
    totalRemoved += edit.removed ?? 0;
  }
  const edits = file.edits ?? [];
  const lastEdit = edits[edits.length - 1];
  return {
    totalAdded,
    totalRemoved,
    changed: edits.length > 0,
    lastEditor: lastEdit ? (agentMap.get(lastEdit.agent) ?? null) : null,
  };
}

function resolveTileState(
  editingCount: number,
  readingCount: number,
  changed: boolean,
): EnrichedRepoFile["state"] {
  if (editingCount >= 2) return "conflict";
  if (editingCount > 0) return "edit";
  if (readingCount > 0) return "read";
  return changed ? "changed" : "idle";
}

function enrichSingleFile(
  file: RepoFile,
  agents: readonly ResolvedAgent[],
  agentMap: Map<string, ResolvedAgent>,
  depth: number,
  weightMode: RepoMapWeightMode,
): EnrichedRepoFile {
  const editSummary = summarizeFileEdits(file, agentMap);
  const activeAgents = agents.filter((a) => a.file === file.path);
  const editingAgents = activeAgents.filter((a) => a.actionType === "edit");
  const readingAgents = activeAgents.filter((a) => a.actionType === "read");
  const state = resolveTileState(editingAgents.length, readingAgents.length, editSummary.changed);
  const tintColor =
    editingAgents[0]?.resolvedColor ??
    readingAgents[0]?.resolvedColor ??
    editSummary.lastEditor?.resolvedColor ??
    null;
  return {
    file,
    name: extractFileName(file.path),
    folder: extractFolderKey(file.path, depth),
    weight: resolveFileWeight(file, weightMode),
    ...editSummary,
    activeAgents,
    editingAgents,
    readingAgents,
    conflict: state === "conflict",
    state,
    tintColor,
  };
}

export function enrichFiles(
  files: readonly RepoFile[],
  agents: readonly ResolvedAgent[],
  depth: number,
  weightMode: RepoMapWeightMode,
): EnrichedRepoFile[] {
  const agentMap = new Map(agents.map((a) => [a.id, a]));
  return files.map((file) => enrichSingleFile(file, agents, agentMap, depth, weightMode));
}

export function buildRepoTreemap(
  enriched: readonly EnrichedRepoFile[],
  width: number,
  height: number,
): LayoutFolder[] {
  const order: string[] = [];
  const grouped = new Map<string, EnrichedRepoFile[]>();
  for (const item of enriched) {
    const bucket = grouped.get(item.folder) ?? [];
    if (!grouped.has(item.folder)) {
      grouped.set(item.folder, bucket);
      order.push(item.folder);
    }
    bucket.push(item);
  }
  const placed = squarifyLayout(
    order.map((name) => {
      const list = grouped.get(name) ?? [];
      return { item: { name, list }, weight: list.reduce((s, x) => s + x.weight, 0) };
    }),
    { x: 0, y: 0, w: width, h: height },
  );
  return placed.map(({ item, box }) => {
    const inner = { x: 5, y: 21, w: Math.max(8, box.w - 10), h: Math.max(8, box.h - 26) };
    const tiles = squarifyLayout(
      item.list.map((e) => ({ item: e, weight: e.weight })),
      inner,
    ).map((t) => ({
      ...t.item,
      box: t.box,
    }));
    return { name: item.name, box, tiles };
  });
}

function matchesStatus(tile: EnrichedRepoFile, status: RepoMapStatusFilter): boolean {
  if (status === "changed") return tile.changed;
  if (status === "active") return tile.activeAgents.length > 0;
  if (status === "conflict") return tile.conflict;
  return true;
}

export function matchesTileFilters(
  tile: EnrichedRepoFile,
  selectedAgentId: string | null,
  statusFilter: RepoMapStatusFilter,
  query: string,
): boolean {
  if (selectedAgentId) {
    const touched =
      tile.activeAgents.some((a) => a.id === selectedAgentId) ||
      Boolean(tile.file.edits?.some((e) => e.agent === selectedAgentId));
    if (!touched) return false;
  }
  if (!matchesStatus(tile, statusFilter)) return false;
  const trimmed = query.trim().toLowerCase();
  return !trimmed || tile.file.path.toLowerCase().includes(trimmed);
}
