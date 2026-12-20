"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import { hashString, type LayoutTile } from "./repo-map.layout.js";
import type { RepoMapLabels } from "./repo-map.types.js";

const TWINKLE_DELAYS = [0, 120, 240, 120, 240, 360, 240, 360, 480];

export function AgentPixelMark({
  seed,
  color,
  busy,
}: {
  seed: string;
  color: string;
  busy?: boolean;
}) {
  const h = hashString(seed);
  const bits = Array.from({ length: 9 }, (_, i) => ((h >> (i + 1)) & 1) === 1);
  bits[4] = true;
  return (
    <span
      data-slot="repo-map-mark"
      data-busy={busy ? "true" : undefined}
      style={{ "--rpm-c": color } as CSSProperties}
      aria-hidden="true"
    >
      {bits.map((on, i) => (
        <i
          key={i}
          data-on={on ? "true" : undefined}
          style={busy && on ? { animationDelay: `${TWINKLE_DELAYS[i]}ms` } : undefined}
        />
      ))}
    </span>
  );
}

function buildTileAriaLabel(
  tile: LayoutTile,
  labels: RepoMapLabels,
  formatValue: (value: number) => string,
): string {
  const parts = [tile.file.path, labels.linesUnit(formatValue(tile.file.lines))];
  if (tile.conflict) {
    parts.push(labels.tileAriaConflict(tile.editingAgents.map((a) => a.name).join(" / ")));
  } else if (tile.editingAgents.length > 0) {
    parts.push(labels.tileAriaEditing(tile.editingAgents[0]!.name));
  } else if (tile.readingAgents.length > 0) {
    parts.push(labels.tileAriaReading(tile.readingAgents[0]!.name));
  }
  if (tile.changed) {
    const by = tile.lastEditor
      ? labels.tileAriaModifiedBy(tile.lastEditor.name)
      : labels.tileAriaModified;
    parts.push(`${by}，+${formatValue(tile.totalAdded)} -${formatValue(tile.totalRemoved)}`);
  }
  return parts.join("，");
}

function TileSubtitle({
  tile,
  labels,
  formatValue,
}: {
  tile: LayoutTile;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}) {
  if (tile.box.h < 42 || tile.box.w < 56) return null;
  if (tile.conflict) {
    return (
      <span
        className="relative z-[1] text-[11px] font-medium"
        style={{ color: "var(--rpm-conflict-ink)" }}
      >
        {labels.conflictShort}
      </span>
    );
  }
  if (tile.changed) {
    return (
      <span className="relative z-[1] inline-flex items-center gap-1.5 text-[11px]">
        <span style={{ color: "var(--rpm-add)" }}>+{formatValue(tile.totalAdded)}</span>
        <span style={{ color: "var(--rpm-del)" }}>−{formatValue(tile.totalRemoved)}</span>
      </span>
    );
  }
  return (
    <span className="relative z-[1] text-[11px]" style={{ color: "var(--rpm-muted)" }}>
      {labels.linesUnit(formatValue(tile.file.lines))}
    </span>
  );
}

function TileInnerContent({
  tile,
  labels,
  formatValue,
}: {
  tile: LayoutTile;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}) {
  const showName = tile.box.w >= 42 && tile.box.h >= 24;
  const showPins = tile.activeAgents.length > 0 && tile.box.w >= 34 && tile.box.h >= 34;
  return (
    <>
      {tile.state === "edit" && (
        <>
          <span data-slot="repo-map-fill" aria-hidden="true" />
          <span data-slot="repo-map-sheen" aria-hidden="true" />
        </>
      )}
      {showName && (
        <span className="relative z-[1] w-full truncate text-[11.5px] font-medium leading-[15px]">
          {tile.name}
        </span>
      )}
      <TileSubtitle tile={tile} labels={labels} formatValue={formatValue} />
      {showPins && (
        <span data-slot="repo-map-pins">
          {tile.activeAgents.map((agent) => (
            <span
              key={agent.id}
              data-slot="repo-map-pin"
              style={{ "--rpm-c": agent.resolvedColor } as CSSProperties}
            >
              <AgentPixelMark
                seed={agent.id}
                color={agent.resolvedColor}
                busy={agent.actionType === "edit"}
              />
            </span>
          ))}
        </span>
      )}
    </>
  );
}

interface RepoTileProps {
  tile: LayoutTile;
  dimmed: boolean;
  selected: boolean;
  tabIndex: number;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
  registerRef: (el: HTMLButtonElement | null) => void;
  onFocus: (keyboard: boolean) => void;
  onHover: (active: boolean) => void;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

export function RepoTile({
  tile,
  dimmed,
  selected,
  tabIndex,
  labels,
  formatValue,
  registerRef,
  onFocus,
  onHover,
  onClick,
  onKeyDown,
}: RepoTileProps) {
  const style = {
    "--x": `${tile.box.x.toFixed(1)}px`,
    "--y": `${tile.box.y.toFixed(1)}px`,
    "--w": `${tile.box.w.toFixed(1)}px`,
    "--h": `${tile.box.h.toFixed(1)}px`,
    ...(tile.tintColor ? { "--rpm-c": tile.tintColor } : {}),
  } as CSSProperties;

  return (
    <button
      ref={registerRef}
      type="button"
      data-slot="repo-map-tile"
      data-path={tile.file.path}
      data-state={tile.state}
      data-dim={dimmed ? "true" : undefined}
      data-selected={selected ? "true" : undefined}
      tabIndex={tabIndex}
      aria-label={buildTileAriaLabel(tile, labels, formatValue)}
      title={tile.file.path}
      style={style}
      onFocus={(e) => onFocus(e.currentTarget.matches(":focus-visible"))}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <TileInnerContent tile={tile} labels={labels} formatValue={formatValue} />
    </button>
  );
}

function TooltipEditFooter({
  tile,
  formatValue,
}: {
  tile: LayoutTile;
  formatValue: (value: number) => string;
}) {
  if (!tile.changed || !tile.lastEditor) return null;
  return (
    <div className="mt-1 flex items-center justify-between gap-2 border-t border-white/15 pt-1 text-[11px]">
      <span className="inline-flex items-center gap-1.5 truncate">
        <AgentPixelMark seed={tile.lastEditor.id} color={tile.lastEditor.resolvedColor} />
        <span>{tile.lastEditor.name}</span>
      </span>
      <span className="shrink-0">
        <span style={{ color: "var(--ui-success)" }}>+{formatValue(tile.totalAdded)}</span>{" "}
        <span style={{ color: "var(--ui-destructive)" }}>−{formatValue(tile.totalRemoved)}</span>
      </span>
    </div>
  );
}

interface RepoTileTooltipProps {
  tile: LayoutTile;
  folderBox: { x: number; y: number };
  stageWidth: number;
  stageHeight: number;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}

export function RepoTileTooltip({
  tile,
  folderBox,
  stageWidth,
  stageHeight,
  labels,
  formatValue,
}: RepoTileTooltipProps) {
  const absX = folderBox.x + tile.box.x + tile.box.w / 2;
  const absY = folderBox.y + tile.box.y;
  const left =
    absX > stageWidth * 0.62 ? Math.max(8, absX - 216) : Math.min(stageWidth - 210, absX + 10);
  const top =
    absY > stageHeight * 0.56 ? Math.max(8, absY - 94) : Math.min(stageHeight - 86, absY + 12);

  return (
    <div role="tooltip" data-slot="repo-map-tip" style={{ left: `${left}px`, top: `${top}px` }}>
      <div className="truncate font-medium">{tile.file.path}</div>
      <div className="mt-0.5 text-[11px] opacity-70">
        {labels.linesUnit(formatValue(tile.file.lines))}
        {tile.file.tokens ? ` · ${labels.tokensUnit(formatValue(tile.file.tokens))}` : ""}
        {tile.conflict ? ` · ${labels.conflictLong}` : ""}
      </div>
      {tile.activeAgents.map((agent) => (
        <div
          key={`act-${agent.id}`}
          className="mt-1 flex items-center justify-between gap-2 text-[11px]"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <AgentPixelMark
              seed={agent.id}
              color={agent.resolvedColor}
              busy={agent.actionType === "edit"}
            />
            <span>{agent.name}</span>
          </span>
          <span className="shrink-0 opacity-80">
            {agent.actionType === "edit" ? labels.editing : labels.reading}
          </span>
        </div>
      ))}
      <TooltipEditFooter tile={tile} formatValue={formatValue} />
    </div>
  );
}
