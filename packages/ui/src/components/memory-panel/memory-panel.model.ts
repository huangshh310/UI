/**
 * MemoryPanel 的数据与状态模型：受控 / 非受控列表、撤销窗口、分组与文案上下文。
 */
import { createContext, useContext, useEffect, useState } from "react";
import { useAdaptedData } from "../data-state/index.js";
import type { MemoryPanelItem, MemoryPanelLabels, MemoryPanelProps } from "./memory-panel.types.js";
import { DEFAULT_MEMORY_PANEL_LABELS } from "./memory-panel.variants.js";

/** 面板内部各部件共享的已合并文案 */
export const MemoryLabelsContext = createContext<MemoryPanelLabels>(DEFAULT_MEMORY_PANEL_LABELS);

export const useMemoryLabels = () => useContext(MemoryLabelsContext);

const EMPTY: readonly MemoryPanelItem[] = [];

const defaultFormatDate = (date: Date) =>
  date.toLocaleDateString(undefined, { month: "long", day: "numeric" });

interface Forgotten {
  item: MemoryPanelItem;
  position: number;
}

export interface MemoryActions {
  add: (text: string, category: string) => MemoryPanelItem;
  edit: (item: MemoryPanelItem, text: string) => void;
  pause: (item: MemoryPanelItem) => void;
  forget: (item: MemoryPanelItem) => void;
  restore: () => void;
}

function useUndo(undoFor: number) {
  const [last, remember] = useState<Forgotten>();
  useEffect(() => {
    if (!last) return;
    const timer = setTimeout(() => remember(undefined), undoFor);
    return () => clearTimeout(timer);
  }, [last, undoFor]);
  return { last, remember };
}

/** 记忆列表的受控 / 非受控合并：传入 data 即受控，变更只经 onDataChange 回传 */
function useItemsState<TSource>(props: MemoryPanelProps<TSource>) {
  const adapted = useAdaptedData(props);
  const [local, setLocal] = useState(props.defaultData ?? EMPTY);
  const controlled = props.data !== undefined;
  const items = controlled ? (adapted ?? EMPTY) : local;
  const change = (next: MemoryPanelItem[]) => {
    if (!controlled) setLocal(next);
    props.onDataChange?.(next);
  };
  return { items, change };
}

export function usePanelItems<TSource>(
  props: MemoryPanelProps<TSource>,
  undoFor: number,
  addedSource: string,
) {
  const { items, change } = useItemsState(props);
  const { last, remember } = useUndo(undoFor);
  const formatDate = props.formatDate ?? defaultFormatDate;
  const actions: MemoryActions = {
    add(text, category) {
      const date = formatDate(new Date());
      const item = { id: crypto.randomUUID(), text, category, date, source: addedSource };
      change([...items, item]);
      props.onAdd?.(item);
      return item;
    },
    edit(item, text) {
      if (item.text === text) return;
      change(items.map((entry) => (entry.id === item.id ? { ...entry, text } : entry)));
      props.onEdit?.(item.id, text);
    },
    pause(item) {
      const paused = !item.paused;
      change(items.map((entry) => (entry.id === item.id ? { ...entry, paused } : entry)));
      props.onPause?.(item.id, paused);
    },
    forget(item) {
      const position = items.findIndex((entry) => entry.id === item.id);
      if (position < 0) return;
      remember(undoFor > 0 ? { item, position } : undefined);
      change(items.filter((entry) => entry.id !== item.id));
      props.onForget?.(item.id);
    },
    restore() {
      if (!last) return;
      remember(undefined);
      const next = items.slice();
      next.splice(last.position, 0, last.item);
      change(next);
      props.onRestore?.(last.item);
    },
  };
  const forgotten =
    last && !items.some((entry) => entry.id === last.item.id) ? last.item : undefined;
  return { items, actions, forgotten };
}

export interface MemoryGroup {
  category: string;
  entries: MemoryPanelItem[];
}

export function groupMemories(items: readonly MemoryPanelItem[], categories?: readonly string[]) {
  const groups = new Map<string, MemoryGroup>();
  for (const category of categories ?? []) groups.set(category, { category, entries: [] });
  let paused = 0;
  for (const item of items) {
    if (item.paused) paused++;
    const group = groups.get(item.category);
    if (group) group.entries.push(item);
    else groups.set(item.category, { category: item.category, entries: [item] });
  }
  return { groups, paused };
}
