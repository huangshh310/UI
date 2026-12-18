"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import { hashString, type LayoutTile } from "./repo-map.layout.js";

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

function buildTileAriaLabel(tile: LayoutTile): string {
  const parts = [tile.file.path, `${tile.file.lines} 行`];
  if (tile.conflict) {
    parts.push(`冲突，${tile.editingAgents.map((a) => a.name).join(" 与 ")} 正在同时编辑`);
  } else if (tile.editingAgents.length > 0) {
    parts.push(`${tile.editingAgents[0]!.name} 正在编辑`);
  } else if (tile.readingAgents.length > 0) {
    parts.push(`${tile.readingAgents[0]!.name} 正在读取`);
  }
  if (tile.changed) {
    const by = tile.lastEditor ? `由 ${tile.lastEditor.name} 修改` : "已修改";
    parts.push(`${by}，+${tile.totalAdded} -${tile.totalRemoved}`);
  }
  return parts.join("，");
}

function TileSubtitle({ tile }: { tile: LayoutTile }) {
  if (tile.box.h < 42 || tile.box.w < 56) return null;
  if (tile.conflict) {
    return (
      <span
        className="relative z-[1] text-[11px] font-medium"
        style={{ color: "var(--rpm-conflict-ink)" }}
      >
        冲突
      </span>
    );
  }
  if (tile.changed) {
    return (
      <span className="relative z-[1] inline-flex items-center gap-1.5 text-[11px]">
        <span style={{ color: "var(--rpm-add)" }}>+{tile.totalAdded}</span>
        <span style={{ color: "var(--rpm-del)" }}>−{tile.totalRemoved}</span>
      </span>
    );
  }
  return (
    <span className="relative z-[1] text-[11px]" style={{ color: "var(--rpm-muted)" }}>
      {tile.file.lines} 行
    </span>
  );
}

function TileInnerContent({ tile }: { tile: LayoutTile }) {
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
      <TileSubtitle tile={tile} />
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
      aria-label={buildTileAriaLabel(tile)}
      title={tile.file.path}
      style={style}
      onFocus={(e) => onFocus(e.currentTarget.matches(":focus-visible"))}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <TileInnerContent tile={tile} />
    </button>
  );
}

function TooltipEditFooter({ tile }: { tile: LayoutTile }) {
  if (!tile.changed || !tile.lastEditor) return null;
  return (
    <div className="mt-1 flex items-center justify-between gap-2 border-t border-white/15 pt-1 text-[11px]">
      <span className="inline-flex items-center gap-1.5 truncate">
        <AgentPixelMark seed={tile.lastEditor.id} color={tile.lastEditor.resolvedColor} />
        <span>{tile.lastEditor.name}</span>
      </span>
      <span className="shrink-0">
        <span style={{ color: "#5fc88a" }}>+{tile.totalAdded}</span>{" "}
        <span style={{ color: "#ff8a7a" }}>−{tile.totalRemoved}</span>
      </span>
    </div>
  );
}

interface RepoTileTooltipProps {
  tile: LayoutTile;
  folderBox: { x: number; y: number };
  stageWidth: number;
  stageHeight: number;
}

export function RepoTileTooltip({
  tile,
  folderBox,
  stageWidth,
  stageHeight,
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
        {tile.file.lines} 行{tile.file.tokens ? ` · ${tile.file.tokens} tokens` : ""}
        {tile.conflict ? " · 多智能体写入冲突" : ""}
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
            {agent.actionType === "edit" ? "编辑中" : "读取中"}
          </span>
        </div>
      ))}
      <TooltipEditFooter tile={tile} />
    </div>
  );
}
