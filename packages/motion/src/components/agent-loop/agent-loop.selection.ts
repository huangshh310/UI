import { useEffect, useState, type RefObject } from "react";
import type { LoopAnchor } from "./agent-loop.detail.js";
import type { LoopSelection } from "./agent-loop.types.js";

export interface Opened {
  selection: Exclude<LoopSelection, null>;
  anchor: LoopAnchor;
  trigger: HTMLElement;
}

export function useStacked(root: RefObject<HTMLDivElement | null>): boolean {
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
  root: RefObject<HTMLDivElement | null>,
  opened: Opened | null,
  clear: (restore: boolean) => void,
) {
  useEffect(() => {
    if (!opened) return;
    const dismiss = (event: PointerEvent) => {
      const target = event.target as Node;
      if (root.current?.querySelector("dialog")?.contains(target)) return;
      if (opened.trigger.contains(target)) return;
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

export function useLoopSelection(
  root: RefObject<HTMLDivElement | null>,
  onSelect: ((selection: LoopSelection) => void) | undefined,
) {
  const [opened, setOpened] = useState<Opened | null>(null);

  function open(selection: Exclude<LoopSelection, null>, element: HTMLElement) {
    const host = root.current?.getBoundingClientRect();
    if (!host) return;
    const rect = element.getBoundingClientRect();
    const below = rect.bottom - host.top + 8;
    const top = "artifact" in selection ? Math.max(8, rect.top - host.top - 220) : below;
    setOpened({
      selection,
      anchor: {
        top,
        left: Math.max(8, Math.min(rect.left - host.left, Math.max(8, host.width - 296))),
      },
      trigger: element,
    });
    onSelect?.(selection);
  }

  function clear(restore: boolean) {
    if (restore) opened?.trigger.focus();
    setOpened(null);
    onSelect?.(null);
  }

  useDismissSelection(root, opened, clear);
  return { opened, open, close: () => clear(true) };
}
