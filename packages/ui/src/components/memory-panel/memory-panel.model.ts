import { useEffect, useState } from "react";
import type { MemoryPanelItem, MemoryPanelProps } from "./memory-panel.types.js";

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

export function usePanelItems(props: MemoryPanelProps, undoFor: number, addedSource: string) {
  const [local, setLocal] = useState(props.memories);
  const items = props.onChange ? props.memories : local;
  const change = props.onChange ?? setLocal;
  const { last, remember } = useUndo(undoFor);
  const actions: MemoryActions = {
    add(text, category) {
      const date = new Date().toLocaleDateString("zh-CN", { month: "long", day: "numeric" });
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
