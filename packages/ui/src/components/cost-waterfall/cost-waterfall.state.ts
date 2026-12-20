/**
 * CostWaterfall 的受控/非受控交互状态与键盘树导航。
 */
import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  costModel,
  DEFAULT_COST_WATERFALL_LABELS,
  elapsedTime,
  formatWaterfallAmount,
  tokenCount,
  type WaterfallRow,
} from "./cost-waterfall.model.js";
import type {
  CostMode,
  CostStep,
  CostWaterfallBaseProps,
  CostWaterfallLabels,
  CostWaterfallRunStatus,
} from "./cost-waterfall.types.js";

function useCostValue<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [local, setLocal] = useState(initial);
  return [
    value === undefined ? local : value,
    (next: T) => {
      if (value === undefined) setLocal(next);
      onChange?.(next);
    },
  ] as const;
}

function useRowFocus(rows: WaterfallRow[]) {
  const [active, setActive] = useState<string>();
  const activeId = rows.some((row) => row.step.id === active) ? active : rows[0]?.step.id;
  const tree = useRef<HTMLDivElement>(null);
  const requested = useRef<string | null>(null);

  function focusRow(id: string) {
    let item: HTMLElement | undefined;
    for (const node of tree.current?.children ?? []) {
      if (node instanceof HTMLElement && node.dataset.step === id) {
        item = node;
        break;
      }
    }
    if (!item) {
      requested.current = id;
      return;
    }
    requested.current = null;
    item.focus({ preventScroll: true });
    item.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }

  useLayoutEffect(() => {
    if (requested.current) focusRow(requested.current);
  });

  return { tree, activeId, setActive, focusRow };
}

export interface CostTreeOptions extends Pick<
  CostWaterfallBaseProps,
  | "runStatus"
  | "mode"
  | "defaultMode"
  | "onModeChange"
  | "collapsed"
  | "defaultCollapsed"
  | "onCollapsedChange"
  | "openId"
  | "defaultOpenId"
  | "onOpenChange"
  | "formatValue"
  | "formatTokens"
  | "formatDuration"
  | "labels"
> {
  steps: CostStep[];
}

export interface CostTreeFormatters {
  formatValue: (amount: number) => string;
  formatTokens: (tokens: number) => string;
  formatDuration: (ms: number) => string;
  labels: CostWaterfallLabels;
}

function useCostSettings(options: CostTreeOptions) {
  const [mode, setMode] = useCostValue<CostMode>(
    options.mode,
    options.defaultMode ?? "cost",
    options.onModeChange,
  );
  const [collapsed, setCollapsed] = useCostValue<string[]>(
    options.collapsed,
    options.defaultCollapsed ?? [],
    options.onCollapsedChange,
  );
  const [openId, setOpen] = useCostValue<string | null>(
    options.openId,
    options.defaultOpenId ?? null,
  );
  const model = useMemo(
    () => costModel(options.steps, mode, collapsed),
    [options.steps, mode, collapsed],
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_COST_WATERFALL_LABELS, ...options.labels }),
    [options.labels],
  );
  return {
    mode,
    setMode,
    model,
    openId,
    setOpen,
    collapsed,
    setCollapsed,
    runStatus: options.runStatus,
    onOpenChange: options.onOpenChange,
    formatValue: options.formatValue ?? formatWaterfallAmount,
    formatTokens: options.formatTokens ?? tokenCount,
    formatDuration: options.formatDuration ?? elapsedTime,
    labels,
  };
}

export function useCostTree(options: CostTreeOptions) {
  const settings = useCostSettings(options);
  const { model, openId, setOpen, collapsed, setCollapsed, onOpenChange } = settings;
  const runState: CostWaterfallRunStatus = settings.runStatus ?? model.runStatus;
  const focus = useRowFocus(model.rows);

  function show(step: CostStep | null) {
    const id = step?.id ?? null;
    if (id === openId) return;
    setOpen(id);
    if (step) onOpenChange?.(id, step);
    else onOpenChange?.(null);
  }

  function locate() {
    if (!model.top) return;
    const path = new Set<string>();
    for (let parent = model.top.parent; parent; parent = parent.parent) path.add(parent.step.id);
    if (collapsed.some((id) => path.has(id))) {
      setCollapsed(collapsed.filter((id) => !path.has(id)));
    }
    show(model.top.step);
    focus.focusRow(model.top.step.id);
  }

  function fold(row: WaterfallRow) {
    const id = row.step.id;
    focus.focusRow(id);
    setCollapsed(row.folded ? collapsed.filter((key) => key !== id) : [...collapsed, id]);
  }

  return {
    mode: settings.mode,
    setMode: settings.setMode,
    model,
    runState,
    ...focus,
    show,
    locate,
    fold,
    openId,
    formatValue: settings.formatValue,
    formatTokens: settings.formatTokens,
    formatDuration: settings.formatDuration,
    labels: settings.labels,
  };
}

export type CostTreeState = ReturnType<typeof useCostTree>;

function treeTarget(
  key: string,
  row: WaterfallRow,
  index: number,
  { model: { rows }, fold }: CostTreeState,
) {
  switch (key) {
    case "ArrowDown":
      return rows[index + 1];
    case "ArrowUp":
      return rows[index - 1];
    case "ArrowRight":
      if (!row.descendants) return;
      if (row.folded) return fold(row);
      return rows[index + 1];
    case "ArrowLeft":
      if (row.descendants && !row.folded) return fold(row);
      return row.parent;
    default:
      return false;
  }
}

export function navigate(
  event: KeyboardEvent<HTMLDivElement>,
  row: WaterfallRow,
  index: number,
  view: CostTreeState,
) {
  const { openId, show, focusRow } = view;
  if (event.key === "Escape" && openId !== null) {
    event.preventDefault();
    show(null);
    focusRow(row.step.id);
    return;
  }
  if (event.target !== event.currentTarget) return;

  if (["Enter", " "].includes(event.key)) {
    event.preventDefault();
    show(openId === row.step.id ? null : row.step);
    return;
  }
  const target =
    event.key === "Home"
      ? view.model.rows[0]
      : event.key === "End"
        ? view.model.rows.at(-1)
        : treeTarget(event.key, row, index, view);
  if (target === false) return;
  event.preventDefault();
  if (target) focusRow(target.step.id);
}
