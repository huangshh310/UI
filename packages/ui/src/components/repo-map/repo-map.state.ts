"use client";

import { useMemo, useState } from "react";
import {
  buildRepoTreemap,
  dedupeFiles,
  enrichFiles,
  type LayoutFolder,
  resolveAgents,
  type ResolvedAgent,
} from "./repo-map.layout.js";
import type {
  RepoMapBaseProps,
  RepoMapData,
  RepoMapLabels,
  RepoMapStatusFilter,
  RepoMapWeightMode,
} from "./repo-map.types.js";

function useControllable<T>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled !== undefined ? controlled : inner;
  const setValue = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, setValue];
}

function useRepoFiltersState(props: RepoMapBaseProps) {
  const [query, setQuery] = useControllable(
    props.query,
    props.defaultQuery ?? "",
    props.onQueryChange,
  );
  const [statusFilter, setStatusFilter] = useControllable<RepoMapStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [weightMode, setWeightMode] = useControllable<RepoMapWeightMode>(
    props.weightMode,
    props.defaultWeightMode ?? props.weightModes?.[0] ?? "lines",
    props.onWeightModeChange,
  );
  const [depth, setDepth] = useControllable(
    props.depth,
    props.defaultDepth ?? 2,
    props.onDepthChange,
  );
  const [drilledFolder, setDrilledFolder] = useControllable<string | null>(
    props.drilledFolder,
    props.defaultDrilledFolder ?? null,
    props.onDrilledFolderChange,
  );
  return {
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    weightMode,
    setWeightMode,
    depth,
    setDepth,
    drilledFolder,
    setDrilledFolder,
  };
}

export function useRepoMapState(props: RepoMapBaseProps) {
  const [selectedAgentId, setSelectedAgentId] = useControllable<string | null>(
    props.selectedAgent,
    props.defaultSelectedAgent ?? null,
    props.onSelectedAgentChange,
  );
  const filters = useRepoFiltersState(props);
  const [activePath, setActivePath] = useState<string | null>(null);
  const [hoverPath, setHoverPath] = useState<string | null>(null);
  const [inspectedPath, setInspectedPath] = useState<string | null>(null);
  return {
    selectedAgentId,
    setSelectedAgentId,
    toggleAgent: (id: string) => setSelectedAgentId(selectedAgentId === id ? null : id),
    ...filters,
    activePath,
    setActivePath,
    hoverPath,
    setHoverPath,
    inspectedPath,
    setInspectedPath,
  };
}

function findTileTip(folders: readonly LayoutFolder[], tipPath: string | null) {
  if (!tipPath) return { tipFolder: null, tipTile: null };
  for (const folder of folders) {
    const tile = folder.tiles.find((t) => t.file.path === tipPath);
    if (tile) return { tipFolder: folder, tipTile: tile };
  }
  return { tipFolder: null, tipTile: null };
}

function buildLiveSummary(agents: readonly ResolvedAgent[], labels: RepoMapLabels): string {
  return agents
    .filter((a) => Boolean(a.file))
    .map((a) =>
      a.actionType === "edit"
        ? labels.liveEditing(a.name, a.file!)
        : labels.liveReading(a.name, a.file!),
    )
    .join("；");
}

function resolveFocusAndInspected(
  allEnriched: ReturnType<typeof enrichFiles>,
  flatTiles: LayoutFolder["tiles"],
  activePath: string | null,
  inspectedPath: string | null,
  inspectable: boolean,
) {
  const hasActive = Boolean(activePath && flatTiles.some((t) => t.file.path === activePath));
  const focusPath = hasActive ? activePath : (flatTiles[0]?.file.path ?? null);
  const inspectedFile = inspectable
    ? (allEnriched.find((item) => item.file.path === inspectedPath) ?? null)
    : null;
  return { focusPath, inspectedFile };
}

function computeRepoViewModel(args: {
  data: RepoMapData | undefined;
  palette: readonly string[] | undefined;
  inspectable: boolean;
  depth: number;
  weightMode: RepoMapWeightMode;
  drilledFolder: string | null;
  hoverPath: string | null;
  activePath: string | null;
  inspectedPath: string | null;
  w: number;
  h: number;
  labels: RepoMapLabels;
}) {
  const uniqueFiles = dedupeFiles(args.data?.files ?? []);
  const agents = resolveAgents(args.data?.agents, uniqueFiles, args.palette);
  const allEnriched = enrichFiles(uniqueFiles, agents, args.depth, args.weightMode);
  const visible = args.drilledFolder
    ? allEnriched.filter((item) => item.folder === args.drilledFolder)
    : allEnriched;
  const folders = buildRepoTreemap(visible, args.w, args.h);
  const flatTiles = folders.flatMap((f) => f.tiles);
  const { tipFolder, tipTile } = findTileTip(folders, args.hoverPath ?? args.activePath);
  const { focusPath, inspectedFile } = resolveFocusAndInspected(
    allEnriched,
    flatTiles,
    args.activePath,
    args.inspectedPath,
    args.inspectable,
  );
  return {
    agents,
    allEnriched,
    folders,
    flatTiles,
    tipFolder,
    tipTile,
    focusPath,
    inspectedFile,
    liveSummary: buildLiveSummary(agents, args.labels),
  };
}

export function useRepoView(
  data: RepoMapData | undefined,
  props: RepoMapBaseProps,
  st: ReturnType<typeof useRepoMapState>,
  size: { w: number; h: number },
  labels: RepoMapLabels,
) {
  return useMemo(
    () =>
      computeRepoViewModel({
        data,
        palette: props.palette,
        inspectable: Boolean(props.inspectable),
        depth: st.depth,
        weightMode: st.weightMode,
        drilledFolder: st.drilledFolder,
        hoverPath: st.hoverPath,
        activePath: st.activePath,
        inspectedPath: st.inspectedPath,
        w: size.w,
        h: size.h,
        labels,
      }),
    [
      data,
      props.palette,
      props.inspectable,
      st.depth,
      st.weightMode,
      st.drilledFolder,
      st.hoverPath,
      st.activePath,
      st.inspectedPath,
      size.w,
      size.h,
      labels,
    ],
  );
}
