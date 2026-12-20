"use client";

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import type { ContextEntry, ContextEntryKind } from "./context-compaction.types.js";

export const hasPreview = (entry: ContextEntry) =>
  Boolean(entry.apps?.length || entry.replaces?.length);

const useListScroll = (index: number, newest?: string) => {
  const ref = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || newest === undefined) return;
    if (index === -1) {
      if (following.current) el.scrollTop = el.scrollHeight;
      return;
    }
    const bounds = el.getBoundingClientRect();
    const row = el.children[index]?.getBoundingClientRect();
    if (!row) return;
    if (row.top < bounds.top) el.scrollTop += row.top - bounds.top;
    else if (row.bottom > bounds.bottom) el.scrollTop += row.bottom - bounds.bottom;
  }, [index, newest]);
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    following.current = el.scrollHeight - el.clientHeight - el.scrollTop <= 2;
  };
  return { ref, onScroll };
};

const moveIndex = (key: string, index: number, last: number) => {
  switch (key) {
    case "ArrowUp":
      return Math.max(0, index - 1);
    case "ArrowDown":
      return Math.min(last, index + 1);
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return undefined;
  }
};

interface UsePreviewOptions {
  pinnedEntryId?: string;
  defaultPinnedEntryId?: string;
  onPinnedEntryChange?: (id: string | undefined) => void;
}

const usePreview = ({
  pinnedEntryId,
  defaultPinnedEntryId,
  onPinnedEntryChange,
}: UsePreviewOptions) => {
  const popup = useRef<HTMLDivElement>(null);
  const attachPopup = (element: HTMLDivElement | null) => {
    popup.current = element;
  };
  const pagePopup = (key: string) => {
    const el = popup.current;
    if (!el || (key !== "PageUp" && key !== "PageDown")) return false;
    el.scrollTop += el.clientHeight * (key === "PageUp" ? -1 : 1);
    return true;
  };
  const [hover, setHover] = useState<string>();
  const [innerPinned, setInnerPinned] = useState<string | undefined>(defaultPinnedEntryId);
  const [dismissed, setDismissed] = useState(false);
  const pinned = pinnedEntryId !== undefined ? pinnedEntryId : innerPinned;

  const setPinned = (next: string | undefined) => {
    if (pinnedEntryId === undefined) setInnerPinned(next);
    onPinnedEntryChange?.(next);
  };
  const dismiss = () => {
    setPinned(undefined);
    setDismissed(true);
  };
  const highlight = (id?: string) => {
    setHover(id);
    if (id !== undefined) setDismissed(false);
  };
  const release = () => {
    setPinned(undefined);
    setHover(undefined);
    setDismissed(false);
  };
  const toggle = (entry: ContextEntry) => {
    if (pinned === entry.id || !hasPreview(entry)) dismiss();
    else {
      setPinned(entry.id);
      setDismissed(false);
    }
  };
  return { attachPopup, pagePopup, hover, pinned, dismissed, dismiss, highlight, release, toggle };
};

const useListKeys = (
  entries: readonly ContextEntry[],
  preview: ReturnType<typeof usePreview>,
  onEntrySelect?: (entry: ContextEntry) => void,
) => {
  const [cursor, setCursor] = useState<string>();
  const index = cursor === undefined ? -1 : entries.findIndex((entry) => entry.id === cursor);
  const scroll = useListScroll(index, entries.at(-1)?.id);
  const select = (entry: ContextEntry) => {
    scroll.ref.current?.focus({ preventScroll: true });
    setCursor(entry.id);
    preview.toggle(entry);
    onEntrySelect?.(entry);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = moveIndex(event.key, index, entries.length - 1);
    if (next !== undefined) {
      preview.release();
      setCursor(entries[next]?.id);
    } else if (event.key === "Escape") preview.dismiss();
    else if (event.key === "Enter" || event.key === " ") {
      if (entries[index]) select(entries[index]);
    } else if (!preview.pagePopup(event.key)) return;
    event.preventDefault();
  };
  const onFocus = () => {
    setCursor(entries[0]?.id);
    preview.release();
  };
  const onBlur = () => {
    setCursor(undefined);
    preview.dismiss();
  };
  return { index, select, handlers: { ...scroll, onKeyDown, onFocus, onBlur } };
};

export interface UseContextCompactionOptions extends UsePreviewOptions {
  onEntrySelect?: (entry: ContextEntry) => void;
}

export const useContextCompaction = (
  entries: readonly ContextEntry[],
  options: UseContextCompactionOptions = {},
) => {
  const prefix = useId();
  const preview = usePreview(options);
  const { index, select, handlers } = useListKeys(entries, preview, options.onEntrySelect);
  const [legend, setLegend] = useState<ContextEntryKind>();
  const rawActive = preview.pinned ?? preview.hover ?? entries[index]?.id;
  const active =
    rawActive !== undefined && entries.some((entry) => entry.id === rawActive)
      ? rawActive
      : undefined;
  const optionId = (i: number) => `${prefix}-${i}`;
  const matches = (entry: ContextEntry) =>
    legend
      ? entry.kind === legend || (legend === "tool" && entry.kind === "tools")
      : active === entry.id;
  return {
    active,
    legend,
    setLegend,
    matches,
    optionId,
    highlight: preview.highlight,
    dismiss: preview.dismiss,
    attachPopup: preview.attachPopup,
    preview: preview.dismissed ? undefined : active,
    listProps: {
      ...handlers,
      role: "listbox",
      tabIndex: 0,
      "aria-activedescendant": index >= 0 ? optionId(index) : undefined,
    },
    optionProps: (entry: ContextEntry, i: number) => ({
      role: "option",
      id: optionId(i),
      tabIndex: -1,
      "aria-selected": active === entry.id,
      onMouseEnter: () => preview.highlight(entry.id),
      onMouseLeave: () => preview.highlight(),
      onClick: () => select(entry),
    }),
  };
};
