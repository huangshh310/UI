// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Sortable：结合精确锁版本 @ui-sdk/core 重排状态机与 motion 弹簧布局过渡的可排序列表，
 * 支持 cards / divided 变体、compact / comfortable 密度、实时序号与键鼠双通道重排。
 */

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
import { type CSSProperties, type ReactNode, useId, useMemo, useState } from "react";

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
    "bg-card hover:bg-secondary/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-[grabbed]:relative data-[grabbed]:z-10 data-[grabbed]:cursor-grabbing data-[grabbed]:bg-signal/10 data-[grabbed]:ring-1 data-[grabbed]:ring-signal/40 data-[grabbed]:ring-inset dark:hover:bg-white/[0.03] dark:data-[grabbed]:bg-signal/18",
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

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SortableLabels extends DataStateLabels {
  /** 列表默认无障碍名称 */
  list: string;
  /** 列表的 aria-roledescription */
  listRole: string;
  /** 条目的 aria-roledescription */
  itemRole: string;
  /** 键盘操作提示（读屏） */
  instructions: string;
  /** 移动后的读屏播报 */
  moved: (title: string, position: number) => string;
  /** 无法定位移动项时的读屏播报 */
  reordered: (count: number) => string;
}

export interface SortableBaseProps extends DataStatusProps {
  /** 受控条目 id 顺序 */
  value?: string[];
  /** 非受控初始顺序；省略时使用 data 的数组顺序 */
  defaultValue?: string[];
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
  /** 列表无障碍名称，默认 labels.list */
  ariaLabel?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<SortableLabels>;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}

export type SortableProps<TSource = SortableItem[]> = SortableBaseProps &
  DataSourceProps<SortableItem[], TSource>;
export const DEFAULT_SORTABLE_LABELS: SortableLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可排序条目",
  list: "可重排列表",
  listRole: "可重排列表",
  itemRole: "可拖拽排序项",
  instructions: "按空格键拿起条目，方向键移动位置，再次按空格放下，按 Escape 取消。",
  moved: (title, position) => `已将「${title}」移动到第 ${position} 位`,
  reordered: (count) => `列表顺序已更新，共 ${count} 项`,
};

const describeMove = (
  prev: string[],
  next: string[],
  itemMap: Map<string, SortableItem>,
  labels: SortableLabels,
): string => {
  for (let i = 0; i < next.length; i += 1) {
    const movedId = next[i];
    if (movedId !== undefined && movedId !== prev[i]) {
      return labels.moved(itemMap.get(movedId)?.title ?? movedId, i + 1);
    }
  }
  return labels.reordered(next.length);
};

/** 保留仍存在的条目顺序，并把新增条目追加到末尾 */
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
      attrs: () => ({ role: "list" }),
    }),
    item: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, part) => ({
        role: "listitem",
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
  itemRole: string;
}

const SortableItemContent = ({
  item,
  index,
  showIndex,
}: {
  item: SortableItem;
  index: number;
  showIndex: boolean;
}) => (
  <>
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
  </>
);

const SortableItemCard = (p: SortableItemCardProps) => (
  <SortableRow
    value={p.item.id}
    aria-roledescription={p.itemRole}
    aria-describedby={p.helpId}
    data-slot="reorder-item"
    render={
      <motion.li layout="position" transition={{ type: "spring", stiffness: 420, damping: 32 }} />
    }
    className={cn(
      SORTABLE_ROW_BASE,
      SORTABLE_ROW_VARIANT[p.variant],
      SORTABLE_ROW_DENSITY[p.density],
    )}
  >
    <SortableItemContent item={p.item} index={p.index} showIndex={p.showIndex} />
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
    itemRole: string;
  },
) =>
  visibleOrder.map((id, idx) => {
    const item = itemMap.get(id);
    return item ? <SortableItemCard key={id} item={item} index={idx} {...opts} /> : null;
  });

/** 维护条目顺序的受控/非受控合并、data 增删同步与无障碍播报文案 */
function useSortableOrder(
  items: SortableItem[],
  props: Pick<SortableBaseProps, "value" | "defaultValue" | "onValueChange">,
  labels: SortableLabels,
) {
  const { value, onValueChange } = props;
  const [innerOrder, setInnerOrder] = useState<string[]>(
    () => props.defaultValue ?? items.map((item) => item.id),
  );
  const [announcement, setAnnouncement] = useState("");
  const itemMap = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const syncedInner = useMemo(
    () => syncItemOrder(innerOrder, items, itemMap),
    [innerOrder, itemMap, items],
  );
  const order = value ?? syncedInner;

  const handleOrderChange = (next: string[]) => {
    if (value === undefined) setInnerOrder(next);
    setAnnouncement(describeMove(order, next, itemMap, labels));
    onValueChange?.(next);
  };

  return { order, itemMap, announcement, handleOrderChange };
}

const EMPTY_ITEMS: SortableItem[] = [];

interface SortableBodyProps {
  props: SortableBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  labels: SortableLabels;
  layout: "list" | "grid";
  containerClass: string;
  rowOptions: {
    variant: SortableVariant;
    density: SortableDensity;
    showIndex: boolean;
    helpId: string;
    itemRole: string;
  };
  state: ReturnType<typeof useSortableOrder>;
}

const SortableBody = ({
  props,
  status,
  labels,
  layout,
  containerClass,
  rowOptions,
  state,
}: SortableBodyProps) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
  >
    <p id={rowOptions.helpId} className="sr-only">
      {labels.instructions}
    </p>
    <output className="sr-only">{state.announcement}</output>
    <SortableRoot
      aria-label={props.ariaLabel ?? labels.list}
      aria-roledescription={labels.listRole}
      value={state.order}
      layout={layout}
      onValueChange={state.handleOrderChange}
      className={containerClass}
    >
      {({ order: visibleOrder }) => renderItems(visibleOrder, state.itemMap, rowOptions)}
    </SortableRoot>
  </DataState>
);

export function Sortable<TSource = SortableItem[]>(props: SortableProps<TSource>) {
  const items = useAdaptedData(props) ?? EMPTY_ITEMS;
  const status = resolveDataStatus(props.status, items.length === 0);
  const { variant = "cards", density = "comfortable", layout = "list", showIndex = false } = props;
  const labels = useMemo(() => ({ ...DEFAULT_SORTABLE_LABELS, ...props.labels }), [props.labels]);
  const helpId = useId();
  const state = useSortableOrder(items, props, labels);
  const containerClass =
    layout === "grid" ? SORTABLE_GRID_CONTAINER[variant] : SORTABLE_CONTAINER[variant];
  const rowOptions = { variant, density, showIndex, helpId, itemRole: labels.itemRole };

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-slot="sortable"
        data-variant={variant}
        data-density={density}
        data-layout={layout}
        data-status={status}
        aria-busy={status === "loading" || undefined}
        className={cn("w-full", props.className)}
        style={props.style}
      >
        <SortableBody
          props={props}
          status={status}
          labels={labels}
          layout={layout}
          containerClass={containerClass}
          rowOptions={rowOptions}
          state={state}
        />
      </div>
    </MotionConfig>
  );
}
