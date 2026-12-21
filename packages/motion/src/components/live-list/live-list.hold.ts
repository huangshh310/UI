"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { TimerRegistry } from "./live-list.timers.js";
import type { LiveItem } from "./live-list.types.js";

export interface UseReadingHoldOptions {
  itemsRef: RefObject<LiveItem[]>;
  idleHoldMs: number;
  timers: TimerRegistry;
  markFresh: (ids: readonly string[]) => void;
}

const useSnapState = ({
  itemsRef,
  timers,
  markFresh,
}: Pick<UseReadingHoldOptions, "itemsRef" | "timers" | "markFresh">) => {
  const [snapItems, setSnapItems] = useState<LiveItem[] | null>(null);
  const snapRef = useRef<LiveItem[] | null>(null);
  const { clearTimer } = timers;

  useEffect(() => {
    snapRef.current = snapItems;
  }, [snapItems]);

  const holdSnap = useCallback(() => {
    if (snapRef.current !== null) return;
    const snapshot = [...itemsRef.current];
    snapRef.current = snapshot;
    setSnapItems(snapshot);
  }, [itemsRef]);

  const flushSnap = useCallback(
    (highlightQueued: boolean) => {
      clearTimer("idle-hold");
      const prev = snapRef.current;
      if (!prev) return;
      snapRef.current = null;
      setSnapItems(null);
      if (!highlightQueued) return;
      const prevIds = new Set(prev.map((it) => it.id));
      const queuedIds = itemsRef.current
        .filter((it) => !prevIds.has(it.id) && !it.done)
        .map((it) => it.id);
      if (queuedIds.length > 0) markFresh(queuedIds);
    },
    [clearTimer, itemsRef, markFresh],
  );

  const patchSnap = useCallback((updater: (prev: LiveItem[]) => LiveItem[]) => {
    setSnapItems((prev) => {
      if (!prev) return null;
      const next = updater(prev);
      snapRef.current = next;
      return next;
    });
  }, []);

  return { snapItems, snapRef, holdSnap, flushSnap, patchSnap };
};

const usePointerHoldHandlers = (
  holdSnap: () => void,
  flushSnap: (highlightQueued: boolean) => void,
  idleHoldMs: number,
  timers: TimerRegistry,
  focusedInsideRef: RefObject<boolean>,
  hoveringRef: RefObject<boolean>,
) => {
  const handlePointerEnter = useCallback(
    (type: string) => {
      if (type !== "mouse") return;
      hoveringRef.current = true;
      holdSnap();
    },
    [holdSnap, hoveringRef],
  );
  const handlePointerLeave = useCallback(
    (type: string) => {
      if (type !== "mouse") return;
      hoveringRef.current = false;
      if (!focusedInsideRef.current) flushSnap(false);
    },
    [flushSnap, focusedInsideRef, hoveringRef],
  );
  const handlePointerDown = useCallback(
    (type: string) => {
      if (type === "mouse") return;
      holdSnap();
      timers.scheduleTimer("idle-hold", idleHoldMs, () => {
        if (!focusedInsideRef.current) flushSnap(false);
      });
    },
    [flushSnap, focusedInsideRef, holdSnap, idleHoldMs, timers],
  );
  return { handlePointerEnter, handlePointerLeave, handlePointerDown };
};

export const useReadingHold = (opts: UseReadingHoldOptions) => {
  const snap = useSnapState(opts);
  const focusedInsideRef = useRef(false);
  const hoveringRef = useRef(false);
  const { holdSnap, flushSnap } = snap;
  const pointer = usePointerHoldHandlers(
    holdSnap,
    flushSnap,
    opts.idleHoldMs,
    opts.timers,
    focusedInsideRef,
    hoveringRef,
  );
  const handleFocusIn = useCallback(
    (interactive: boolean) => {
      focusedInsideRef.current = true;
      if (interactive) holdSnap();
    },
    [holdSnap],
  );
  const handleFocusOut = useCallback(
    (stillInside: boolean) => {
      if (stillInside) return;
      focusedInsideRef.current = false;
      if (!hoveringRef.current) flushSnap(false);
    },
    [flushSnap],
  );

  return { ...snap, ...pointer, handleFocusIn, handleFocusOut };
};
