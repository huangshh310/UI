"use client";

import { cn } from "@matt-ui/utils";
import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { DataState, resolveDataStatus } from "../data-state/index.js";
import { MemoryFilter } from "./memory-panel.controls.js";
import { AddMemory, MemoryFooter, PanelHeader } from "./memory-panel.frame.js";
import { MemoryList } from "./memory-panel.list.js";
import {
  MemoryLabelsContext,
  groupMemories,
  usePanelItems,
  type MemoryActions,
} from "./memory-panel.model.js";
import type { MemoryPanelItem, MemoryPanelProps } from "./memory-panel.types.js";
import {
  DEFAULT_MEMORY_PANEL_LABELS,
  memoryPanelMotion,
  memoryPanelStyles,
} from "./memory-panel.variants.js";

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

function usePanelSwitch<TSource>({
  defaultEnabled = true,
  enabled,
  onEnabledChange,
}: MemoryPanelProps<TSource>) {
  const [local, setLocal] = useState(defaultEnabled);
  const active = enabled ?? local;
  const toggle = (next: boolean) => {
    if (enabled === undefined) setLocal(next);
    onEnabledChange?.(next);
  };
  return { active, toggle };
}

function PanelDataRegion<TSource>({
  props,
  resolved,
  labels,
  shared,
  active,
  count,
  state,
}: {
  props: MemoryPanelProps<TSource>;
  resolved: ReturnType<typeof resolveDataStatus>;
  labels: typeof DEFAULT_MEMORY_PANEL_LABELS;
  shared: { groups: ReturnType<typeof groupMemories>["groups"]; selected: string | null };
  active: boolean;
  count: number;
  state: Omit<ReturnType<typeof usePanelView>, "root">;
}) {
  const { view, choose, search, edit, commands } = state;
  return (
    <DataState
      status={resolved}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      className={cn(memoryPanelStyles.divider, "min-h-32 px-4 py-6")}
    >
      <MemoryFilter {...shared} choose={choose} query={view.query} search={search} total={count} />
      <MemoryList
        {...shared}
        maxHeight={props.maxHeight ?? 360}
        enabled={active}
        actions={commands}
        editing={view.editing}
        edit={edit}
        needle={view.query?.trim() ?? ""}
      />
    </DataState>
  );
}

function PanelBottomControls({
  shared,
  state,
  count,
  enabled,
  paused,
  forgotten,
  action,
}: {
  shared: { groups: ReturnType<typeof groupMemories>["groups"]; selected: string | null };
  state: Omit<ReturnType<typeof usePanelView>, "root">;
  count: number;
  enabled: boolean;
  paused: number;
  forgotten: MemoryPanelItem | undefined;
  action: MemoryPanelProps["action"];
}) {
  return (
    <>
      <AddMemory {...shared} {...state.add} creating={state.view.creating} />
      <MemoryFooter
        count={count}
        enabled={enabled}
        paused={paused}
        editing={state.view.editing !== null}
        creating={state.view.creating}
        forgotten={forgotten}
        restore={state.restore}
        action={action}
      />
    </>
  );
}

function PanelBody<TSource>(props: MemoryPanelProps<TSource>) {
  const { title = "记忆", undoFor = 5000, addedSource = "手动添加", categories } = props;
  const labels = useMemo(
    () => ({ ...DEFAULT_MEMORY_PANEL_LABELS, ...props.labels }),
    [props.labels],
  );
  const { active, toggle } = usePanelSwitch(props);
  const { items, actions, forgotten } = usePanelItems(props, undoFor, addedSource);
  const { groups, paused } = useMemo(() => groupMemories(items, categories), [items, categories]);
  const { root, ...state } = usePanelView(actions, forgotten, items);
  const selected =
    state.view.selected !== null && groups.has(state.view.selected) ? state.view.selected : null;
  const shared = { groups, selected };
  const resolved = resolveDataStatus(props.status, items.length === 0);
  const interactive = resolved === "success" || resolved === "empty";
  return (
    <MemoryLabelsContext value={labels}>
      <div ref={root}>
        <PanelHeader
          count={items.length}
          enabled={active}
          title={title}
          toggle={toggle}
          disabled={props.disabled}
        />
        <PanelDataRegion
          props={props}
          resolved={resolved}
          labels={labels}
          shared={shared}
          active={active}
          count={items.length}
          state={state}
        />
        {interactive && (
          <PanelBottomControls
            shared={shared}
            state={state}
            count={items.length}
            enabled={active}
            paused={paused}
            forgotten={forgotten}
            action={props.action}
          />
        )}
      </div>
    </MemoryLabelsContext>
  );
}

function omitPanelProps<TSource>(props: MemoryPanelProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    defaultData: _defaultData,
    onDataChange: _onDataChange,
    onAdd: _onAdd,
    onEdit: _onEdit,
    onPause: _onPause,
    onForget: _onForget,
    onRestore: _onRestore,
    enabled: _enabled,
    defaultEnabled: _defaultEnabled,
    onEnabledChange: _onEnabledChange,
    categories: _categories,
    title: _title,
    maxHeight: _maxHeight,
    undoFor: _undoFor,
    addedSource: _addedSource,
    formatDate: _formatDate,
    action: _action,
    labels: _labels,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    className: _className,
    ...native
  } = props;
  return native;
}

export function MemoryPanel<TSource = MemoryPanelItem[]>(props: MemoryPanelProps<TSource>) {
  const native = omitPanelProps(props);
  return (
    <fieldset
      aria-label={props.title ?? "记忆"}
      {...native}
      data-slot="memory-panel"
      className={cn(memoryPanelStyles.root, props.className)}
    >
      <style>{memoryPanelMotion}</style>
      <PanelBody {...props} />
    </fieldset>
  );
}
