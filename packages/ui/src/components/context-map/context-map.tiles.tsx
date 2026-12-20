"use client";

import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { useLayoutEffect, useRef, useState } from "react";
import { blockOutcomeLabel } from "./context-map.parts.js";
import type { ContextMapBlock, ContextMapCompaction } from "./context-map.types.js";
import { layoutTreemap, type ContextMapDisplay, type TreemapRect } from "./context-map.utils.js";
import {
  CONTEXT_MAP_FOCUS_RING,
  CONTEXT_MAP_KIND_META,
  contextMapChildren,
  contextMapFree,
  contextMapKind,
  contextMapLabel,
  contextMapTile,
  contextMapValue,
} from "./context-map.variants.js";

function useMapAspect() {
  const ref = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState(2.4);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.height > 0)
        setAspect(entry.contentRect.width / entry.contentRect.height);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return { ref, aspect };
}

const rectStyle = ({ x, y, w, h }: TreemapRect) => ({
  left: `calc(${x}% + 1.5px)`,
  top: `calc(${y}% + 1.5px)`,
  width: `max(0px, calc(${w}% - 3px))`,
  height: `max(0px, calc(${h}% - 3px))`,
});

function ChildTiles({ blocks }: { blocks: ContextMapBlock[] }) {
  const { ref, aspect } = useMapAspect();
  const visible = blocks.filter((block) => block.tokens > 0);
  const rects = layoutTreemap(
    visible.map((block) => block.tokens),
    aspect,
  );
  return (
    <span ref={ref} className={contextMapChildren}>
      {visible.map((child, i) => (
        <span
          key={child.id}
          style={rectStyle(rects[i]!)}
          className="absolute box-border overflow-hidden rounded-sm bg-card/60 [container-type:size]"
        >
          <span className="hidden truncate px-1 text-[11px] leading-5 [@container(min-width:48px)_and_(min-height:20px)]:block">
            {child.label}
          </span>
        </span>
      ))}
    </span>
  );
}

interface TileProps {
  block?: ContextMapBlock;
  tokens: number;
  limit: number;
  rect: TreemapRect;
  outcome?: string;
  selected: boolean;
  display: ContextMapDisplay;
  onSelect: (block: ContextMapBlock | undefined) => void;
}

function tileInfo({ block, limit, tokens, outcome, display }: TileProps) {
  const kind = block ? display.labels.kinds[block.kind] : display.labels.freeKind;
  const tile = block ? CONTEXT_MAP_KIND_META[block.kind].tile : contextMapFree;
  const percentage = limit > 0 ? ((tokens / limit) * 100).toFixed(1) : "0";
  const label = block?.label ?? display.labels.freeLabel;
  const amount = display.formatValue(tokens);
  const category = outcome ?? kind;
  return {
    label,
    amount,
    category,
    name: display.labels.tileAria(label, amount, category, percentage, outcome ? kind : undefined),
    tile,
    usage: display.labels.tokensUsage(amount, percentage),
  };
}

interface BlockContentProps {
  block: TileProps["block"];
  info: ReturnType<typeof tileInfo>;
  display: ContextMapDisplay;
}

function BlockItems({ block, display }: { block: ContextMapBlock; display: ContextMapDisplay }) {
  return (
    <>
      {block.items && (
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 border-0 border-t border-solid border-border pt-2">
          {block.items.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              {item.icon}
              {item.label}
            </span>
          ))}
        </div>
      )}
      {block.children?.map((child) => (
        <div key={child.id} className="mt-1 flex justify-between gap-3">
          <span>{child.label}</span>
          <span className="text-muted-foreground">{display.formatValue(child.tokens)}</span>
        </div>
      ))}
    </>
  );
}

function ContextBlockDetail({ block, info, display }: BlockContentProps) {
  return (
    <Popover.Portal>
      <Popover.Positioner
        side="bottom"
        sideOffset={6}
        className="z-(--ui-z-popover) data-[anchor-hidden]:hidden"
      >
        <Popover.Popup
          initialFocus={false}
          className="box-border max-w-[min(17rem,calc(100vw-24px))] rounded-xl border border-solid border-border bg-popover p-3 font-sans text-xs leading-[18px] text-popover-foreground shadow-lg outline-none [overflow-wrap:anywhere]"
        >
          <Popover.Title className="m-0 flex items-center gap-2 text-[13px] font-medium">
            <span
              aria-hidden="true"
              className={cn("size-2 shrink-0 rounded-sm border border-solid", info.tile)}
            />
            {info.label}
          </Popover.Title>
          <Popover.Description className="m-0 mt-0.5 text-muted-foreground tabular-nums">
            {info.category} · {info.usage}
          </Popover.Description>
          {block?.detail && <div className="mt-1 text-muted-foreground">{block.detail}</div>}
          {block && <BlockItems block={block} display={display} />}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}

function BlockLabel({ block, info }: Omit<BlockContentProps, "display">) {
  return (
    <span aria-hidden="true" className={contextMapLabel}>
      <span className="flex min-w-0 items-center gap-1 overflow-hidden text-xs leading-4 font-medium whitespace-nowrap [mask-image:linear-gradient(to_right,black_calc(100%-10px),transparent)]">
        {block?.icon}
        <span>{info.label}</span>
      </span>{" "}
      <span className={contextMapValue}>
        {info.amount}
        {block && <span className={contextMapKind}> · {info.category}</span>}
      </span>
      {block?.children?.length ? <ChildTiles blocks={block.children} /> : null}
    </span>
  );
}

function BlockCell(props: TileProps) {
  const { block, rect, onSelect, selected, display } = props;
  const info = tileInfo(props);
  return (
    <Popover.Root>
      <Popover.Trigger
        type="button"
        openOnHover
        delay={100}
        closeDelay={80}
        style={rectStyle(rect)}
        data-kind={block?.kind ?? "free"}
        data-compacting={block?.compacting ? "" : undefined}
        aria-label={info.name}
        aria-pressed={selected}
        onClick={() => onSelect(block)}
        className={cn(
          contextMapTile,
          info.tile,
          block?.compacting && "motion-safe:animate-pulse",
          CONTEXT_MAP_FOCUS_RING,
        )}
      >
        <BlockLabel block={block} info={info} />
      </Popover.Trigger>
      <ContextBlockDetail info={info} block={block} display={display} />
    </Popover.Root>
  );
}

interface TreemapProps {
  blocks: ContextMapBlock[];
  used: number;
  limit: number;
  selectedId?: string;
  display: ContextMapDisplay;
  onSelect: TileProps["onSelect"];
  compaction?: ContextMapCompaction | null;
}

export function ContextTreemap({
  blocks,
  used,
  limit,
  selectedId,
  display,
  onSelect,
  compaction,
}: TreemapProps) {
  const { ref, aspect } = useMapAspect();
  const visible = blocks.filter((block) => block.tokens > 0);
  const sizes = visible.map((block) => block.tokens);
  if (limit > used) sizes.push(limit - used);
  const rects = layoutTreemap(sizes, aspect);
  return (
    <div
      data-slot="context-map-treemap"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分组表示可选择的树图区域
      role="group"
      aria-label={display.labels.treemapAria}
      className="relative box-border h-[280px] w-full rounded-xl border border-solid border-border bg-card shadow-sm @max-[480px]:h-[240px]"
    >
      <div ref={ref} className="absolute inset-[2.5px]">
        {rects.map((rect, i) => {
          const block = visible[i];
          return (
            <BlockCell
              key={block ? `block:${block.id}` : "free"}
              rect={rect}
              block={block}
              tokens={sizes[i]!}
              limit={limit}
              selected={Boolean(block && selectedId === block.id)}
              display={display}
              onSelect={onSelect}
              outcome={
                compaction && block ? blockOutcomeLabel(compaction, block.id, display) : undefined
              }
            />
          );
        })}
      </div>
    </div>
  );
}
