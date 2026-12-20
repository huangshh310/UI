import { useCallback, useEffect, useState, type RefObject } from "react";
import type { LoopAnchor } from "./agent-loop.detail.js";
import type { LoopSelection } from "./agent-loop.types.js";

export interface Opened {
  selection: Exclude<LoopSelection, null>;
  anchor: LoopAnchor;
  trigger: HTMLElement | null;
}

const DEFAULT_ANCHOR: LoopAnchor = { top: 56, left: 16 };

export function useStacked(root: RefObject<HTMLElement | null>): boolean {
  const [stacked, setStacked] = useState(false);
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const sync = () => {
      const width = host.getBoundingClientRect().width;
      if (width > 0) setStacked(width < 560);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(host);
    return () => observer.disconnect();
  }, [root]);
  return stacked;
}

function useDismissSelection(
  root: RefObject<HTMLElement | null>,
  opened: Opened | null,
  clear: (restore: boolean) => void,
) {
  useEffect(() => {
    if (!opened) return;
    const dismiss = (event: PointerEvent) => {
      const target = event.target as Node;
      if (root.current?.querySelector("dialog")?.contains(target)) return;
      if (opened.trigger?.contains(target)) return;
      clear(false);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      clear(true);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [opened, clear, root]);
}

function computeAnchor(
  root: RefObject<HTMLElement | null>,
  selection: Exclude<LoopSelection, null>,
  element: HTMLElement,
): LoopAnchor {
  const host = root.current?.getBoundingClientRect();
  if (!host) return DEFAULT_ANCHOR;
  const rect = element.getBoundingClientRect();
  const below = rect.bottom - host.top + 8;
  const top = "artifact" in selection ? Math.max(8, rect.top - host.top - 220) : below;
  const left = Math.max(8, Math.min(rect.left - host.left, Math.max(8, host.width - 296)));
  return { top, left };
}

interface UseLoopSelectionOptions {
  root: RefObject<HTMLElement | null>;
  selected?: LoopSelection;
  defaultSelected?: LoopSelection;
  onSelectedChange?: (selection: LoopSelection) => void;
  onSelect?: (selection: LoopSelection) => void;
}

export function useLoopSelection({
  root,
  selected,
  defaultSelected,
  onSelectedChange,
  onSelect,
}: UseLoopSelectionOptions) {
  const controlled = selected !== undefined;
  const [innerSelection, setInnerSelection] = useState<LoopSelection>(defaultSelected ?? null);
  const [anchor, setAnchor] = useState<LoopAnchor>(DEFAULT_ANCHOR);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);

  const currentSelection = controlled ? selected : innerSelection;
  const opened: Opened | null = currentSelection
    ? { selection: currentSelection, anchor, trigger }
    : null;

  const emit = useCallback(
    (next: LoopSelection) => {
      onSelectedChange?.(next);
      onSelect?.(next);
    },
    [onSelectedChange, onSelect],
  );

  const open = useCallback(
    (selection: Exclude<LoopSelection, null>, element: HTMLElement) => {
      setAnchor(computeAnchor(root, selection, element));
      setTrigger(element);
      if (!controlled) setInnerSelection(selection);
      emit(selection);
    },
    [controlled, emit, root],
  );

  const clear = useCallback(
    (restore: boolean) => {
      if (restore) trigger?.focus();
      if (!controlled) setInnerSelection(null);
      emit(null);
    },
    [controlled, emit, trigger],
  );

  useDismissSelection(root, opened, clear);
  return { opened, open, close: () => clear(true) };
}
