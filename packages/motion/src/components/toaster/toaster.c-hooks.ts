import { cn } from "@matt-ui/utils";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  DEFAULT_TOASTER_DURATION,
  DEFAULT_TOASTER_ID,
  defaultToasterStore,
} from "./toaster.a-store.js";
import type {
  ToasterId,
  ToasterItem,
  ToasterLabels,
  ToasterProps,
  ToasterStore,
} from "./toaster.types.js";
import {
  TOASTER_FIXED_BASE,
  TOASTER_FIXED_POSITIONS,
  TOASTER_INLINE_BASE,
  TOASTER_INLINE_POSITIONS,
} from "./toaster.variants.js";

const FALLBACK_CARD_HEIGHT = 64;
const COLLAPSE_STEP = 10;

export function computeStackLayout(
  items: readonly ToasterItem[],
  heights: Record<string, number>,
  gap: number,
  expanded: boolean,
) {
  const offsets: number[] = [];
  let cursor = 0;
  for (const item of items) {
    offsets.push(cursor);
    cursor += (heights[String(item.id)] ?? FALLBACK_CARD_HEIGHT) + gap;
  }
  const frontHeight = items[0] ? (heights[String(items[0].id)] ?? FALLBACK_CARD_HEIGHT) : 0;
  const collapsedHeight = frontHeight + Math.max(0, items.length - 1) * COLLAPSE_STEP;
  const expandedHeight = Math.max(0, cursor - gap);
  const stackHeight = items.length === 0 ? 0 : expanded ? expandedHeight : collapsedHeight;
  return { offsets, frontHeight, stackHeight };
}

export function resolveRegionLabel(
  ariaLabel: string | undefined,
  id: string,
  labels: ToasterLabels,
) {
  if (ariaLabel) return ariaLabel;
  return id === DEFAULT_TOASTER_ID ? labels.regionAria : `${labels.regionAria}（${id}）`;
}

export function resolveToasterConfig(props: ToasterProps) {
  const position = props.position ?? "bottom-right";
  const inline = props.inline ?? false;
  return {
    position,
    inline,
    isBottom: position.startsWith("bottom-"),
    surface: props.surface ?? "clean",
    gap: props.gap ?? 10,
    defaultDuration: props.duration ?? DEFAULT_TOASTER_DURATION,
    hotkey: props.hotkey === undefined ? "F8" : props.hotkey,
    positionClass: inline
      ? cn(TOASTER_INLINE_BASE, TOASTER_INLINE_POSITIONS[position])
      : cn(TOASTER_FIXED_BASE, TOASTER_FIXED_POSITIONS[position]),
  };
}

export interface ToasterKeyboardArgs {
  hotkey: string | null;
  visibleItems: readonly ToasterItem[];
  scopedCount: number;
  sectionRef: { current: HTMLElement | null };
  cardRefs: { current: Map<ToasterId, HTMLLIElement> };
  onDismiss: (id: ToasterId) => void;
  onFocusState: (focused: boolean) => void;
}

function handleHotkeyJump(
  args: ToasterKeyboardArgs,
  previousFocusRef: { current: HTMLElement | null },
) {
  const first = args.visibleItems[0];
  if (!first) return;
  const active = document.activeElement;
  if (active instanceof HTMLElement && !args.sectionRef.current?.contains(active)) {
    previousFocusRef.current = active;
  }
  args.onFocusState(true);
  args.cardRefs.current.get(first.id)?.focus();
}

function handleEscapeKey(
  args: ToasterKeyboardArgs,
  previousFocusRef: { current: HTMLElement | null },
  pendingFocusRef: { current: boolean },
) {
  const active = document.activeElement;
  const found = active
    ? args.visibleItems.findIndex((item) => args.cardRefs.current.get(item.id)?.contains(active))
    : -1;
  const idx = found >= 0 ? found : 0;
  const target = args.visibleItems[idx];
  if (!target) return;
  const next = args.visibleItems[idx + 1] ?? args.visibleItems[idx - 1];
  args.onDismiss(target.id);
  if (next) {
    args.cardRefs.current.get(next.id)?.focus();
    return;
  }
  if (args.scopedCount > 1) {
    pendingFocusRef.current = true;
    return;
  }
  args.onFocusState(false);
  previousFocusRef.current?.focus();
  previousFocusRef.current = null;
}

export function useToasterKeyboard(args: ToasterKeyboardArgs) {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pendingFocusRef = useRef(false);

  useEffect(() => {
    const first = args.visibleItems[0];
    if (!pendingFocusRef.current || !first) return;
    pendingFocusRef.current = false;
    args.cardRefs.current.get(first.id)?.focus();
  }, [args.visibleItems, args.cardRefs]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (args.hotkey && event.key === args.hotkey && args.visibleItems.length > 0) {
        event.preventDefault();
        handleHotkeyJump(args, previousFocusRef);
        return;
      }
      if (event.key === "Escape" && args.sectionRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        handleEscapeKey(args, previousFocusRef, pendingFocusRef);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [args]);
}

export function useSectionInteractions(
  sectionRef: { current: HTMLElement | null },
  setHovered: (value: boolean) => void,
  setFocused: (value: boolean) => void,
) {
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    const onEnter = () => setHovered(true);
    const onLeave = (event: globalThis.MouseEvent) => {
      if (!node.contains(event.relatedTarget as Node | null)) setHovered(false);
    };
    const onFocusIn = () => setFocused(true);
    const onFocusOut = (event: globalThis.FocusEvent) => {
      if (!node.contains(event.relatedTarget as Node | null)) setFocused(false);
    };
    node.addEventListener("mouseenter", onEnter);
    node.addEventListener("mouseover", onEnter);
    node.addEventListener("mouseleave", onLeave);
    node.addEventListener("mouseout", onLeave);
    node.addEventListener("focusin", onFocusIn);
    node.addEventListener("focusout", onFocusOut);
    return () => {
      node.removeEventListener("mouseenter", onEnter);
      node.removeEventListener("mouseover", onEnter);
      node.removeEventListener("mouseleave", onLeave);
      node.removeEventListener("mouseout", onLeave);
      node.removeEventListener("focusin", onFocusIn);
      node.removeEventListener("focusout", onFocusOut);
    };
  }, [sectionRef, setHovered, setFocused]);
}

function useToasterSeed(
  store: ToasterStore,
  defaultToasts: ToasterProps["defaultToasts"],
  toasterId: string,
) {
  const seededRef = useRef(false);
  useEffect(() => {
    if (seededRef.current || !defaultToasts?.length) return;
    seededRef.current = true;
    store.seed(defaultToasts, toasterId);
  }, [store, defaultToasts, toasterId]);
}

export function useToasterModel(props: ToasterProps) {
  const toasterId = props.id ?? DEFAULT_TOASTER_ID;
  const store = props.store ?? defaultToasterStore;
  const visibleCount = props.visibleToasts ?? 3;
  useToasterSeed(store, props.defaultToasts, toasterId);

  const allItems = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const scopedItems = useMemo(
    () => allItems.filter((item) => item.toaster === toasterId),
    [allItems, toasterId],
  );
  const visibleItems = useMemo(
    () => scopedItems.slice(0, visibleCount),
    [scopedItems, visibleCount],
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const handleDismiss = useCallback((id: ToasterId) => store.dismiss(id, "manual"), [store]);
  const handleAutoClose = useCallback((id: ToasterId) => store.dismiss(id, "auto"), [store]);
  const handleMeasure = useCallback((id: ToasterId, height: number) => {
    const key = String(id);
    setHeights((prev) => (prev[key] === height ? prev : { ...prev, [key]: height }));
  }, []);

  return {
    toasterId,
    scopedCount: scopedItems.length,
    visibleItems,
    expanded: Boolean(props.expand) || hovered || focused,
    heights,
    setHovered,
    setFocused,
    handleDismiss,
    handleAutoClose,
    handleMeasure,
  };
}
