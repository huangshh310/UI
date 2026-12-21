"use client";

import { useCallback, useEffect, useImperativeHandle, useMemo, useState } from "react";
import type {
  HunkDiffData,
  HunkDiffReviewBaseProps,
  HunkDiffVerdict,
  HunkDiffView,
} from "./hunk-diff.types.js";

export function useHunkDiffState(data: HunkDiffData | undefined, props: HunkDiffReviewBaseProps) {
  const [innerView, setInnerView] = useState<HunkDiffView>(props.defaultView ?? "unified");
  const [innerVerdicts, setInnerVerdicts] = useState<Record<string, HunkDiffVerdict>>(
    () => props.defaultVerdicts ?? {},
  );
  const [innerApplied, setInnerApplied] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);

  const view = props.view ?? innerView;
  const verdicts = props.verdicts ?? innerVerdicts;
  const applied = props.applied ?? innerApplied;

  const setView = useCallback(
    (next: HunkDiffView) => {
      if (props.view === undefined) setInnerView(next);
      props.onViewChange?.(next);
    },
    [props],
  );

  const updateVerdicts = useCallback(
    (next: Record<string, HunkDiffVerdict>) => {
      if (props.verdicts === undefined) setInnerVerdicts(next);
      props.onVerdictsChange?.(next);
    },
    [props],
  );

  const hunks = data?.hunks ?? [];
  return {
    view,
    setView,
    verdicts,
    updateVerdicts,
    applied,
    setInnerApplied,
    focusedIndex: Math.min(focusedIndex, Math.max(0, hunks.length - 1)),
    setFocusedIndex,
  };
}

export type HunkDiffState = ReturnType<typeof useHunkDiffState>;

function collectFinalVerdicts(
  hunks: readonly { id: string }[],
  verdicts: Record<string, HunkDiffVerdict>,
): Record<string, HunkDiffVerdict> | null {
  const result: Record<string, HunkDiffVerdict> = {};
  for (const h of hunks) {
    const v = verdicts[h.id] ?? "pending";
    if (v === "pending") return null;
    result[h.id] = v;
  }
  return result;
}

function fillPendingVerdicts(
  hunks: readonly { id: string }[],
  verdicts: Record<string, HunkDiffVerdict>,
  verdict: "accepted" | "rejected",
): Record<string, HunkDiffVerdict> {
  const next = { ...verdicts };
  for (const h of hunks) {
    if ((next[h.id] ?? "pending") === "pending") next[h.id] = verdict;
  }
  return next;
}

export function useHunkDiffActions(
  data: HunkDiffData | undefined,
  props: HunkDiffReviewBaseProps,
  state: HunkDiffState,
  streaming: boolean,
) {
  const hunks = useMemo(() => data?.hunks ?? [], [data]);
  const locked = state.applied || streaming;

  const setSingleVerdict = useCallback(
    (id: string, nextVerdict: HunkDiffVerdict) => {
      if (locked) return;
      const next = { ...state.verdicts, [id]: nextVerdict };
      state.updateVerdicts(next);
      if (nextVerdict === "pending") return;
      const nextPending = hunks.findIndex((h) => (next[h.id] ?? "pending") === "pending");
      if (nextPending >= 0) state.setFocusedIndex(nextPending);
    },
    [locked, state, hunks],
  );

  const setPendingAll = useCallback(
    (verdict: "accepted" | "rejected") => {
      if (!locked) state.updateVerdicts(fillPendingVerdicts(hunks, state.verdicts, verdict));
    },
    [locked, state, hunks],
  );

  const applyAll = useCallback(() => {
    if (locked || hunks.length === 0) return;
    const finalVerdicts = collectFinalVerdicts(hunks, state.verdicts);
    if (!finalVerdicts) return;
    if (props.applied === undefined) state.setInnerApplied(true);
    props.onApply?.(finalVerdicts);
  }, [locked, hunks, state, props]);

  const moveFocus = useCallback(
    (delta: number) =>
      hunks.length > 0 &&
      state.setFocusedIndex((idx) => Math.max(0, Math.min(hunks.length - 1, idx + delta))),
    [hunks.length, state],
  );

  return {
    setSingleVerdict,
    setPendingAll,
    applyAll,
    moveFocus,
    focusedId: hunks[state.focusedIndex]?.id,
  };
}

export type HunkDiffActions = ReturnType<typeof useHunkDiffActions>;

export function useDiffHandle(
  handleRef: HunkDiffReviewBaseProps["handleRef"],
  state: HunkDiffState,
  actions: HunkDiffActions,
) {
  const toggleView = useCallback(
    () => state.setView(state.view === "unified" ? "split" : "unified"),
    [state],
  );
  useImperativeHandle(
    handleRef,
    () => ({
      next: () => actions.moveFocus(1),
      prev: () => actions.moveFocus(-1),
      accept: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "accepted"),
      reject: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "rejected"),
      undo: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "pending"),
      toggleView,
      apply: actions.applyAll,
    }),
    [actions, toggleView],
  );
  return toggleView;
}

export function useDiffKeyboard(
  rootRef: React.RefObject<HTMLElement | null>,
  actions: HunkDiffActions,
  toggleView: () => void,
) {
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const keyMap: Record<string, () => void> = {
      j: () => actions.moveFocus(1),
      k: () => actions.moveFocus(-1),
      a: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "accepted"),
      r: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "rejected"),
      u: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "pending"),
      s: toggleView,
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isField = Boolean(target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if (isField || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Enter" && target?.tagName !== "BUTTON") actions.applyAll();
      else keyMap[e.key.toLowerCase()]?.();
    };
    el.addEventListener("keydown", onKeyDown);
    return () => el.removeEventListener("keydown", onKeyDown);
  }, [rootRef, actions, toggleView]);
}
