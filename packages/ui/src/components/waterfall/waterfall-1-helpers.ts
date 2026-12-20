/**
 * Waterfall 数据映射与索引工具：将公开追踪树映射为底座数据结构并构建快速查找表，
 * 以及根节点原生属性的剥离。
 */
import {
  createWaterfallController,
  visibleWaterfallRows,
  type WaterfallController,
  type WaterfallData,
  type WaterfallDataItem,
  type WaterfallDataRow,
} from "@ui-sdk/react/waterfall";
import { useMemo, useState } from "react";
import type { WaterfallBaseProps, WaterfallItem, WaterfallProps } from "./waterfall.types.js";

export const defaultFormatMs = (ms: number): string => {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${Math.round(ms)}ms`;
};

const toSdkSpan = (span: WaterfallItem): WaterfallDataItem => ({
  value: span.value,
  label: span.label,
  start: span.start,
  duration: span.duration,
  children: span.children?.map(toSdkSpan),
});

export const toSdkWaterfallData = (items: WaterfallItem[]): WaterfallData => items.map(toSdkSpan);

export const buildSpanLookup = (items: WaterfallItem[]): Map<string, WaterfallItem> => {
  const map = new Map<string, WaterfallItem>();
  const visit = (list: WaterfallItem[]) => {
    for (const item of list) {
      map.set(item.value, item);
      if (item.children) visit(item.children);
    }
  };
  visit(items);
  return map;
};

export const hasAnySpanMeta = (items: WaterfallItem[]): boolean => {
  for (const item of items) {
    if (item.meta) return true;
    if (item.children && hasAnySpanMeta(item.children)) return true;
  }
  return false;
};

const NO_ITEMS: WaterfallItem[] = [];

type WaterfallModelProps = Pick<
  WaterfallBaseProps,
  "defaultExpanded" | "expanded" | "formatDuration"
> & { items: WaterfallItem[] | undefined };

/** 树表渲染所需的派生模型 */
export interface WaterfallModel {
  controller: WaterfallController;
  activeExpanded: string[];
  setInnerExpanded: (expanded: string[]) => void;
  formatMs: (ms: number) => string;
  sdkItems: WaterfallData;
  spanLookup: Map<string, WaterfallItem>;
  hasMeta: boolean;
  rows: WaterfallDataRow[];
}

export const useWaterfallModel = (props: WaterfallModelProps): WaterfallModel => {
  const items = props.items ?? NO_ITEMS;
  const [controller] = useState(() => createWaterfallController());
  const [innerExpanded, setInnerExpanded] = useState<string[]>(props.defaultExpanded ?? []);
  const activeExpanded = props.expanded ?? innerExpanded;
  const formatMs = props.formatDuration ?? defaultFormatMs;
  const sdkItems = useMemo(() => toSdkWaterfallData(items), [items]);
  const spanLookup = useMemo(() => buildSpanLookup(items), [items]);
  const hasMeta = useMemo(() => hasAnySpanMeta(items), [items]);
  const rows = useMemo(
    () => visibleWaterfallRows(sdkItems, activeExpanded),
    [sdkItems, activeExpanded],
  );

  return {
    controller,
    activeExpanded,
    setInnerExpanded,
    formatMs,
    sdkItems,
    spanLookup,
    hasMeta,
    rows,
  };
};

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
export function nativeShellProps<TSource>(props: WaterfallProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    ariaLabel: _ariaLabel,
    title: _title,
    showControls: _showControls,
    milestones: _milestones,
    range: _range,
    maxTicks: _maxTicks,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}
