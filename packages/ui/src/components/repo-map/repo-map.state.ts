"use client";

import { useState } from "react";
import {
  buildRepoTreemap,
  dedupeFiles,
  enrichFiles,
  type LayoutFolder,
  resolveAgents,
} from "./repo-map.layout.js";
import type { RepoMapProps, RepoMapStatusFilter, RepoMapWeightMode } from "./repo-map.types.js";

export function useRepoMapState(props: RepoMapProps) {
  const [innerAgent, setInnerAgent] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<RepoMapStatusFilter>("all");
  const [weightMode, setWeightMode] = useState<RepoMapWeightMode>(
    props.defaultWeightMode ?? props.weightModes?.[0] ?? "lines",
  );
  const [depth, setDepth] = useState(props.depth ?? 2);
  const [drilledFolder, setDrilledFolder] = useState<string | null>(null);
  const [activePath, setActivePath] = useState<string | null>(null);
  const [hoverPath, setHoverPath] = useState<string | null>(null);
  const [inspectedPath, setInspectedPath] = useState<string | null>(null);

  const selectedAgentId = props.selectedAgent !== undefined ? props.selectedAgent : innerAgent;
  const setSelectedAgentId = (next: string | null) => {
    if (props.selectedAgent === undefined) setInnerAgent(next);
    props.onSelectedAgentChange?.(next);
  };
  return {
    selectedAgentId,
    setSelectedAgentId,
    toggleAgent: (id: string) => setSelectedAgentId(selectedAgentId === id ? null : id),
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

export function computeRepoView(
  props: RepoMapProps,
  st: ReturnType<typeof useRepoMapState>,
  size: { w: number; h: number },
) {
  const uniqueFiles = dedupeFiles(props.files);
  const agents = resolveAgents(props.agents, uniqueFiles);
  const allEnriched = enrichFiles(uniqueFiles, agents, st.depth, st.weightMode);
  const visible = st.drilledFolder
    ? allEnriched.filter((item) => item.folder === st.drilledFolder)
    : allEnriched;
  const folders = buildRepoTreemap(visible, size.w, size.h);
  const flatTiles = folders.flatMap((f) => f.tiles);
  const { tipFolder, tipTile } = findTileTip(folders, st.hoverPath ?? st.activePath);
  const hasActive = st.activePath && flatTiles.some((t) => t.file.path === st.activePath);
  const focusPath = hasActive ? st.activePath : (flatTiles[0]?.file.path ?? null);
  const inspectedFile = props.inspectable
    ? (allEnriched.find((item) => item.file.path === st.inspectedPath) ?? null)
    : null;
  const liveSummary = agents
    .filter((a) => a.file)
    .map((a) => `${a.name}${a.actionType === "edit" ? "正在编辑" : "正在读取"} ${a.file}`)
    .join("；");
  return {
    agents,
    allEnriched,
    folders,
    flatTiles,
    tipFolder,
    tipTile,
    focusPath,
    inspectedFile,
    liveSummary,
  };
}
