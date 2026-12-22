// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { LayoutDashboard, Minimize2, Square, Trash2 } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useId,
  useLayoutEffect,
  useMemo,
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
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:-outline-offset-2";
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

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface ContextMapData {
  /** 当前内容块；提供 compaction 时作为「合并后」的兜底 */
  blocks: ContextMapBlock[];
  /** 窗口上限 token */
  limit: number;
  /** 压缩对照；传入 null 显示尚未压缩提示 */
  compaction?: ContextMapCompaction | null;
  /** 可选模型标识 */
  model?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ContextMapLabels extends DataStateLabels {
  title: string;
  usageAria: string;
  treemapAria: string;
  viewBefore: string;
  viewAfter: string;
  freeLabel: string;
  freeKind: string;
  outcomeKept: string;
  outcomeSummarized: string;
  outcomeRemoved: string;
  statKept: (count: number) => string;
  statSummarized: (count: number) => string;
  statRemoved: (count: number) => string;
  saved: (tokens: string) => string;
  notCompacted: string;
  tokensUsage: (amount: string, percentage: string) => string;
  tileAria: (
    label: string,
    amount: string,
    category: string,
    percentage: string,
    kind?: string,
  ) => string;
  kinds: Record<ContextMapKind, string>;
}

export interface ContextMapBaseProps
  extends Omit<ComponentProps<"section">, "title" | "onSelect" | "children">, DataStatusProps {
  /** 面板标题，缺省取 labels.title */
  title?: ReactNode;
  /** 模型标识；传入时覆盖 data.model */
  model?: string;
  /** 模型图标 */
  modelIcon?: ReactNode;
  /** 替代模型与窗口标签的智能体选择控件 */
  agentSelector?: ReactNode;
  /** 受控对照视图 */
  view?: ContextMapView;
  /** 非受控初始视图，默认 after */
  defaultView?: ContextMapView;
  /** 视图切换时触发 */
  onViewChange?: (view: ContextMapView) => void;
  /** 受控当前选中内容块 ID */
  selectedId?: string;
  /** 非受控初始选中内容块 ID */
  defaultSelectedId?: string;
  /** 选中内容块 ID 变化时触发 */
  onSelectedIdChange?: (blockId: string | undefined) => void;
  /** 选中内容块时触发 */
  onSelect?: (blockId: string, block?: ContextMapBlock) => void;
  /** 覆盖 Token 数值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ContextMapLabels>;
}

export type ContextMapProps<TSource = ContextMapData> = ContextMapBaseProps &
  DataSourceProps<ContextMapData, TSource>;
interface ContextMapHeaderProps {
  title: ReactNode;
  model?: string;
  modelIcon?: ReactNode;
  agentSelector?: ReactNode;
  limit?: number;
  used?: number;
  view?: ContextMapView;
  display: ContextMapDisplay;
  onViewChange: (view: ContextMapView) => void;
}

const usageColors = {
  ok: "bg-foreground/5 text-muted-foreground",
  warning: "bg-conflict/10 text-warning",
  critical: "bg-destructive/10 text-destructive",
};

function ContextUsage({
  used,
  limit,
  display,
}: {
  used: number;
  limit: number;
  display: ContextMapDisplay;
}) {
  const percent = limit > 0 ? Math.round((used / limit) * 100) : 0;
  const usedText = display.formatValue(used);
  const limitText = display.formatValue(limit);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 数字同时显示绝对用量与百分比
      role="progressbar"
      aria-label={display.labels.usageAria}
      aria-valuenow={Math.min(used, limit)}
      aria-valuemax={limit}
      aria-valuetext={`${usedText} / ${limitText}`}
      className="flex shrink-0 items-center gap-2.5 text-xs text-muted-foreground tabular-nums @max-[500px]:flex-auto @max-[500px]:justify-between"
    >
      <span>
        {usedText} / {limitText}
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

function ViewToggle({
  view,
  display,
  onViewChange,
}: {
  view?: ContextMapView;
  display: ContextMapDisplay;
  onViewChange: (view: ContextMapView) => void;
}) {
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
          {id === "before" ? display.labels.viewBefore : display.labels.viewAfter}
        </button>
      ))}
    </div>
  );
}

function ContextMapHeader(props: ContextMapHeaderProps) {
  const { title, agentSelector, model, modelIcon, limit, used, display } = props;
  return (
    <header
      data-slot="context-map-header"
      className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[13px] leading-5 @max-[500px]:mb-3"
    >
      <div className="flex min-w-0 max-w-full items-center gap-2">
        <LayoutDashboard aria-hidden="true" size={16} className="shrink-0 text-trail-strong" />
        <h2 className="m-0 truncate text-[13px] font-semibold">{title}</h2>
        {agentSelector ?? (
          <span className="inline-flex min-w-0 items-center gap-1.5 text-muted-foreground">
            {modelIcon}
            {model && <span className="truncate">{model}</span>}
            {limit !== undefined && (
              <span className="rounded-sm bg-foreground/5 px-1.5 text-[11px] leading-[18px] tabular-nums">
                {display.formatValue(limit)}
              </span>
            )}
          </span>
        )}
      </div>
      {used !== undefined && limit !== undefined && (
        <div className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1 @max-[500px]:w-full">
          <ViewToggle view={props.view} display={display} onViewChange={props.onViewChange} />
          <ContextUsage used={used} limit={limit} display={display} />
        </div>
      )}
    </header>
  );
}

type BlockOutcomeKey = "kept" | "summarized" | "removed";

function blockOutcomeKey(data: ContextMapCompaction, id: string): BlockOutcomeKey {
  if (data.summarized?.includes(id)) return "summarized";
  if (data.after.some((block) => block.id === id)) return "kept";
  return "removed";
}

function blockOutcomeLabel(
  data: ContextMapCompaction,
  id: string,
  display: ContextMapDisplay,
): string {
  const key = blockOutcomeKey(data, id);
  if (key === "summarized") return display.labels.outcomeSummarized;
  if (key === "kept") return display.labels.outcomeKept;
  return display.labels.outcomeRemoved;
}

function CompactionStats({
  data,
  display,
}: {
  data: ContextMapCompaction;
  display: ContextMapDisplay;
}) {
  const groups = { kept: 0, summarized: 0, removed: 0 };
  for (const block of data.before) groups[blockOutcomeKey(data, block.id)]++;
  return (
    <>
      <span className="inline-flex items-center gap-1">
        <Square size={10} aria-hidden="true" />
        {display.labels.statKept(groups.kept)}
      </span>
      {groups.summarized > 0 && (
        <span className="inline-flex items-center gap-1">
          <Minimize2 size={11} aria-hidden="true" />
          {display.labels.statSummarized(groups.summarized)}
        </span>
      )}
      {groups.removed > 0 && (
        <span className="inline-flex items-center gap-1">
          <Trash2 size={11} aria-hidden="true" />
          {display.labels.statRemoved(groups.removed)}
        </span>
      )}
    </>
  );
}

function ContextMapFooter({
  compaction,
  saved,
  display,
}: {
  compaction: ContextMapCompaction | null;
  saved: number;
  display: ContextMapDisplay;
}) {
  return (
    <div
      data-slot="context-map-footer"
      className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs leading-[18px] text-muted-foreground tabular-nums"
    >
      {compaction ? (
        <>
          <span className="font-medium text-foreground">
            {display.formatValue(sumContextTokens(compaction.before))} →{" "}
            {display.formatValue(sumContextTokens(compaction.after))}
          </span>
          <CompactionStats data={compaction} display={display} />
          {saved > 0 && <span>{display.labels.saved(display.formatValue(saved))}</span>}
        </>
      ) : (
        display.labels.notCompacted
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

function ContextTreemap({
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
interface ContextMapDisplay {
  labels: ContextMapLabels;
  formatValue: (tokens: number) => string;
}

export const DEFAULT_CONTEXT_MAP_LABELS: ContextMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "上下文",
  usageAria: "上下文占用",
  treemapAria: "上下文占用图",
  viewBefore: "合并前",
  viewAfter: "合并后",
  freeLabel: "空闲",
  freeKind: "可用空间",
  outcomeKept: "已保留",
  outcomeSummarized: "已汇总",
  outcomeRemoved: "已移除",
  statKept: (count) => `保留 ${count} 项`,
  statSummarized: (count) => `汇总 ${count} 项`,
  statRemoved: (count) => `移除 ${count} 项`,
  saved: (tokens) => `已节省 ${tokens}`,
  notCompacted: "尚未压缩，压缩后可在此对比前后用量。",
  tokensUsage: (amount, percentage) => `${amount} tokens · ${percentage}%`,
  tileAria: (label, amount, category, percentage, kind) =>
    `${label} ${amount} · ${category}，${percentage}%${kind ? `，${kind}` : ""}`,
  kinds: {
    system: "系统提示",
    tools: "工具",
    memory: "记忆",
    file: "文件",
    chat: "对话",
    result: "工具结果",
    summary: "摘要",
  },
};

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

export const formatContextMapTokens = (tokens: number): string => {
  if (tokens < 1000) return String(tokens);
  const thousands = tokens / 1000;
  return `${Number(thousands.toFixed(thousands >= 100 ? 0 : 1))}k`;
};

const contextUsageTone = (percent: number): "ok" | "warning" | "critical" => {
  if (percent >= 98) return "critical";
  if (percent >= 85) return "warning";
  return "ok";
};
interface ContextMapStateOptions {
  blocks: ContextMapBlock[];
  compaction?: ContextMapCompaction | null;
  view?: ContextMapView;
  defaultView: ContextMapView;
  onViewChange?: (view: ContextMapView) => void;
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectedIdChange?: (id: string | undefined) => void;
  onSelect?: (id: string, block?: ContextMapBlock) => void;
}

const useContextMapState = ({
  blocks,
  compaction,
  view,
  defaultView,
  onViewChange,
  selectedId,
  defaultSelectedId,
  onSelectedIdChange,
  onSelect,
}: ContextMapStateOptions) => {
  const [innerView, setInnerView] = useState<ContextMapView>(defaultView);
  const [innerSelected, setInnerSelected] = useState<string | undefined>(defaultSelectedId);
  const activeView = view ?? innerView;
  const activeSelected = selectedId !== undefined ? selectedId : innerSelected;
  const activeBlocks = useMemo(
    () => selectContextBlocks(blocks, compaction, activeView),
    [blocks, compaction, activeView],
  );
  const used = useMemo(() => sumContextTokens(activeBlocks), [activeBlocks]);
  const saved = useMemo(() => (compaction ? compactionSaved(compaction) : 0), [compaction]);

  const changeView = (next: ContextMapView) => {
    if (view === undefined) setInnerView(next);
    if (selectedId === undefined) setInnerSelected(undefined);
    onSelectedIdChange?.(undefined);
    onViewChange?.(next);
  };

  const selectBlock = (block: ContextMapBlock | undefined) => {
    const id = block?.id;
    if (selectedId === undefined) setInnerSelected(id);
    onSelectedIdChange?.(id);
    if (id !== undefined) onSelect?.(id, block);
  };

  return {
    activeView,
    activeBlocks,
    used,
    saved,
    selectedId: activeSelected,
    changeView,
    selectBlock,
  };
};
const EMPTY_DATA: ContextMapData = { blocks: [], limit: 0 };

function nativeSectionProps<TSource>(props: ContextMapProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    model: _model,
    modelIcon: _modelIcon,
    agentSelector: _agentSelector,
    view: _view,
    defaultView: _defaultView,
    onViewChange: _onViewChange,
    selectedId: _selectedId,
    defaultSelectedId: _defaultSelectedId,
    onSelectedIdChange: _onSelectedIdChange,
    onSelect: _onSelect,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useMapDisplay<TSource>(props: ContextMapProps<TSource>): ContextMapDisplay {
  const labels = useMemo(
    () => ({
      ...DEFAULT_CONTEXT_MAP_LABELS,
      ...props.labels,
      kinds: { ...DEFAULT_CONTEXT_MAP_LABELS.kinds, ...props.labels?.kinds },
    }),
    [props.labels],
  );
  return { labels, formatValue: props.formatValue ?? formatContextMapTokens };
}

function useMapDerived<TSource>(props: ContextMapProps<TSource>, display: ContextMapDisplay) {
  const adapted = useAdaptedData(props);
  const isEmpty = !adapted || (adapted.blocks.length === 0 && !adapted.compaction);
  const status = resolveDataStatus(props.status, isEmpty);
  const current = adapted ?? EMPTY_DATA;
  const state = useContextMapState({
    blocks: current.blocks,
    compaction: current.compaction,
    view: props.view,
    defaultView: props.defaultView ?? "after",
    onViewChange: props.onViewChange,
    selectedId: props.selectedId,
    defaultSelectedId: props.defaultSelectedId,
    onSelectedIdChange: props.onSelectedIdChange,
    onSelect: props.onSelect,
  });
  const title = props.title ?? display.labels.title;
  const ariaTitle = typeof title === "string" ? title : display.labels.title;
  return { status, settled: status === "success", current, state, title, ariaTitle };
}

const MapBody = ({
  derived: d,
  display,
}: {
  derived: ReturnType<typeof useMapDerived>;
  display: ContextMapDisplay;
}) => (
  <>
    <ContextTreemap
      blocks={d.state.activeBlocks}
      used={d.state.used}
      limit={d.current.limit}
      selectedId={d.state.selectedId}
      display={display}
      onSelect={d.state.selectBlock}
      compaction={d.state.activeView === "before" ? d.current.compaction : undefined}
    />
    {d.current.compaction !== undefined && (
      <ContextMapFooter compaction={d.current.compaction} saved={d.state.saved} display={display} />
    )}
  </>
);

export function ContextMap<TSource = ContextMapData>(props: ContextMapProps<TSource>) {
  const instance = useId();
  const display = useMapDisplay(props);
  const d = useMapDerived(props, display);

  return (
    <section
      aria-label={`${d.ariaTitle} ${instance}`}
      aria-busy={d.status === "loading" || undefined}
      data-slot="context-map"
      data-status={d.status}
      className={cn(
        "@container flex w-full min-w-0 flex-col font-sans text-foreground",
        props.className,
      )}
      {...nativeSectionProps(props)}
    >
      <ContextMapHeader
        title={d.title}
        model={props.model ?? d.current.model}
        modelIcon={props.modelIcon}
        agentSelector={props.agentSelector}
        limit={d.settled ? d.current.limit : undefined}
        used={d.settled ? d.state.used : undefined}
        view={d.settled && d.current.compaction ? d.state.activeView : undefined}
        display={display}
        onViewChange={d.state.changeView}
      />
      <DataState
        status={d.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={display.labels}
        skeletonRows={4}
        className="rounded-xl border border-solid border-border bg-card shadow-sm"
      >
        <MapBody derived={d} display={display} />
      </DataState>
    </section>
  );
}
