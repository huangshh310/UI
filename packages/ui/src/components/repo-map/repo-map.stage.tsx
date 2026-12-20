"use client";

import { X } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, useRef } from "react";
import {
  type EnrichedRepoFile,
  type LayoutFolder,
  type LayoutTile,
  matchesTileFilters,
} from "./repo-map.layout.js";
import type { useRepoMapState, useRepoView } from "./repo-map.state.js";
import { AgentPixelMark, RepoTile, RepoTileTooltip } from "./repo-map.tile.js";
import type { RepoMapBaseProps, RepoMapLabels, RepoMapStatusFilter } from "./repo-map.types.js";

type RepoView = ReturnType<typeof useRepoView>;
type RepoState = ReturnType<typeof useRepoMapState>;

function resolveNextTileIndex(key: string, idx: number, total: number): number | null {
  if (total === 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowRight" || key === "ArrowDown") return (idx + 1) % total;
  if (key === "ArrowLeft" || key === "ArrowUp") return (idx - 1 + total) % total;
  return null;
}

export interface StageFoldersProps {
  focusPath: string | null;
  inspectedPath: string | null;
  selectedAgentId: string | null;
  statusFilter: RepoMapStatusFilter;
  query: string;
  drillable: boolean;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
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
            title={props.labels.focusFolder(folder.name)}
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
          labels={props.labels}
          formatValue={props.formatValue}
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

export function useFolderProps(
  props: RepoMapBaseProps,
  st: RepoState,
  view: RepoView,
  labels: RepoMapLabels,
  formatValue: (value: number) => string,
): StageFoldersProps {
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
    labels,
    formatValue,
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

function InspectorMetrics({
  file,
  labels,
  formatValue,
}: {
  file: EnrichedRepoFile;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}) {
  return (
    <>
      <span className="font-mono text-[12px] font-medium" style={{ color: "var(--rpm-strong)" }}>
        {file.file.path}
      </span>
      <span style={{ color: "var(--rpm-muted)" }}>
        {labels.linesUnit(formatValue(file.file.lines))}
        {file.file.tokens ? ` · ${labels.tokensUnit(formatValue(file.file.tokens))}` : ""}
      </span>
      {file.changed && (
        <span className="inline-flex items-center gap-1.5 text-[11.5px]">
          <span style={{ color: "var(--rpm-add)" }}>+{formatValue(file.totalAdded)}</span>
          <span style={{ color: "var(--rpm-del)" }}>−{formatValue(file.totalRemoved)}</span>
        </span>
      )}
    </>
  );
}

export function RepoMapInspector({
  file,
  labels,
  formatValue,
  onClose,
}: {
  file: EnrichedRepoFile | null;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
  onClose: () => void;
}) {
  if (!file) return null;
  return (
    <div data-slot="repo-map-inspector" data-testid="repo-map-inspector">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
        <InspectorMetrics file={file} labels={labels} formatValue={formatValue} />
        {file.activeAgents.map((a) => (
          <span
            key={a.id}
            className="inline-flex items-center gap-1 text-[11.5px]"
            style={{ color: "var(--rpm-muted)" }}
          >
            <AgentPixelMark seed={a.id} color={a.resolvedColor} busy={a.actionType === "edit"} />
            <span>
              {a.name}（{a.actionType === "edit" ? labels.editing : labels.reading}
              {a.task ? `：${a.task}` : ""}）
            </span>
          </span>
        ))}
      </div>
      <button
        type="button"
        aria-label={labels.closeInspector}
        onClick={onClose}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent"
        style={{ color: "var(--rpm-muted)" }}
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

export interface RepoMapStageRegionProps {
  ref?: React.Ref<HTMLDivElement>;
  titleId: string;
  st: RepoState;
  view: RepoView;
  size: { w: number; h: number };
  folderProps: StageFoldersProps;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}

export function RepoMapStageRegion({ ref, ...p }: RepoMapStageRegionProps) {
  return (
    <>
      <div
        ref={ref}
        data-slot="repo-map-stage"
        aria-labelledby={p.titleId}
        onPointerLeave={() => p.st.setHoverPath(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) p.st.setActivePath(null);
        }}
      >
        <div data-slot="repo-map-canvas">
          {p.view.folders.map((folder) => (
            <RepoFolderBlock key={folder.name} folder={folder} props={p.folderProps} />
          ))}
        </div>
        {p.view.tipTile && p.view.tipFolder && (
          <RepoTileTooltip
            tile={p.view.tipTile}
            folderBox={p.view.tipFolder.box}
            stageWidth={p.size.w}
            stageHeight={p.size.h}
            labels={p.labels}
            formatValue={p.formatValue}
          />
        )}
      </div>
      <RepoMapInspector
        file={p.view.inspectedFile}
        labels={p.labels}
        formatValue={p.formatValue}
        onClose={() => p.st.setInspectedPath(null)}
      />
      <p className="sr-only" aria-live="polite">
        {p.view.liveSummary}
      </p>
    </>
  );
}
