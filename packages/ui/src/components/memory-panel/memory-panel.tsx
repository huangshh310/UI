"use client";

import { cn } from "@matt-ui/utils";
import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { MemoryFilter } from "./memory-panel.controls.js";
import { AddMemory, MemoryFooter, PanelHeader } from "./memory-panel.frame.js";
import { MemoryList } from "./memory-panel.list.js";
import { groupMemories, usePanelItems, type MemoryActions } from "./memory-panel.model.js";
import type { MemoryPanelItem, MemoryPanelProps } from "./memory-panel.types.js";
import { memoryPanelMotion, memoryPanelStyles } from "./memory-panel.variants.js";

type FocusRequest = { kind: "new" | "undo" } | { kind: "row"; id: string; reveal?: boolean };

function focusTarget(root: HTMLDivElement, request: FocusRequest) {
  if (request.kind !== "row") return root.querySelector<HTMLElement>(`[data-mp-${request.kind}]`);
  for (const row of root.querySelectorAll<HTMLElement>("[data-mp-item]")) {
    if (row.dataset.mpItem !== request.id || row.inert) continue;
    if (request.reveal) row.dataset.mpEnter = "";
    return row.querySelector<HTMLElement>("[data-mp-edit]");
  }
  return null;
}

function usePanelFocus(root: RefObject<HTMLDivElement | null>) {
  const pending = useRef<FocusRequest | null>(null);
  useLayoutEffect(() => {
    if (!root.current || !pending.current) return;
    const target =
      focusTarget(root.current, pending.current) ??
      root.current.querySelector<HTMLElement>("[data-mp-new]");
    pending.current = null;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "nearest" });
  });
  return (request: FocusRequest) => {
    pending.current = request;
  };
}

interface PanelView {
  selected: string | null;
  query: string | null;
  editing: string | null;
  creating: boolean;
}
const initialView: PanelView = { selected: null, query: null, editing: null, creating: false };

function useFilters(root: RefObject<HTMLDivElement | null>, setView: (next: PanelView) => void) {
  function filter(next: PanelView) {
    const list = root.current?.querySelector<HTMLElement>("[data-mp-list]");
    if (list) list.scrollTop = 0;
    setView(next);
  }
  return {
    choose: (category: string | null) => filter({ ...initialView, selected: category }),
    search: (query: string | null) => filter({ ...initialView, query }),
  };
}

function usePanelView(
  actions: MemoryActions,
  forgotten: MemoryPanelItem | undefined,
  items: readonly MemoryPanelItem[],
) {
  const [view, setView] = useState(initialView);
  const root = useRef<HTMLDivElement>(null);
  const focus = usePanelFocus(root);
  const filters = useFilters(root, setView);
  const { editing, selected } = view;
  if (editing !== null && !items.some((item) => item.id === editing))
    setView({ ...view, editing: null });
  function reveal(item: MemoryPanelItem) {
    setView({ ...initialView, selected: selected === null ? null : item.category });
    focus({ kind: "row", id: item.id, reveal: true });
  }
  return {
    root,
    view,
    ...filters,
    edit(id: string | null) {
      if (id === null && editing !== null) focus({ kind: "row", id: editing });
      setView({ ...view, editing: id, creating: false });
    },
    add: {
      start: () => setView({ ...view, editing: null, creating: true }),
      cancel() {
        setView({ ...view, creating: false });
        focus({ kind: "new" });
      },
      save(text: string, category: string) {
        reveal(actions.add(text, category));
      },
    },
    commands: {
      ...actions,
      forget(item: MemoryPanelItem) {
        focus({ kind: "undo" });
        actions.forget(item);
      },
    },
    restore() {
      if (forgotten) {
        actions.restore();
        reveal(forgotten);
      }
    },
  };
}

function usePanelSwitch({ defaultEnabled = true, enabled, onEnabledChange }: MemoryPanelProps) {
  const [local, setLocal] = useState(defaultEnabled);
  const active = enabled ?? local;
  const toggle = (next: boolean) => {
    if (enabled === undefined) setLocal(next);
    onEnabledChange?.(next);
  };
  return { active, toggle };
}

function PanelBody(props: MemoryPanelProps) {
  const {
    title = "记忆",
    undoFor = 5000,
    addedSource = "手动添加",
    categories,
    maxHeight = 360,
  } = props;
  const { active, toggle } = usePanelSwitch(props);
  const { items, actions, forgotten } = usePanelItems(props, undoFor, addedSource);
  const { groups, paused } = useMemo(() => groupMemories(items, categories), [items, categories]);
  const state = usePanelView(actions, forgotten, items);
  const { root, view, choose, search, edit, add, commands, restore } = state;
  const { query, creating, editing } = view;
  const selected = view.selected !== null && groups.has(view.selected) ? view.selected : null;
  const shared = { groups, selected };
  const summary = { count: items.length, enabled: active };
  return (
    <div ref={root}>
      <PanelHeader {...summary} title={title} toggle={toggle} disabled={props.disabled} />
      <MemoryFilter {...shared} {...{ choose, query, search }} total={items.length} />
      <MemoryList
        {...shared}
        maxHeight={maxHeight}
        enabled={active}
        actions={commands}
        editing={editing}
        edit={edit}
        needle={query?.trim() ?? ""}
      />
      <AddMemory {...shared} {...add} creating={creating} />
      <MemoryFooter
        {...summary}
        paused={paused}
        editing={editing !== null}
        creating={creating}
        forgotten={forgotten}
        restore={restore}
        action={props.action}
      />
    </div>
  );
}

function panelProps({
  memories,
  onChange,
  onAdd,
  onEdit,
  onPause,
  onForget,
  onRestore,
  enabled,
  defaultEnabled,
  onEnabledChange,
  categories,
  title,
  maxHeight,
  undoFor,
  addedSource,
  action,
  ...native
}: MemoryPanelProps) {
  const panel = {
    memories,
    onChange,
    onAdd,
    onEdit,
    onPause,
    onForget,
    onRestore,
    enabled,
    defaultEnabled,
    onEnabledChange,
    categories,
    title,
    maxHeight,
    undoFor,
    addedSource,
    action,
    disabled: native.disabled,
  };
  return { native, panel };
}

export function MemoryPanel(props: MemoryPanelProps) {
  const { native, panel } = panelProps(props);
  return (
    <fieldset
      aria-label={props.title ?? "记忆"}
      {...native}
      data-slot="memory-panel"
      className={cn(memoryPanelStyles.root, props.className)}
    >
      <style>{memoryPanelMotion}</style>
      <PanelBody {...panel} />
    </fieldset>
  );
}
