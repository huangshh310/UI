"use client";

import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { DEFAULT_THINKING_STATE_LABELS } from "./thinking-state.model.js";
import type { ThinkingStateBaseProps, ThinkingStateProps } from "./thinking-state.types.js";

function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

export function useReducedMotionPref() {
  return useSyncExternalStore(
    subscribeMotion,
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const elapsedSince = (started: number) => Math.max(1, Math.round((Date.now() - started) / 1000));

/** 思考计时：未完成时每 500ms 刷新一次秒数 */
export function useThinkingClock(finished: boolean, startedRef: { current: number }) {
  const [seconds, setSeconds] = useState(1);
  useEffect(() => {
    if (finished) return;
    if (startedRef.current === 0) startedRef.current = Date.now();
    const timer = window.setInterval(() => setSeconds(elapsedSince(startedRef.current)), 500);
    return () => window.clearInterval(timer);
  }, [finished, startedRef]);
  return { seconds, setSeconds };
}

function useStepProgression(
  total: number,
  stepMs: number,
  loop: boolean,
  onFinish: (s: number) => void,
) {
  const instant = stepMs <= 0;
  const [visibleCount, setVisibleCount] = useState(instant ? total : Math.min(1, total));
  const [completedTotal, setCompletedTotal] = useState(instant || total === 0 ? total : -1);
  const startedRef = useRef(0);
  const finished = instant || total === 0 || (completedTotal >= total && visibleCount >= total);
  const { seconds, setSeconds } = useThinkingClock(finished, startedRef);
  const finishRef = useRef(onFinish);
  useEffect(() => {
    finishRef.current = onFinish;
  });

  useEffect(() => {
    if (instant || total === 0) return;
    if (finished) {
      if (!loop) return;
      const restart = window.setTimeout(() => {
        startedRef.current = Date.now();
        setSeconds(1);
        setVisibleCount(1);
        setCompletedTotal(-1);
      }, 2800);
      return () => window.clearTimeout(restart);
    }
    const timer = window.setTimeout(
      () => {
        if (visibleCount < total) return setVisibleCount((c) => c + 1);
        const elapsed = elapsedSince(startedRef.current);
        setSeconds(elapsed);
        setCompletedTotal(total);
        finishRef.current(elapsed);
      },
      Math.max(120, stepMs),
    );
    return () => window.clearTimeout(timer);
  }, [visibleCount, finished, total, stepMs, loop, instant, setSeconds]);

  return { visibleCount: instant ? total : Math.min(visibleCount, total), finished, seconds };
}

function useExpanded(props: ThinkingStateBaseProps) {
  const [inner, setInner] = useState(props.defaultExpanded ?? true);
  const expanded = props.expanded ?? inner;
  const setExpanded = (next: boolean) => {
    if (props.expanded === undefined) setInner(next);
    props.onExpandedChange?.(next);
  };
  return { expanded, setExpanded };
}

export function useThinkingStateModel<TSource>(props: ThinkingStateProps<TSource>) {
  const steps = useAdaptedData(props) ?? [];
  const status = resolveDataStatus(props.status, steps.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_THINKING_STATE_LABELS, ...props.labels }),
    [props.labels],
  );
  const { expanded, setExpanded } = useExpanded(props);
  const activeTotal = props.variant === "minimal" || status !== "success" ? 0 : steps.length;
  const progress = useStepProgression(
    activeTotal,
    props.stepMs ?? 1300,
    props.loop ?? false,
    (seconds) => {
      props.onDone?.(seconds);
      if (props.collapseOnDone) setExpanded(false);
    },
  );
  const finished = status === "loading" ? false : progress.finished;
  return { steps, status, labels, expanded, setExpanded, progress, finished };
}
