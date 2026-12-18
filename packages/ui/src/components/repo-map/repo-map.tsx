"use client";

import { cn } from "@matt-ui/utils";
import { type CSSProperties, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { RepoMapExtBar, RepoMapHeader, RepoMapInspector } from "./repo-map.chrome.js";
import { type LayoutFolder, type LayoutTile, matchesTileFilters } from "./repo-map.layout.js";
import { computeRepoView, useRepoMapState } from "./repo-map.state.js";
import { RepoTile, RepoTileTooltip } from "./repo-map.tile.js";
import type { RepoMapProps, RepoMapStatusFilter } from "./repo-map.types.js";
import { repoMapStyles } from "./repo-map.variants.js";

function extractSectionProps(props: RepoMapProps) {
  const {
    files: _f,
    agents: _a,
    title: _t,
    branch: _b,
    depth: _d,
    surface: _s,
    selectedAgent: _sa,
    onSelectedAgentChange: _osac,
    onSelectFile: _osf,
    searchable: _sr,
    filterable: _fl,
    weightModes: _wm,
    defaultWeightMode: _dwm,
    depthOptions: _do,
    drillable: _dr,
    inspectable: _ins,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useStageSize(ref: React.RefObject<HTMLDivElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 680, h: 360 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0)
        setSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

function resolveNextTileIndex(key: string, idx: number, total: number): number | null {
  if (total === 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowRight" || key === "ArrowDown") return (idx + 1) % total;
  if (key === "ArrowLeft" || key === "ArrowUp") return (idx - 1 + total) % total;
  return null;
}

interface StageFoldersProps {
  focusPath: string | null;
  inspectedPath: string | null;
  selectedAgentId: string | null;
  statusFilter: RepoMapStatusFilter;
  query: string;
  drillable: boolean;
  onDrillFolder: (folder: string) => void;
  onFocusTile: (path: string, keyboard: boolean) => void;
  onHoverTile: (path: string | null) => void;
  onClickTile: (tile: LayoutTile) => void;
  onTileKeyDown: (event: KeyboardEvent<HTMLButtonElement>, path: string) => void;
  registerTileRef: (path: string, el: HTMLButtonElement | null) => void;
}

function RepoFolderBlock({ folder, props }: { folder: LayoutFolder; props: StageFoldersProps }) {
  const boxStyle = {
    "--x": `${folder.box.x.toFixed(1)}px`,
    "--y": `${folder.box.y.toFixed(1)}px`,
    "--w": `${folder.box.w.toFixed(1)}px`,
    "--h": `${folder.box.h.toFixed(1)}px`,
  } as CSSProperties;

  return (
    <div data-slot="repo-map-folder" style={boxStyle}>
      <div data-slot="repo-map-folder-head">
        {props.drillable ? (
          <button
            type="button"
            data-slot="repo-map-folder-btn"
            onClick={() => props.onDrillFolder(folder.name)}
            title={`聚焦目录 ${folder.name}`}
          >
            {folder.name}
          </button>
        ) : (
          <span className="truncate">{folder.name}</span>
        )}
      </div>
      {folder.tiles.map((tile) => (
        <RepoTile
          key={tile.file.path}
          tile={tile}
          dimmed={!matchesTileFilters(tile, props.selectedAgentId, props.statusFilter, props.query)}
          selected={props.inspectedPath === tile.file.path}
          tabIndex={tile.file.path === props.focusPath ? 0 : -1}
          registerRef={(el) => props.registerTileRef(tile.file.path, el)}
          onFocus={(kb) => props.onFocusTile(tile.file.path, kb)}
          onHover={(on) => props.onHoverTile(on ? tile.file.path : null)}
          onClick={() => props.onClickTile(tile)}
          onKeyDown={(e) => props.onTileKeyDown(e, tile.file.path)}
        />
      ))}
    </div>
  );
}

type RepoView = ReturnType<typeof computeRepoView>;
type RepoState = ReturnType<typeof useRepoMapState>;

function RepoMapTopBars({
  props,
  st,
  view,
  titleId,
}: {
  props: RepoMapProps;
  st: RepoState;
  view: RepoView;
  titleId: string;
}) {
  return (
    <>
      <RepoMapHeader
        titleId={titleId}
        title={props.title ?? "仓库代码地图"}
        branch={props.branch}
        changedCount={view.allEnriched.filter((f) => f.changed).length}
        totalCount={view.allEnriched.length}
        conflictCount={view.allEnriched.filter((f) => f.conflict).length}
        agents={view.agents}
        selectedAgentId={st.selectedAgentId}
        onToggleAgent={st.toggleAgent}
      />
      <RepoMapExtBar
        searchable={Boolean(props.searchable)}
        query={st.query}
        onQueryChange={st.setQuery}
        filterable={Boolean(props.filterable)}
        statusFilter={st.statusFilter}
        onStatusFilterChange={st.setStatusFilter}
        weightModes={props.weightModes}
        weightMode={st.weightMode}
        onWeightModeChange={st.setWeightMode}
        depthOptions={props.depthOptions}
        depth={st.depth}
        onDepthChange={(d) => {
          st.setDepth(d);
          st.setDrilledFolder(null);
        }}
        drilledFolder={st.drilledFolder}
        onClearDrill={() => st.setDrilledFolder(null)}
      />
    </>
  );
}

function useFolderProps(props: RepoMapProps, st: RepoState, view: RepoView): StageFoldersProps {
  const tileRefs = useRef(new Map<string, HTMLButtonElement>());
  const onTileKeyDown = (event: KeyboardEvent<HTMLButtonElement>, path: string) => {
    if (event.key === "Escape") {
      event.preventDefault();
      st.setHoverPath(null);
      st.setActivePath(null);
      st.setSelectedAgentId(null);
      return;
    }
    const nextIdx = resolveNextTileIndex(
      event.key,
      view.flatTiles.findIndex((t) => t.file.path === path),
      view.flatTiles.length,
    );
    if (nextIdx === null) return;
    event.preventDefault();
    const target = view.flatTiles[nextIdx]!;
    st.setActivePath(target.file.path);
    tileRefs.current.get(target.file.path)?.focus();
  };
  return {
    focusPath: view.focusPath,
    inspectedPath: st.inspectedPath,
    selectedAgentId: st.selectedAgentId,
    statusFilter: st.statusFilter,
    query: st.query,
    drillable: Boolean(props.drillable),
    onDrillFolder: (folder) => st.setDrilledFolder(st.drilledFolder === folder ? null : folder),
    onFocusTile: (path, kb) => st.setActivePath(kb ? path : null),
    onHoverTile: st.setHoverPath,
    onClickTile: (tile) => {
      st.setInspectedPath(tile.file.path);
      props.onSelectFile?.(tile.file);
    },
    onTileKeyDown,
    registerTileRef: (path, el) =>
      el ? tileRefs.current.set(path, el) : tileRefs.current.delete(path),
  };
}

export function RepoMap(props: RepoMapProps) {
  const titleId = useId();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const size = useStageSize(stageRef);
  const st = useRepoMapState(props);
  const view = computeRepoView(props, st, size);
  const folderProps = useFolderProps(props, st, view);

  return (
    <section
      data-slot="repo-map"
      data-surface={props.surface ?? "clean"}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractSectionProps(props)}
    >
      <style>{repoMapStyles}</style>
      <RepoMapTopBars props={props} st={st} view={view} titleId={titleId} />
      <div
        ref={stageRef}
        data-slot="repo-map-stage"
        aria-labelledby={titleId}
        onPointerLeave={() => st.setHoverPath(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) st.setActivePath(null);
        }}
      >
        <div data-slot="repo-map-canvas">
          {view.folders.map((folder) => (
            <RepoFolderBlock key={folder.name} folder={folder} props={folderProps} />
          ))}
        </div>
        {view.tipTile && view.tipFolder && (
          <RepoTileTooltip
            tile={view.tipTile}
            folderBox={view.tipFolder.box}
            stageWidth={size.w}
            stageHeight={size.h}
          />
        )}
      </div>
      <RepoMapInspector file={view.inspectedFile} onClose={() => st.setInspectedPath(null)} />
      <p className="sr-only" aria-live="polite">
        {view.liveSummary}
      </p>
    </section>
  );
}
