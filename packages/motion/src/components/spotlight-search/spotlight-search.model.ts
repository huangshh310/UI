"use client";

import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import { useMemo, useState, type KeyboardEvent } from "react";
import type {
  SpotlightSearchBaseProps,
  SpotlightSearchItem,
  SpotlightSearchLabels,
  SpotlightSearchProps,
} from "./spotlight-search.types.js";

export const DEFAULT_SPOTLIGHT_LABELS: SpotlightSearchLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  dialogTitle: "聚焦搜索",
  trigger: "聚焦搜索",
  inputAriaLabel: "聚焦搜索输入框",
  placeholder: "搜索组件、文档或操作…",
  clearSearch: "清空搜索",
  allCategory: "全部",
  recentPrefix: "最近：",
  noMatch: "未找到匹配结果",
  previewFallback: "按下回车打开详情",
  metaFallback: "回车打开",
  navigateHint: "切换",
  openHint: "打开",
  resultCount: (count) => `${count} 项结果`,
};

export function stripSpotlightProps<TSource>(props: SpotlightSearchProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    query: _query,
    defaultQuery: _defaultQuery,
    onQueryChange: _onQueryChange,
    category: _category,
    defaultCategory: _defaultCategory,
    onCategoryChange: _onCategoryChange,
    triggerLabel: _triggerLabel,
    shortcutHint: _shortcutHint,
    enableGlobalShortcut: _enableGlobalShortcut,
    shortcutKey: _shortcutKey,
    placeholder: _placeholder,
    size: _size,
    showFooter: _showFooter,
    recentQueries: _recentQueries,
    labels: _labels,
    onSelect: _onSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

export function filterSpotlightItems(
  items: readonly SpotlightSearchItem[],
  category: string,
  query: string,
) {
  const q = query.trim().toLowerCase();
  return items.filter(
    (item) =>
      (!category || item.category === category) &&
      (!q || `${item.title} ${item.description ?? ""} ${item.category}`.toLowerCase().includes(q)),
  );
}

export function useSpotlightState(
  items: readonly SpotlightSearchItem[],
  props: SpotlightSearchBaseProps,
) {
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const [innerQuery, setInnerQuery] = useState(props.defaultQuery ?? "");
  const [innerCategory, setInnerCategory] = useState(props.defaultCategory ?? "");
  const [activeIndex, setActiveIndex] = useState(0);
  const isOpen = props.open ?? innerOpen;
  const query = props.query ?? innerQuery;
  const category = props.category ?? innerCategory;
  const categories = useMemo(() => [...new Set(items.map((item) => item.category))], [items]);
  const filtered = useMemo(
    () => filterSpotlightItems(items, category, query),
    [items, category, query],
  );
  const setQuery = (next: string) => {
    if (props.query === undefined) setInnerQuery(next);
    setActiveIndex(0);
    props.onQueryChange?.(next);
  };
  const setCategory = (next: string) => {
    if (props.category === undefined) setInnerCategory(next);
    setActiveIndex(0);
    props.onCategoryChange?.(next);
  };
  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInnerOpen(next);
    if (!next) {
      if (props.query === undefined) setInnerQuery("");
      if (props.category === undefined) setInnerCategory("");
      setActiveIndex(0);
    }
    props.onOpenChange?.(next);
  };
  return {
    isOpen,
    setOpen,
    query,
    setQuery,
    category,
    setCategory,
    activeIndex,
    setActiveIndex,
    categories,
    filtered,
  };
}

export function handleInputNavigation(
  event: KeyboardEvent<HTMLInputElement>,
  filtered: readonly SpotlightSearchItem[],
  activeIndex: number,
  setActiveIndex: (next: number) => void,
  onChoose: (item: SpotlightSearchItem) => void,
) {
  if (filtered.length === 0) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    setActiveIndex((activeIndex + 1) % filtered.length);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length);
  } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
    event.preventDefault();
    const target = filtered[Math.min(activeIndex, filtered.length - 1)];
    if (target) onChoose(target);
  }
}
