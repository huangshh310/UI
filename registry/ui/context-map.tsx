// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { LayoutDashboard, Minimize2, Square, Trash2 } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export const CONTEXT_MAP_KIND_META: Record<ContextMapKind, { label: string; tile: string }> = {
  system: { label: "系统提示", tile: "border-foreground/10 bg-foreground/5 text-muted-foreground" },
  tools: {
    label: "工具",
    tile: "border-trail/25 bg-trail/[.075] text-[color:color-mix(in_srgb,var(--color-trail-strong)_80%,var(--color-foreground))]",
  },
  memory: { label: "记忆", tile: "border-context-file/25 bg-context-file/10 text-info" },
  file: {
    label: "文件",
    tile: "border-trail/25 bg-trail/[.075] text-[color:color-mix(in_srgb,var(--color-trail-strong)_88%,var(--color-foreground))]",
  },
  chat: { label: "对话", tile: "border-context-file/25 bg-context-file/[.085] text-info" },
  result: { label: "工具结果", tile: "border-conflict/30 bg-conflict/[.105] text-warning" },
  summary: { label: "摘要", tile: "border-context-summary/30 bg-context-summary/10 text-success" },
};

export const contextMapFree =
  "border-dashed border-foreground/15 bg-[repeating-linear-gradient(135deg,transparent_0_6px,color-mix(in_srgb,var(--color-foreground)_5%,transparent)_6px_7px)] text-muted-foreground";
export const CONTEXT_MAP_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2";
export const contextMapTile =
  "absolute m-0 box-border flex min-h-0 min-w-0 cursor-pointer appearance-none items-start overflow-hidden rounded-md border border-solid p-0 text-left font-sans [container-type:size] transition-[left,top,width,height,box-shadow] duration-(--ui-duration-slow) ease-out hover:ring-1 hover:ring-current/40 aria-pressed:ring-1 aria-pressed:ring-current motion-reduce:transition-none";
export const contextMapLabel =
  "hidden box-border w-full min-w-0 flex-col pl-2 pt-1.5 [@container(min-width:47px)_and_(min-height:24px)]:flex";
export const contextMapValue =
  "hidden overflow-hidden whitespace-nowrap text-[11.5px] leading-[15px] tabular-nums [@container(min-height:38px)]:block";
export const contextMapKind = "hidden [@container(min-width:110px)]:inline";
export const contextMapChildren =
  "absolute inset-x-1 top-11 bottom-1 hidden [@container(min-width:86px)_and_(min-height:78px)]:block";
/** 内容类型，决定色块 */
export type ContextMapKind = "system" | "tools" | "memory" | "file" | "chat" | "result" | "summary";

/** 一个占用块 */
export interface ContextMapBlock {
  /** 稳定标识 */
  id: string;
  /** 名称 */
  label: string;
  /** 类型 */
  kind: ContextMapKind;
  /** 占用 token 数 */
  tokens: number;
  /** 补充说明 */
  detail?: string;
  icon?: ReactNode;
  items?: { label: string; icon?: ReactNode }[];
  /** 嵌套子块（如文件下的每个文档），面积按 token 占比在大块内部细分 */
  children?: ContextMapBlock[];
  /** 压缩过渡中：块闪烁提示即将被合并 */
  compacting?: boolean;
}

/** 压缩前后的对照数据 */
export interface ContextMapCompaction {
  /** 压缩前的内容块 */
  before: ContextMapBlock[];
  /** 压缩后的内容块 */
  after: ContextMapBlock[];
  /** 节省的 token 数；缺省时按前后差值计算 */
  saved?: number;
  summarized?: string[];
}

/** 对照视图 */
export type ContextMapView = "before" | "after";

export interface ContextMapProps extends Omit<ComponentProps<"section">, "title" | "onSelect"> {
  /** 当前内容块；提供 compaction 时作为「合并后」的兜底 */
  blocks: ContextMapBlock[];
  /** 窗口上限 token */
  limit: number;
  /** 模型标识 */
  model?: string;
  /** 模型图标 */
  modelIcon?: ReactNode;
  agentSelector?: ReactNode;
  /** 压缩对照 */
  compaction?: ContextMapCompaction | null;
  /** 受控对照视图 */
  view?: ContextMapView;
  /** 非受控初始视图，默认 after */
  defaultView?: ContextMapView;
  /** 视图切换时触发 */
  onViewChange?: (view: ContextMapView) => void;
  /** 选中内容块时触发 */
  onSelect?: (blockId: string) => void;
  /** 面板标题，默认「上下文」 */
  title?: string;
}
type HeaderProps = Pick<
  ContextMapProps,
  "title" | "model" | "modelIcon" | "agentSelector" | "limit" | "view"
> & {
  used: number;
  onViewChange: (view: ContextMapView) => void;
};

const usageColors = {
  ok: "bg-foreground/5 text-muted-foreground",
  warning: "bg-conflict/10 text-warning",
  critical: "bg-destructive/10 text-destructive",
};

function ContextUsage({ used, limit }: Pick<HeaderProps, "used" | "limit">) {
  const value = useTweenedNumber(used);
  const percent = limit > 0 ? Math.round((value / limit) * 100) : 0;
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 数字同时显示绝对用量与百分比
      role="progressbar"
      aria-label="上下文占用"
      aria-valuenow={Math.min(used, limit)}
      aria-valuemax={limit}
      aria-valuetext={`${formatContextTokens(used)} / ${formatContextTokens(limit)}`}
      className="flex shrink-0 items-center gap-2.5 text-xs text-muted-foreground tabular-nums @max-[500px]:flex-auto @max-[500px]:justify-between"
    >
      <span>
        {formatContextTokens(value)} / {formatContextTokens(limit)}
      </span>
      <span
        className={cn(
          "rounded-sm px-1.5 text-[11.5px] leading-5 font-medium",
          usageColors[contextUsageTone(percent)],
        )}
      >
        {percent}%
      </span>
    </div>
  );
}

function ViewToggle({ view, onViewChange }: Pick<HeaderProps, "view" | "onViewChange">) {
  if (!view) return null;
  return (
    <div className="flex rounded-md bg-foreground/5 p-0.5">
      {(["before", "after"] as const).map((id) => (
        <button
          type="button"
          key={id}
          aria-pressed={view === id}
          onClick={() => onViewChange(id)}
          className={cn(
            "cursor-pointer appearance-none rounded-sm border-0 bg-transparent px-2 py-0 font-sans text-[11.5px] leading-5 whitespace-nowrap text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm",
            CONTEXT_MAP_FOCUS_RING,
          )}
        >
          {id === "before" ? "合并前" : "合并后"}
        </button>
      ))}
    </div>
  );
}

function ContextMapHeader(props: HeaderProps) {
  const { title, agentSelector, model, modelIcon, limit } = props;
  return (
    <header className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[13px] leading-5 @max-[500px]:mb-3">
      <div className="flex min-w-0 max-w-full items-center gap-2">
        <LayoutDashboard aria-hidden="true" size={16} className="shrink-0 text-trail-strong" />
        <h2 className="m-0 truncate text-[13px] font-semibold">{title}</h2>
        {agentSelector ?? (
          <span className="inline-flex min-w-0 items-center gap-1.5 text-muted-foreground">
            {modelIcon}
            {model && <span className="truncate">{model}</span>}
            <span className="rounded-sm bg-foreground/5 px-1.5 text-[11px] leading-[18px] tabular-nums">
              {formatContextTokens(limit)}
            </span>
          </span>
        )}
      </div>
      <div className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1 @max-[500px]:w-full">
        <ViewToggle view={props.view} onViewChange={props.onViewChange} />
        <ContextUsage used={props.used} limit={limit} />
      </div>
    </header>
  );
}

function blockOutcome(data: ContextMapCompaction, id: string) {
  if (data.summarized?.includes(id)) return "已汇总";
  if (data.after.some((block) => block.id === id)) return "已保留";
  return "已移除";
}

function CompactionStats({ data }: { data: ContextMapCompaction }) {
  const groups = { 已保留: 0, 已汇总: 0, 已移除: 0 };
  for (const block of data.before) groups[blockOutcome(data, block.id)]++;
  return (
    <>
      <span className="inline-flex items-center gap-1">
        <Square size={10} aria-hidden="true" />
        保留 {groups.已保留} 项
      </span>
      {groups.已汇总 > 0 && (
        <span className="inline-flex items-center gap-1">
          <Minimize2 size={11} aria-hidden="true" />
          汇总 {groups.已汇总} 项
        </span>
      )}
      {groups.已移除 > 0 && (
        <span className="inline-flex items-center gap-1">
          <Trash2 size={11} aria-hidden="true" />
          移除 {groups.已移除} 项
        </span>
      )}
    </>
  );
}

function ContextMapFooter({
  compaction,
  saved,
}: {
  compaction: ContextMapCompaction | null;
  saved: number;
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs leading-[18px] text-muted-foreground tabular-nums">
      {compaction ? (
        <>
          <span className="font-medium text-foreground">
            {formatContextTokens(sumContextTokens(compaction.before))} →{" "}
            {formatContextTokens(sumContextTokens(compaction.after))}
          </span>
          <CompactionStats data={compaction} />
          {saved > 0 && <span>已节省 {formatContextTokens(saved)}</span>}
        </>
      ) : (
        "尚未压缩，压缩后可在此对比前后用量。"
      )}
    </div>
  );
}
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
  onSelect: (id: string | undefined) => void;
}

const freeSpace = { label: "可用空间", tile: contextMapFree };

function tileInfo({ block, limit, tokens, outcome }: TileProps) {
  const { label: kind, tile } = block ? CONTEXT_MAP_KIND_META[block.kind] : freeSpace;
  const percentage = limit > 0 ? ((tokens / limit) * 100).toFixed(1) : "0";
  const label = block?.label ?? "空闲";
  const amount = formatContextTokens(tokens);
  const category = outcome ?? kind;
  return {
    label,
    amount,
    category,
    name: `${label} ${amount} · ${category}，${percentage}%${outcome ? `，${kind}` : ""}`,
    tile,
    usage: `${amount} tokens · ${percentage}%`,
  };
}

interface BlockContentProps {
  block: TileProps["block"];
  info: ReturnType<typeof tileInfo>;
}

function ContextBlockDetail({ block, info }: BlockContentProps) {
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
          {block && <BlockItems block={block} />}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}

function BlockItems({ block }: { block: ContextMapBlock }) {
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
          <span className="text-muted-foreground">{formatContextTokens(child.tokens)}</span>
        </div>
      ))}
    </>
  );
}

function BlockLabel({ block, info }: BlockContentProps) {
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
  const { block, rect, onSelect, selected } = props;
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
        onClick={() => onSelect(block?.id)}
        className={cn(
          contextMapTile,
          info.tile,
          block?.compacting && "motion-safe:animate-pulse",
          CONTEXT_MAP_FOCUS_RING,
        )}
      >
        <BlockLabel block={block} info={info} />
      </Popover.Trigger>
      <ContextBlockDetail info={info} block={block} />
    </Popover.Root>
  );
}

interface TreemapProps {
  blocks: ContextMapBlock[];
  used: number;
  limit: number;
  selectedId?: string;
  onSelect: TileProps["onSelect"];
  compaction?: ContextMapCompaction | null;
}

function ContextTreemap({ blocks, used, limit, selectedId, onSelect, compaction }: TreemapProps) {
  const { ref, aspect } = useMapAspect();
  const visible = blocks.filter((block) => block.tokens > 0);
  const sizes = visible.map((block) => block.tokens);
  if (limit > used) sizes.push(limit - used);
  const rects = layoutTreemap(sizes, aspect);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分组表示可选择的树图区域
      role="group"
      aria-label="上下文占用图"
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
              selected={!!block && selectedId === block.id}
              onSelect={onSelect}
              outcome={compaction && block ? blockOutcome(compaction, block.id) : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}
interface TreemapRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// 按输入顺序寻找最接近一半面积的分界，避免某一轮用量变化导致相邻色块交换位置。
function layoutTreemap(values: number[], aspect: number): TreemapRect[] {
  const offsets = [0];
  for (const value of values) offsets.push(offsets.at(-1)! + value);
  const rects: TreemapRect[] = [];
  function divide(start: number, end: number, rect: TreemapRect) {
    if (end - start === 1) {
      rects.push(rect);
      return;
    }
    const { x, y, w, h } = rect;
    const half = (offsets[start]! + offsets[end]!) / 2;
    let cut = start + 1;
    while (cut + 1 < end && (offsets[cut]! + offsets[cut + 1]!) / 2 < half) cut++;
    const ratio = (offsets[cut]! - offsets[start]!) / (offsets[end]! - offsets[start]!);
    if (w * aspect >= h) {
      const width = w * ratio;
      divide(start, cut, { x, y, w: width, h });
      divide(cut, end, { x: x + width, y, w: w - width, h });
    } else {
      const height = h * ratio;
      divide(start, cut, { x, y, w, h: height });
      divide(cut, end, { x, y: y + height, w, h: h - height });
    }
  }
  if (values.length) divide(0, values.length, { x: 0, y: 0, w: 100, h: 100 });
  return rects;
}

const sumContextTokens = (blocks: ContextMapBlock[]): number =>
  blocks.reduce((sum, block) => sum + Math.max(0, block.tokens), 0);

const selectContextBlocks = (
  blocks: ContextMapBlock[],
  compaction: ContextMapCompaction | null | undefined,
  view: ContextMapView,
): ContextMapBlock[] => (compaction ? compaction[view] : blocks);

const compactionSaved = (compaction: ContextMapCompaction): number =>
  compaction.saved ??
  Math.max(0, sumContextTokens(compaction.before) - sumContextTokens(compaction.after));

const formatContextTokens = (tokens: number): string => {
  if (tokens < 1000) return String(tokens);
  const thousands = tokens / 1000;
  return `${Number(thousands.toFixed(thousands >= 100 ? 0 : 1))}k`;
};

const contextUsageTone = (percent: number): "ok" | "warning" | "critical" => {
  if (percent >= 98) return "critical";
  if (percent >= 85) return "warning";
  return "ok";
};
const useTweenedNumber = (target: number, duration = 450): number => {
  const [value, setValue] = useState(target);
  const [anim, setAnim] = useState<{ from: number; target: number } | null>(null);

  const reduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 渲染期派生（React 认可的 adjust-state-during-render 模式）：
  // 目标变化时以当前展示值为起点登记新补间，进行中的动画得以平滑续接；
  // reduced-motion 直接对齐终值。登记后的重渲染在提交前完成，effect 只按最终 anim 运行一次。
  if (anim?.target !== target) {
    if (reduced) {
      if (value !== target) setValue(target);
      if (anim !== null) setAnim(null);
    } else {
      setAnim({ from: value, target });
    }
  }

  useEffect(() => {
    if (!anim || reduced) return undefined;
    const { from, target: end } = anim;
    if (from === end) return undefined;
    const start = performance.now();
    let frame = 0;
    const step = (time: number) => {
      const progress = Math.min(1, (time - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setValue(progress >= 1 ? end : Math.round(from + (end - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [anim, reduced, duration]);

  return value;
};

interface ContextMapStateOptions {
  blocks: ContextMapBlock[];
  compaction?: ContextMapCompaction | null;
  view?: ContextMapView;
  defaultView: ContextMapView;
  onViewChange?: (view: ContextMapView) => void;
  onSelect?: (id: string) => void;
}

const useContextMapState = ({
  blocks,
  compaction,
  view,
  defaultView,
  onViewChange,
  onSelect,
}: ContextMapStateOptions) => {
  const [innerView, setInnerView] = useState<ContextMapView>(defaultView);
  const [innerSelected, setInnerSelected] = useState<string | undefined>(undefined);
  const activeView = view ?? innerView;
  const activeBlocks = selectContextBlocks(blocks, compaction, activeView);
  const used = sumContextTokens(activeBlocks);
  const saved = compaction ? compactionSaved(compaction) : 0;

  const changeView = (next: ContextMapView) => {
    if (view === undefined) setInnerView(next);
    setInnerSelected(undefined);
    onViewChange?.(next);
  };

  const selectBlock = (id: string | undefined) => {
    setInnerSelected(id);
    if (id !== undefined) onSelect?.(id);
  };

  return {
    activeView,
    activeBlocks,
    used,
    saved,
    selectedId: innerSelected,
    changeView,
    selectBlock,
  };
};
export const ContextMap = ({
  blocks,
  limit,
  model,
  modelIcon,
  agentSelector,
  compaction,
  view,
  defaultView = "after",
  onViewChange,
  onSelect,
  title = "上下文",
  className,
  ...props
}: ContextMapProps) => {
  const instance = useId();
  const options = { blocks, compaction, view, defaultView, onViewChange, onSelect };
  const state = useContextMapState(options);
  return (
    <section
      aria-label={`${title} ${instance}`}
      data-slot="context-map"
      className={cn("@container flex w-full min-w-0 flex-col font-sans text-foreground", className)}
      {...props}
    >
      <ContextMapHeader
        title={title}
        model={model}
        modelIcon={modelIcon}
        agentSelector={agentSelector}
        used={state.used}
        limit={limit}
        view={compaction ? state.activeView : undefined}
        onViewChange={state.changeView}
      />
      <ContextTreemap
        blocks={state.activeBlocks}
        used={state.used}
        limit={limit}
        selectedId={state.selectedId}
        onSelect={state.selectBlock}
        compaction={state.activeView === "before" ? compaction : undefined}
      />
      {compaction !== undefined && <ContextMapFooter compaction={compaction} saved={state.saved} />}
    </section>
  );
};
