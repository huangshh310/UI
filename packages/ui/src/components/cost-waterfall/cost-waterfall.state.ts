import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { CostWaterfallProps, CostStep, CostMode } from "./cost-waterfall.types.js";
import { costModel, dollars, type WaterfallRow } from "./cost-waterfall.model.js";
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
function useCostSettings(options: CostWaterfallProps) {
  const {
    steps,
    status,
    mode: controlledMode,
    defaultMode = "cost",
    onModeChange,
    collapsed: controlledCollapsed,
    defaultCollapsed = [],
    onCollapsedChange,
    openId: controlledOpen,
    defaultOpenId = null,
    onOpenChange,
    formatCost = dollars,
  } = options;
  const [mode, setMode] = useCostValue<CostMode>(controlledMode, defaultMode, onModeChange);
  const [collapsed, setCollapsed] = useCostValue(
    controlledCollapsed,
    defaultCollapsed,
    onCollapsedChange,
  );
  const [openId, setOpen] = useCostValue(controlledOpen, defaultOpenId);
  const model = useMemo(() => costModel(steps, mode, collapsed), [steps, mode, collapsed]);
  return {
    mode,
    setMode,
    model,
    openId,
    setOpen,
    collapsed,
    setCollapsed,
    status,
    onOpenChange,
    formatCost,
  };
}
export function useCostTree(options: CostWaterfallProps) {
  const {
    mode,
    setMode,
    model,
    openId,
    setOpen,
    collapsed,
    setCollapsed,
    status,
    onOpenChange,
    formatCost,
  } = useCostSettings(options);
  const { rows, top } = model;
  const state = status ?? model.status;
  const focus = useRowFocus(rows);
  function show(step: CostStep | null) {
    const id = step?.id ?? null;
    if (id === openId) return;
    setOpen(id);
    if (step) onOpenChange?.(id, step);
    else onOpenChange?.(null);
  }
  function locate() {
    if (!top) return;
    const path = new Set<string>();
    for (let parent = top.parent; parent; parent = parent.parent) path.add(parent.step.id);
    if (collapsed.some((id) => path.has(id))) setCollapsed(collapsed.filter((id) => !path.has(id)));
    show(top.step);
    focus.focusRow(top.step.id);
  }
  function fold(row: WaterfallRow) {
    const id = row.step.id;
    focus.focusRow(id);
    setCollapsed(row.folded ? collapsed.filter((key) => key !== id) : [...collapsed, id]);
  }

  return {
    mode,
    setMode,
    model,
    state,
    ...focus,
    show,
    locate,
    fold,
    openId,
    formatCost,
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
