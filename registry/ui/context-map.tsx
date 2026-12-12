// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ContextMap：用矩形树图展示上下文窗口被系统提示、工具、记忆、文件与对话占用的比例。
 * tile 面积正比 token 数、按类别取 pastel 配色并以 300ms 过渡平滑滑动；头部用量数字滚动补间。
 * 提供压缩对照时可在「合并前 / 合并后」之间切换，空闲空间以斜纹虚线保留。
 */

import { cn } from "@/lib/utils";
import { Cpu } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useId, useState } from "react";

export const CONTEXT_MAP_KIND_META: Record<
  ContextMapKind,
  { label: string; tile: string; chip: string; dot: string }
> = {
  system: {
    label: "系统提示",
    tile: "bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-200",
    chip: "bg-violet-200 dark:bg-violet-400/40",
    dot: "bg-violet-500 dark:bg-violet-400",
  },
  tools: {
    label: "工具定义",
    tile: "bg-teal-100 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200",
    chip: "bg-teal-200 dark:bg-teal-400/40",
    dot: "bg-teal-500 dark:bg-teal-400",
  },
  memory: {
    label: "记忆",
    tile: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
    chip: "bg-amber-200 dark:bg-amber-400/40",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  file: {
    label: "文件",
    tile: "bg-pink-100 text-pink-800 dark:bg-pink-400/15 dark:text-pink-200",
    chip: "bg-pink-200 dark:bg-pink-400/40",
    dot: "bg-pink-500 dark:bg-pink-400",
  },
  chat: {
    label: "对话",
    tile: "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200",
    chip: "bg-sky-200 dark:bg-sky-400/40",
    dot: "bg-sky-500 dark:bg-sky-400",
  },
  result: {
    label: "工具结果",
    tile: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
    chip: "bg-emerald-200 dark:bg-emerald-400/40",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
  summary: {
    label: "摘要",
    tile: "bg-slate-200 text-slate-700 dark:bg-slate-400/20 dark:text-slate-200",
    chip: "bg-slate-300 dark:bg-slate-400/40",
    dot: "bg-slate-500 dark:bg-slate-400",
  },
};

export const CONTEXT_MAP_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card";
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
  /** 压缩对照 */
  compaction?: ContextMapCompaction;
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
const ContextMapShell = ({
  title,
  className,
  children,
  ...props
}: ComponentProps<"section"> & { title: string }) => {
  const landmarkId = useId();
  return (
    <section
      data-slot="context-map"
      aria-label={`${title} ${landmarkId}`}
      className={cn(
        "flex w-full flex-col gap-2.5 rounded-2xl border border-solid border-border/75 bg-card p-3 font-sans text-foreground shadow-sm dark:border-white/10",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
};

const TONE_BAR = {
  ok: "bg-foreground",
  warning: "bg-amber-500",
  critical: "bg-rose-500",
} as const;

/** 模型徽章：模型名缺失时整体不渲染 */
const ModelBadge = ({ model, icon }: { model: string; icon?: ReactNode }) => (
  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-solid border-border/75 bg-card px-2 py-0.5 font-mono text-[10px] text-foreground dark:border-white/10">
    {icon ?? <Cpu aria-hidden="true" className="size-3 text-muted-foreground" />}
    {model}
  </span>
);

const VIEW_OPTIONS = [
  { id: "before", label: "合并前" },
  { id: "after", label: "合并后" },
] as const;

/** 合并前 / 合并后切换 */
const ViewToggle = ({
  view,
  onChange,
}: {
  view: ContextMapView;
  onChange: (view: ContextMapView) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分段切换是 WAI-ARIA group；fieldset 会引入错误的表单联想
    role="group"
    aria-label="压缩对照"
    className="inline-flex items-center gap-0.5 rounded-lg border border-solid border-border/75 bg-card p-0.5 dark:border-white/10"
  >
    {VIEW_OPTIONS.map((item) => (
      <button
        key={item.id}
        type="button"
        aria-pressed={view === item.id}
        onClick={() => onChange(item.id)}
        className={cn(
          "inline-flex h-6 cursor-pointer items-center rounded-md border-0 px-2 text-[10px] font-medium transition-colors",
          view === item.id
            ? "bg-foreground text-background"
            : "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
          CONTEXT_MAP_FOCUS_RING,
        )}
      >
        {item.label}
      </button>
    ))}
  </div>
);

/** 类别图例：与 tile 同色系的小色块加名称 */
const LegendChips = ({ kinds }: { kinds: ContextMapKind[] }) => (
  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
    {kinds.map((kind) => {
      const meta = CONTEXT_MAP_KIND_META[kind];
      return (
        <span
          key={kind}
          className="inline-flex items-center gap-1 text-[9px] text-muted-foreground"
        >
          <span aria-hidden="true" className={cn("size-2 rounded-[3px]", meta.chip)} />
          {meta.label}
        </span>
      );
    })}
  </div>
);

/** 上下文占用轨道 */
const UsageBar = ({ used, limit, percent }: { used: number; limit: number; percent: number }) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 占用条使用定制高度与颜色，原生 progress 无法跨浏览器保持一致外观
    role="progressbar"
    aria-label="上下文占用"
    aria-valuemin={0}
    aria-valuemax={limit}
    aria-valuenow={used}
    aria-valuetext={`${formatContextTokens(used)} / ${formatContextTokens(limit)}`}
    className="h-1 w-full overflow-hidden rounded-full bg-foreground/8 dark:bg-foreground/12"
  >
    <div
      className={cn(
        "h-full rounded-full transition-[width] duration-(--ui-duration-slow) motion-reduce:transition-none",
        TONE_BAR[contextUsageTone(percent)],
      )}
      style={{ width: `${percent}%` }}
    />
  </div>
);

const UsageStats = ({
  used,
  limit,
  percent,
  saved,
}: {
  used: number;
  limit: number;
  percent: number;
  saved?: number;
}) => (
  <div className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
    <span className="font-mono tabular-nums">
      {formatContextTokens(used)} / {formatContextTokens(limit)}
    </span>
    <span className="flex items-center gap-1.5">
      {saved !== undefined && saved > 0 && (
        <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 font-mono font-medium text-emerald-800 tabular-nums dark:bg-emerald-500/14 dark:text-emerald-200">
          已节省 {formatContextTokens(saved)}
        </span>
      )}
      <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono font-medium text-foreground tabular-nums">
        {percent}%
      </span>
    </span>
  </div>
);

const ContextMapHeader = ({
  title,
  model,
  modelIcon,
  used,
  limit,
  onViewChange,
  view,
  saved,
  kinds,
}: {
  title: string;
  model?: string;
  modelIcon?: ReactNode;
  used: number;
  limit: number;
  view?: ContextMapView;
  saved?: number;
  kinds: ContextMapKind[];
  onViewChange?: (view: ContextMapView) => void;
}) => {
  const tweenedUsed = useTweenedNumber(used);
  const percent = limit > 0 ? Math.min(100, Math.round((tweenedUsed / limit) * 100)) : 0;
  return (
    <header className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          {model && <ModelBadge model={model} icon={modelIcon} />}
          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
            {formatContextTokens(limit)} 窗口
          </span>
        </div>
        <div className="flex items-center gap-2">
          <LegendChips kinds={kinds} />
          {view && onViewChange && <ViewToggle view={view} onChange={onViewChange} />}
        </div>
      </div>
      <UsageStats used={tweenedUsed} limit={limit} percent={percent} saved={saved} />
      <UsageBar used={used} limit={limit} percent={percent} />
    </header>
  );
};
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

const ContextTreemap = ({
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

const ContextBlockDetail = ({ block, limit }: { block?: ContextMapBlock; limit: number }) => {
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
interface TreemapEntry {
  id: string;
  value: number;
}

interface TreemapRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * 递归对半切分布局：每次沿长边把剩余块分成面积接近两组，交替切换切分方向。
 * 输入按面积从大到小排序后，结果接近方形且大块优先占据主位。
 */
const layoutTreemap = (entries: TreemapEntry[]): TreemapRect[] => {
  if (entries.length === 0) return [];
  const safe = entries.map((entry) => ({ ...entry, value: Math.max(entry.value, 0) }));
  const total = safe.reduce((sum, entry) => sum + entry.value, 0);
  const normalized = total > 0 ? safe : safe.map((entry) => ({ ...entry, value: 1 }));
  const result: TreemapRect[] = [];

  const build = (
    items: typeof normalized,
    x: number,
    y: number,
    w: number,
    h: number,
    vertical: boolean,
  ) => {
    if (items.length === 0) return;
    if (items.length === 1) {
      result.push({ id: items[0]!.id, x, y, w, h });
      return;
    }
    const sum = items.reduce((acc, item) => acc + item.value, 0);
    let acc = 0;
    let split = 1;
    for (let i = 0; i < items.length - 1; i += 1) {
      acc += items[i]!.value;
      split = i + 1;
      if (acc >= sum / 2) break;
    }
    const first = items.slice(0, split);
    const second = items.slice(split);
    const firstSum = first.reduce((sub, item) => sub + item.value, 0);
    const ratio = sum > 0 ? firstSum / sum : first.length / items.length;
    if (vertical) {
      build(first, x, y, w * ratio, h, !vertical);
      build(second, x + w * ratio, y, w * (1 - ratio), h, !vertical);
    } else {
      build(first, x, y, w, h * ratio, !vertical);
      build(second, x, y + h * ratio, w, h * (1 - ratio), !vertical);
    }
  };

  build(normalized, 0, 0, 100, 100, true);
  return result;
};

const sortBlocksByTokens = (blocks: ContextMapBlock[]): ContextMapBlock[] =>
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig lib 目标为 ES2022，克隆后使用 sort 保持兼容
  [...blocks].sort((a, b) => b.tokens - a.tokens);

const sumContextTokens = (blocks: ContextMapBlock[]): number =>
  blocks.reduce((sum, block) => sum + block.tokens, 0);

/** 合并对照存在时按视图取块，否则始终展示原始块 */
const selectContextBlocks = (
  blocks: ContextMapBlock[],
  compaction: ContextMapCompaction | undefined,
  view: ContextMapView,
): ContextMapBlock[] => {
  if (!compaction) return blocks;
  return view === "before" ? compaction.before : compaction.after;
};

/** 合并节省量：显式值优先，否则按前后差值计算 */
const compactionSaved = (compaction: ContextMapCompaction): number =>
  compaction.saved ??
  Math.max(0, sumContextTokens(compaction.before) - sumContextTokens(compaction.after));

const formatContextTokens = (tokens: number): string => {
  if (tokens >= 1000) {
    const thousands = tokens / 1000;
    return Number.isInteger(thousands) ? `${thousands}k` : `${thousands.toFixed(1)}k`;
  }
  return `${tokens}`;
};

const contextUsageTone = (percent: number): "ok" | "warning" | "critical" => {
  if (percent >= 90) return "critical";
  if (percent >= 70) return "warning";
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
  compaction?: ContextMapCompaction;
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
  const selectedId = innerSelected ?? activeBlocks[0]?.id;
  const selectedBlock = activeBlocks.find((block) => block.id === selectedId);

  const changeView = (next: ContextMapView) => {
    if (view === undefined) setInnerView(next);
    setInnerSelected(undefined);
    onViewChange?.(next);
  };

  const selectBlock = (id: string) => {
    setInnerSelected(id);
    onSelect?.(id);
  };

  return {
    activeView,
    activeBlocks,
    used,
    saved,
    selectedId,
    selectedBlock,
    changeView,
    selectBlock,
  };
};
/** 收集当前块树中出现的类别，用于图例 */
const collectKinds = (blocks: ContextMapBlock[]): ContextMapKind[] => {
  const kinds: ContextMapKind[] = [];
  const walk = (list: ContextMapBlock[]) => {
    list.forEach((block) => {
      if (!kinds.includes(block.kind)) kinds.push(block.kind);
      if (block.children) walk(block.children);
    });
  };
  walk(blocks);
  return kinds;
};

export const ContextMap = ({
  blocks,
  limit,
  model,
  modelIcon,
  compaction,
  view,
  defaultView = "after",
  onViewChange,
  onSelect,
  title = "上下文",
  className,
  ...props
}: ContextMapProps) => {
  const state = useContextMapState({
    blocks,
    compaction,
    view,
    defaultView,
    onViewChange,
    onSelect,
  });

  return (
    <ContextMapShell title={title} className={className} {...props}>
      <ContextMapHeader
        title={title}
        model={model}
        modelIcon={modelIcon}
        used={state.used}
        limit={limit}
        view={compaction ? state.activeView : undefined}
        saved={compaction ? state.saved : undefined}
        kinds={collectKinds(state.activeBlocks)}
        onViewChange={compaction ? state.changeView : undefined}
      />
      <ContextTreemap
        blocks={state.activeBlocks}
        limit={limit}
        selectedId={state.selectedId}
        onSelect={state.selectBlock}
      />
      <ContextBlockDetail block={state.selectedBlock} limit={limit} />
    </ContextMapShell>
  );
};
