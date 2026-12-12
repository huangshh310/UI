"use client";

/**
 * ContextMap 的矩形树图部件：绝对定位 tile、嵌套子块、空闲区与选中块详情。
 */
import { cn } from "@matt-ui/utils";
import type { ContextMapBlock, ContextMapKind } from "./context-map.types.js";
import { CONTEXT_MAP_FOCUS_RING, CONTEXT_MAP_KIND_META } from "./context-map.variants.js";
import {
  formatContextTokens,
  layoutTreemap,
  sortBlocksByTokens,
  type TreemapRect,
} from "./context-map.utils.js";

/** 树图单元布局变化时的滑动过渡 */
const TILE_GLIDE =
  "transition-[left,top,width,height] duration-300 ease-out motion-reduce:transition-none";

const rectStyle = (rect: TreemapRect) => ({
  left: `${rect.x}%`,
  top: `${rect.y}%`,
  width: `${rect.w}%`,
  height: `${rect.h}%`,
});

/** 嵌套子块：在父 tile 内部按相同切分算法铺满剩余空间，不支持再下一层交互 */
const ChildTiles = ({ blocks }: { blocks: ContextMapBlock[] }) => {
  const sorted = sortBlocksByTokens(blocks);
  const rects = layoutTreemap(sorted.map((child) => ({ id: child.id, value: child.tokens })));
  const byId = new Map(sorted.map((child) => [child.id, child]));
  return (
    <>
      {rects.map((rect) => {
        const child = byId.get(rect.id);
        if (!child) return null;
        return (
          <span
            key={child.id}
            style={rectStyle(rect)}
            className={cn("absolute block p-0.5", TILE_GLIDE)}
          >
            <span
              className={cn(
                "flex h-full w-full flex-col overflow-hidden rounded-md px-1 py-0.5",
                "bg-white/45 dark:bg-white/10",
              )}
            >
              <span className="block truncate text-[8px] font-medium leading-tight">
                {child.label}
              </span>
              {rect.w > 12 && rect.h > 14 && (
                <span className="block truncate font-mono text-[8px] leading-none tabular-nums">
                  {formatContextTokens(child.tokens)}
                </span>
              )}
            </span>
          </span>
        );
      })}
    </>
  );
};

const FreeCell = ({ rect, free }: { rect: TreemapRect; free: number }) => (
  <div aria-hidden="true" style={rectStyle(rect)} className={cn("absolute p-0.5", TILE_GLIDE)}>
    <div className="flex h-full w-full flex-col justify-center gap-0.5 rounded-lg border border-dashed border-border/70 bg-[repeating-linear-gradient(135deg,transparent_0px,transparent_5px,rgba(100,116,139,0.10)_5px,rgba(100,116,139,0.10)_6px)] px-1.5 text-muted-foreground dark:border-white/12">
      <span className="text-[9px] font-medium">空闲</span>
      <span className="font-mono text-[9px] leading-none tabular-nums">
        {formatContextTokens(free)}
      </span>
    </div>
  </div>
);

const BlockTileContent = ({
  rect,
  block,
  meta,
  percent,
  hasChildren,
}: {
  rect: TreemapRect;
  block: ContextMapBlock;
  meta: (typeof CONTEXT_MAP_KIND_META)[ContextMapKind];
  percent: number;
  hasChildren: boolean;
}) => (
  <>
    <span className="sr-only">{meta.label}</span>
    <span className="block origin-top-left truncate text-[10px] font-semibold leading-tight transition-transform duration-200 group-hover:scale-[1.04] motion-reduce:transition-none">
      {block.label}
    </span>
    {rect.h > 12 && (
      <span className="mt-0.5 block truncate font-mono text-[9px] leading-none tabular-nums">
        {formatContextTokens(block.tokens)} · {meta.label}
      </span>
    )}
    {hasChildren && rect.h > 26 && rect.w > 14 && (
      <span className="pointer-events-none absolute inset-x-1 bottom-1 top-7 block">
        <ChildTiles blocks={block.children ?? []} />
      </span>
    )}
    {!hasChildren && <span className="sr-only">{percent}% 窗口</span>}
  </>
);

const BlockCell = ({
  rect,
  block,
  limit,
  selected,
  onSelect,
}: {
  rect: TreemapRect;
  block: ContextMapBlock;
  limit: number;
  selected: boolean;
  onSelect?: (id: string) => void;
}) => {
  const percent = limit > 0 ? Math.round((block.tokens / limit) * 100) : 0;
  const meta = CONTEXT_MAP_KIND_META[block.kind];
  const hasChildren = Boolean(block.children?.length);
  return (
    <div style={rectStyle(rect)} className={cn("absolute p-0.5", TILE_GLIDE)}>
      <button
        type="button"
        aria-pressed={selected}
        data-kind={block.kind}
        data-compacting={block.compacting ? "" : undefined}
        onClick={() => onSelect?.(block.id)}
        className={cn(
          "group relative flex h-full w-full cursor-pointer flex-col justify-start overflow-hidden rounded-lg border border-solid border-transparent px-1.5 py-1 text-left transition-[filter,box-shadow] hover:brightness-[0.97]",
          meta.tile,
          block.compacting && "motion-safe:animate-pulse",
          selected &&
            "border-foreground/35 shadow-[0_0_0_1px_rgba(15,23,42,0.12)] dark:border-white/40",
          CONTEXT_MAP_FOCUS_RING,
        )}
      >
        <BlockTileContent
          rect={rect}
          block={block}
          meta={meta}
          percent={percent}
          hasChildren={hasChildren}
        />
      </button>
    </div>
  );
};

export const ContextTreemap = ({
  blocks,
  limit,
  selectedId,
  onSelect,
}: {
  blocks: ContextMapBlock[];
  limit: number;
  selectedId?: string;
  onSelect?: (id: string) => void;
}) => {
  const used = blocks.reduce((sum, block) => sum + block.tokens, 0);
  const free = Math.max(0, limit - used);
  const sorted = sortBlocksByTokens(blocks);
  const entries = [
    ...sorted.map((block) => ({ id: block.id, value: block.tokens })),
    ...(free > 0 ? [{ id: "__free__", value: free }] : []),
  ];
  const rects = layoutTreemap(entries);
  const blockById = new Map(sorted.map((block) => [block.id, block]));

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 树图容器是 WAI-ARIA group；fieldset 会引入错误的表单联想
      role="group"
      aria-label="上下文占用图"
      className="relative h-56 w-full overflow-hidden rounded-xl border border-solid border-border/60 bg-secondary/30 p-0 dark:border-white/8 dark:bg-white/[0.02]"
    >
      {rects.map((rect) => {
        const block = blockById.get(rect.id);
        return block ? (
          <BlockCell
            key={rect.id}
            rect={rect}
            block={block}
            limit={limit}
            selected={selectedId === block.id}
            onSelect={onSelect}
          />
        ) : (
          <FreeCell key={rect.id} rect={rect} free={free} />
        );
      })}
    </div>
  );
};

const KindLegend = ({ kind }: { kind: ContextMapKind }) => {
  const meta = CONTEXT_MAP_KIND_META[kind];
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
};

export const ContextBlockDetail = ({
  block,
  limit,
}: {
  block?: ContextMapBlock;
  limit: number;
}) => {
  if (!block) {
    return (
      <p className="m-0 px-1 py-2 text-[10px] text-muted-foreground">
        选择一个色块查看它占用了多少窗口。
      </p>
    );
  }
  const percent = limit > 0 ? ((block.tokens / limit) * 100).toFixed(1) : "0";
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-solid border-border/60 bg-secondary/30 px-2.5 py-2 dark:border-white/8 dark:bg-white/[0.025]">
      <KindLegend kind={block.kind} />
      <span className="text-[11px] font-semibold text-foreground">{block.label}</span>
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
        {formatContextTokens(block.tokens)} tokens · {percent}%
      </span>
      {block.detail && (
        <span className="min-w-0 flex-1 truncate text-right text-[10px] text-muted-foreground">
          {block.detail}
        </span>
      )}
    </div>
  );
};
