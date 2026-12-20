import { useEffect, useRef, useState, type RefObject } from "react";
import { getSlaTone } from "./review-center.model.js";
import type { ReviewState } from "./review-center.state.js";
import type { ReviewItem } from "./review-center.types.js";

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

const VIEW_KEYS: Record<string, (state: ReviewState, canDecide: boolean) => void> = {
  j: (s) => s.step(1),
  arrowdown: (s) => s.step(1),
  k: (s) => s.step(-1),
  arrowup: (s) => s.step(-1),
  a: (s) => s.approve(),
  e: (s) => s.edit(),
  r: (s, canDecide) => {
    if (canDecide) s.setMode("reject");
  },
  s: (s) => s.skip(),
  f: (s) => s.cycleFlag(),
  z: (s) => s.undo(),
};

function handleEscape(state: ReviewState) {
  if (state.activeFlag) state.setActiveFlag(null);
  else if (state.mode !== "view") state.setMode("view");
}

function handleModeKey(
  event: KeyboardEvent,
  state: ReviewState,
  reasons: readonly string[],
  canDecide: boolean,
) {
  if (state.mode === "reject") {
    const idx = Number(event.key) - 1;
    if (idx >= 0 && idx < reasons.length) state.reject(reasons[idx]);
    return;
  }
  const key = event.key.toLowerCase();
  if (state.mode !== "view" || !Object.hasOwn(VIEW_KEYS, key)) return;
  if (key === "arrowdown" || key === "arrowup") event.preventDefault();
  VIEW_KEYS[key]!(state, canDecide);
}

function handleCenterKey(
  event: KeyboardEvent,
  state: ReviewState,
  reasons: readonly string[],
  canDecide: boolean,
) {
  if (event.key === "Escape") return handleEscape(state);
  if (state.mode === "edit" && (event.metaKey || event.ctrlKey) && event.key === "Enter") {
    event.preventDefault();
    return state.save();
  }
  if (!isTypingTarget(event.target)) handleModeKey(event, state, reasons, canDecide);
}

export function useWorkspaceShortcuts(
  rootRef: RefObject<HTMLElement | null>,
  state: ReviewState,
  reasons: readonly string[],
  canDecide: boolean,
) {
  const latestRef = useRef({ state, reasons, canDecide });
  useEffect(() => {
    latestRef.current = { state, reasons, canDecide };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const root = rootRef.current;
      if (!root || !(event.target instanceof Node) || !root.contains(event.target)) return;
      handleCenterKey(
        event,
        latestRef.current.state,
        latestRef.current.reasons,
        latestRef.current.canDecide,
      );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rootRef]);
}

export function useClock(controlled?: number) {
  const [tick, setTick] = useState(() => controlled ?? Date.now());
  useEffect(() => {
    if (controlled !== undefined) return;
    const timer = window.setInterval(() => setTick(Date.now()), 10_000);
    return () => window.clearInterval(timer);
  }, [controlled]);
  return controlled ?? tick;
}

export function oldestInfo(
  pending: readonly ReviewItem[],
  now: number,
  sla: number,
  formatDate: (createdAt: number, now: number) => string,
) {
  if (!pending.length) return { age: null, tone: "ok" as const };
  const oldest = pending.reduce((acc, item) => (item.createdAt < acc.createdAt ? item : acc));
  return {
    age: formatDate(oldest.createdAt, now),
    tone: getSlaTone(oldest.createdAt, now, sla),
  };
}
