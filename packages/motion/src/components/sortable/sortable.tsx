"use client";

/**
 * Sortable：结合精确锁版本 @ui-sdk/core 重排状态机与 motion 弹簧布局过渡的可排序列表，
 * 支持 cards / divided 变体、compact / comfortable 密度、实时序号与键鼠双通道重排。
 */
import {
  createChange,
  createReorder,
  createRovingFocus,
  definePrimitive,
  type ChangeDetails,
  type ReorderDraft,
} from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { GripVertical } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { DEFAULT_SORTABLE_LABELS, describeMove, syncItemOrder } from "./sortable.model.js";
import type {
  SortableBaseProps,
  SortableDensity,
  SortableItem,
  SortableLabels,
  SortableProps,
  SortableVariant,
} from "./sortable.types.js";
import {
  SORTABLE_CONTAINER,
  SORTABLE_GRID_CONTAINER,
  SORTABLE_ROW_BASE,
  SORTABLE_ROW_DENSITY,
  SORTABLE_ROW_VARIANT,
} from "./sortable.variants.js";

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
