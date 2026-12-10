// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Sortable：结合精确锁版本 @ui-sdk/core 重排状态机与 motion 弹簧布局过渡的可排序列表，
 * 支持 cards / divided 变体、compact / comfortable 密度、实时序号与键鼠双通道重排。
 */

import { cn } from "@/lib/utils";
import {
  createChange,
  createReorder,
  createRovingFocus,
  definePrimitive,
  type ChangeDetails,
  type ReorderDraft,
} from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { GripVertical } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { type ReactNode, useId, useMemo, useState } from "react";

export const SORTABLE_CONTAINER: Record<SortableVariant, string> = {
  cards: "m-0 flex list-none flex-col gap-2 p-0",
  divided:
    "m-0 flex list-none flex-col divide-y divide-border/80 overflow-hidden rounded-2xl border border-solid border-border/80 bg-card p-0 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:divide-white/10 dark:border-white/12",
};

/** grid 布局下覆盖容器排版：两列起步、宽屏三列，网格项天然不需分隔线 */
export const SORTABLE_GRID_CONTAINER: Record<SortableVariant, string> = {
  cards: "m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3",
  divided:
    "m-0 grid list-none grid-cols-2 gap-px overflow-hidden rounded-2xl border border-solid border-border/80 bg-border/60 p-0 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:grid-cols-3 dark:border-white/12 dark:bg-white/10",
};

export const SORTABLE_ROW_BASE =
  "group flex cursor-grab items-center gap-3 outline-none select-none transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast)";

export const SORTABLE_ROW_VARIANT: Record<SortableVariant, string> = {
  cards:
    "rounded-xl border border-solid border-border/80 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-foreground/22 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 data-[grabbed]:z-10 data-[grabbed]:cursor-grabbing data-[grabbed]:border-signal data-[grabbed]:shadow-[0_10px_24px_-6px_rgba(0,0,0,0.16)] data-[grabbed]:ring-2 data-[grabbed]:ring-signal/25 dark:border-white/12 dark:hover:border-white/22 dark:data-[grabbed]:shadow-[0_12px_28px_-6px_rgba(0,0,0,0.6)]",
  divided:
    "bg-card hover:bg-secondary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[grabbed]:relative data-[grabbed]:z-10 data-[grabbed]:cursor-grabbing data-[grabbed]:bg-signal/10 data-[grabbed]:ring-1 data-[grabbed]:ring-signal/40 data-[grabbed]:ring-inset dark:hover:bg-white/[0.03] dark:data-[grabbed]:bg-signal/18",
};

export const SORTABLE_ROW_DENSITY: Record<SortableDensity, string> = {
  compact: "px-3 py-2",
  comfortable: "px-3.5 py-2.5",
};
export type SortableVariant = "cards" | "divided";

export type SortableDensity = "compact" | "comfortable";

/**
 * 布局模式："list" 单列纵向列表；"grid" 多列网格平铺，
 * 拖拽按最近邻二维落点插入，方向键上下按列数跨行换位。
 */
export type SortableLayout = "list" | "grid";

export interface SortableItem {
  id: string;
  title: string;
  subtitle?: string;
  /** 装饰性图标，渲染于 aria-hidden 容器内，不得放入可交互元素 */
  icon?: ReactNode;
  badge?: string;
  /** 行尾操作区：可放按钮等交互控件（如跨组移动），渲染于装饰容器之外 */
  actions?: ReactNode;
}

export interface SortableProps {
  /** 待排序条目（顺序按 value 决定，未传 value 时使用本数组顺序） */
  items: SortableItem[];
  /** 受控条目 id 顺序 */
  value?: string[];
  /** 顺序提交回调 */
  onValueChange?: (nextIds: string[]) => void;
  /** 容器外观：独立卡片组或发丝分隔列表 */
  variant?: SortableVariant;
  /** 条目间距密度 */
  density?: SortableDensity;
  /** 布局模式：单列列表或多列网格 */
  layout?: SortableLayout;
  /** 是否显示实时顺序编号（01 / 02 / ...） */
  showIndex?: boolean;
  /** 列表无障碍名称 */
  ariaLabel?: string;
  /** 自定义类名 */
  className?: string;
}
interface SortableOptions {
  value?: string[];
  defaultValue?: string[];
  layout?: "list" | "grid";
  onValueChange?: (value: string[], details: ChangeDetails<string>) => void;
}

const sortablePrimitive = definePrimitive({
  name: "matt-sortable",
  options: { value: "list", defaultValue: "list", layout: "string", onValueChange: "callback" },
  controlled: ["value"],
  state: (options: SortableOptions) => ({
    value: options.value ?? options.defaultValue ?? [],
    moving: null as ReorderDraft | null,
    focused: null as string | null,
  }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange(context);
    const isGrid = () => context.options().layout === "grid";
    const roving = createRovingFocus(context, {
      slot: "item",
      key: "focused",
      orientation: () => (isGrid() ? "both" : "vertical"),
    });
    const reorder = createReorder(context, {
      slot: "item",
      key: "value",
      draft: "moving",
      orientation: () => (isGrid() ? "grid" : "vertical"),
      set: (value, details) => change("value", value, details),
    });
    return { roving, reorder };
  },
  slots: (slot) => ({
    root: slot({
      state: (state, part) => ({ order: part.api.reorder.order(state) }),
      attrs: () => ({ role: "list", "aria-roledescription": "可重排列表" }),
    }),
    item: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, part) => ({
        role: "listitem",
        "aria-roledescription": "可拖拽排序项",
        tabindex: part.api.roving.tabIndex(state, part),
        "data-grabbed": state.moving?.key === part.key ? "" : undefined,
      }),
      on: {
        keydown: (event, { el, api, key }) =>
          api.reorder.keydown(event, key) || api.roving.keydown(event, el!),
        pointerdown: (event, { api, key }) => api.reorder.pointerdown(event, key),
      },
      bind: (el, part) => {
        const cleanups = [part.api.roving.bind(el, part), part.api.reorder.bind(el, part)];
        return () => cleanups.forEach((cleanup) => cleanup());
      },
    }),
  }),
});

const { Root: SortableRoot, Item: SortableRow } = createParts(sortablePrimitive, {
  root: "ul",
  item: "li",
});

interface SortableItemCardProps {
  item: SortableItem;
  index: number;
  variant: SortableVariant;
  density: SortableDensity;
  showIndex: boolean;
  helpId: string;
}

const SortableItemCard = ({
  item,
  index,
  variant,
  density,
  showIndex,
  helpId,
}: SortableItemCardProps) => (
  <SortableRow
    value={item.id}
    aria-describedby={helpId}
    data-slot="reorder-item"
    render={
      <motion.li layout="position" transition={{ type: "spring", stiffness: 420, damping: 32 }} />
    }
    className={cn(SORTABLE_ROW_BASE, SORTABLE_ROW_VARIANT[variant], SORTABLE_ROW_DENSITY[density])}
  >
    <span
      aria-hidden="true"
      className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-(--ui-duration-fast) group-hover:text-foreground group-data-[grabbed]:text-signal"
    >
      <GripVertical focusable="false" className="size-4" />
    </span>
    {showIndex && (
      <span
        aria-hidden="true"
        className="w-5 shrink-0 font-mono text-[11px] font-medium text-muted-foreground tabular-nums"
      >
        {String(index + 1).padStart(2, "0")}
      </span>
    )}
    {item.icon && (
      <span aria-hidden="true" className="inline-flex shrink-0 items-center text-muted-foreground">
        {item.icon}
      </span>
    )}
    {item.actions}
    <div className="min-w-0 flex-1">
      <p className="m-0 truncate font-sans text-sm font-medium text-foreground">{item.title}</p>
      {item.subtitle && (
        <p className="m-0 truncate text-xs text-muted-foreground">{item.subtitle}</p>
      )}
    </div>
    {item.badge && (
      <span className="shrink-0 rounded-md border border-solid border-border/80 bg-secondary/70 px-2 py-0.5 font-mono text-[11px] text-muted-foreground dark:border-white/12 dark:bg-white/[0.06]">
        {item.badge}
      </span>
    )}
  </SortableRow>
);

const renderItems = (
  visibleOrder: string[],
  itemMap: Map<string, SortableItem>,
  opts: {
    variant: SortableVariant;
    density: SortableDensity;
    showIndex: boolean;
    helpId: string;
  },
) =>
  visibleOrder.map((id, idx) => {
    const item = itemMap.get(id);
    return item ? <SortableItemCard key={id} item={item} index={idx} {...opts} /> : null;
  });

const describeMove = (
  prev: string[],
  next: string[],
  itemMap: Map<string, SortableItem>,
): string => {
  for (let i = 0; i < next.length; i += 1) {
    if (next[i] !== prev[i]) {
      const movedId = next[i]!;
      const title = itemMap.get(movedId)?.title ?? movedId;
      return `已将「${title}」移动到第 ${i + 1} 位`;
    }
  }
  return `列表顺序已更新，共 ${next.length} 项`;
};

const syncItemOrder = (
  innerOrder: string[],
  items: SortableItem[],
  itemMap: Map<string, SortableItem>,
) => {
  const valid = innerOrder.filter((id) => itemMap.has(id));
  const seen = new Set(valid);
  const added = items.filter((item) => !seen.has(item.id)).map((item) => item.id);
  return [...valid, ...added];
};

/** 维护条目顺序的受控/非受控合并、items 增删同步与无障碍播报文案 */
function useSortableOrder(
  items: SortableItem[],
  value: string[] | undefined,
  onValueChange: SortableProps["onValueChange"],
) {
  const [innerOrder, setInnerOrder] = useState<string[]>(() => items.map((item) => item.id));
  const [announcement, setAnnouncement] = useState("");
  const itemMap = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const syncedInner = useMemo(
    () => syncItemOrder(innerOrder, items, itemMap),
    [innerOrder, itemMap, items],
  );
  const order = value ?? syncedInner;

  const handleOrderChange = (next: string[]) => {
    if (value === undefined) setInnerOrder(next);
    setAnnouncement(describeMove(order, next, itemMap));
    onValueChange?.(next);
  };

  return { order, itemMap, announcement, handleOrderChange };
}

export const Sortable = ({
  items,
  value,
  onValueChange,
  variant = "cards",
  density = "comfortable",
  layout = "list",
  showIndex = false,
  ariaLabel = "可重排列表",
  className,
}: SortableProps) => {
  const helpId = useId();
  const { order, itemMap, announcement, handleOrderChange } = useSortableOrder(
    items,
    value,
    onValueChange,
  );
  const containerClass =
    layout === "grid" ? SORTABLE_GRID_CONTAINER[variant] : SORTABLE_CONTAINER[variant];

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-slot="sortable"
        data-variant={variant}
        data-density={density}
        data-layout={layout}
        className={cn("w-full", className)}
      >
        <p id={helpId} className="sr-only">
          按空格键拿起条目，方向键移动位置，再次按空格放下，按 Escape 取消。
        </p>
        <output className="sr-only">{announcement}</output>
        <SortableRoot
          aria-label={ariaLabel}
          value={order}
          layout={layout}
          onValueChange={handleOrderChange}
          className={containerClass}
        >
          {({ order: visibleOrder }) =>
            renderItems(visibleOrder, itemMap, { variant, density, showIndex, helpId })
          }
        </SortableRoot>
      </div>
    </MotionConfig>
  );
};
