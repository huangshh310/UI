"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type {
  AiReasoningBaseProps,
  AiReasoningPhase,
  AiReasoningStep,
} from "./ai-reasoning.types.js";

export const COLLAPSE_BEAT_MS = 360;
const FADE_EDGE_PX = 16;

export function safeExternalHref(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

function useLatestRef<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

/** 展开状态的受控 / 非受控合一管理 */
export function useReasoningExpanded(
  props: Pick<AiReasoningBaseProps, "expanded" | "defaultExpanded" | "onExpandedChange">,
  fallbackDefault: boolean,
) {
  const { expanded: propExpanded, defaultExpanded, onExpandedChange } = props;
  const [inner, setInner] = useState(defaultExpanded ?? fallbackDefault);
  const expanded = propExpanded ?? inner;
  const setExpanded = useCallback(
    (next: boolean) => {
      if (propExpanded === undefined) setInner(next);
      onExpandedChange?.(next);
    },
    [propExpanded, onExpandedChange],
  );
  return { expanded, setExpanded };
}

function getStepDelay(index: number, delays?: readonly number[], stepMs?: number) {
  if (delays && delays.length > 0) {
    return delays[index] ?? delays[delays.length - 1] ?? 850;
  }
  return stepMs ?? 850;
}

function sumDelaysMs(total: number, delays?: readonly number[], stepMs?: number) {
  let sum = 0;
  for (let i = 0; i < total; i += 1) sum += getStepDelay(i, delays, stepMs);
  return sum;
}

function resolveEffectivePhase(autoPlay: boolean, finished: boolean, phase?: AiReasoningPhase) {
  if (!autoPlay) return phase ?? "completed";
  return finished ? "completed" : "thinking";
}

/** 通用逐条揭示流式推演（适用于 collapsible / ticker / sources） */
export function useReasoningStream(opts: {
  total: number;
  autoPlay: boolean;
  stepMs?: number;
  delays?: readonly number[];
  phase?: AiReasoningPhase;
  collapseOnDone: boolean;
  onDone?: (seconds: number) => void;
  onAutoCollapse: () => void;
}) {
  const { total, autoPlay, stepMs, delays, phase, collapseOnDone, onDone, onAutoCollapse } = opts;
  const [revealed, setRevealed] = useState(() => (autoPlay && total > 0 ? 1 : total));
  const [finished, setFinished] = useState(() => !autoPlay || total === 0);
  const [measuredSeconds, setMeasuredSeconds] = useState(1);
  const callbacksRef = useLatestRef({ onDone, onAutoCollapse });

  useEffect(() => {
    if (!autoPlay || total <= 0) return;
    const startedAt = Date.now();
    const timers: ReturnType<typeof setTimeout>[] = [];
    let acc = 0;
    for (let i = 1; i < total; i += 1) {
      acc += getStepDelay(i, delays, stepMs);
      const nextCount = i + 1;
      timers.push(setTimeout(() => setRevealed(nextCount), acc));
    }
    timers.push(
      setTimeout(() => {
        const secs = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        setMeasuredSeconds(secs);
        setFinished(true);
        callbacksRef.current.onDone?.(secs);
        if (collapseOnDone) callbacksRef.current.onAutoCollapse();
      }, acc + COLLAPSE_BEAT_MS),
    );
    return () => timers.forEach(clearTimeout);
  }, [autoPlay, total, stepMs, delays, collapseOnDone, callbacksRef]);

  return {
    visibleCount: autoPlay ? Math.min(revealed, total) : total,
    effectivePhase: resolveEffectivePhase(autoPlay, finished, phase),
    measuredSeconds,
  };
}

function scheduleToolTimeline(args: {
  steps: readonly AiReasoningStep[];
  delays?: readonly number[];
  stepMs?: number;
  onAdvance: (nextIdx: number) => void;
  onTickMs: (ms: number) => void;
  onComplete: (seconds: number) => void;
}) {
  const totalStart = Date.now();
  let stepStart = totalStart;
  const timers: ReturnType<typeof setTimeout>[] = [];
  let acc = 0;

  for (let i = 0; i < args.steps.length; i += 1) {
    acc += args.steps[i]?.durationMs ?? getStepDelay(i, args.delays, args.stepMs);
    const nextIdx = i + 1;
    timers.push(
      setTimeout(() => {
        stepStart = Date.now();
        args.onTickMs(0);
        args.onAdvance(nextIdx);
      }, acc),
    );
  }
  const tick = setInterval(() => args.onTickMs(Date.now() - stepStart), 100);
  timers.push(
    setTimeout(() => {
      clearInterval(tick);
      args.onComplete(Math.max(1, Math.round((Date.now() - totalStart) / 1000)));
    }, acc + COLLAPSE_BEAT_MS),
  );
  return () => {
    clearInterval(tick);
    timers.forEach(clearTimeout);
  };
}

/** Tool timeline 专用：逐条进入运行态并实时累加毫秒耗时，全部完成后自动折叠 */
export function useToolTimelineStream(opts: {
  steps: readonly AiReasoningStep[];
  autoPlay: boolean;
  stepMs?: number;
  delays?: readonly number[];
  phase?: AiReasoningPhase;
  collapseOnDone: boolean;
  onDone?: (seconds: number) => void;
  onAutoCollapse: () => void;
}) {
  const { steps, autoPlay, stepMs, delays, phase, collapseOnDone, onDone, onAutoCollapse } = opts;
  const total = steps.length;
  const [activeIndex, setActiveIndex] = useState(() => (autoPlay && total > 0 ? 0 : total));
  const [liveMs, setLiveMs] = useState(0);
  const [finished, setFinished] = useState(() => !autoPlay || total === 0);
  const [measuredSeconds, setMeasuredSeconds] = useState(1);
  const callbacksRef = useLatestRef({ onDone, onAutoCollapse });

  useEffect(() => {
    if (!autoPlay || total <= 0) return;
    return scheduleToolTimeline({
      steps,
      delays,
      stepMs,
      onAdvance: setActiveIndex,
      onTickMs: setLiveMs,
      onComplete: (secs) => {
        setMeasuredSeconds(secs);
        setFinished(true);
        callbacksRef.current.onDone?.(secs);
        if (collapseOnDone) callbacksRef.current.onAutoCollapse();
      },
    });
  }, [autoPlay, total, steps, stepMs, delays, collapseOnDone, callbacksRef]);

  return {
    visibleCount: autoPlay ? Math.min(activeIndex + 1, total) : total,
    activeIndex: autoPlay ? activeIndex : total,
    liveMs,
    effectivePhase: resolveEffectivePhase(autoPlay, finished, phase),
    measuredSeconds,
  };
}

/** Elapsed timer 专用：每秒递增整数秒计时，结束后切为完成态并支持展开轨迹 */
export function useElapsedTimerStream(opts: {
  total: number;
  autoPlay: boolean;
  stepMs?: number;
  delays?: readonly number[];
  phase?: AiReasoningPhase;
  onDone?: (seconds: number) => void;
}) {
  const { total, autoPlay, stepMs, delays, phase, onDone } = opts;
  const targetMs = autoPlay && total > 0 ? sumDelaysMs(total, delays, stepMs) : 0;
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finished, setFinished] = useState(() => !autoPlay || total === 0);
  const [measuredSeconds, setMeasuredSeconds] = useState(() =>
    Math.max(1, Math.round(targetMs / 1000)),
  );
  const onDoneRef = useLatestRef(onDone);

  useEffect(() => {
    if (!autoPlay || total <= 0) return;
    const started = Date.now();
    const tick = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - started) / 1000));
    }, 250);
    const doneTimer = setTimeout(() => {
      clearInterval(tick);
      const secs = Math.max(1, Math.round((Date.now() - started) / 1000));
      setElapsedSeconds(secs);
      setMeasuredSeconds(secs);
      setFinished(true);
      onDoneRef.current?.(secs);
    }, targetMs);
    return () => {
      clearInterval(tick);
      clearTimeout(doneTimer);
    };
  }, [autoPlay, total, targetMs, onDoneRef]);

  return {
    elapsedSeconds,
    effectivePhase: resolveEffectivePhase(autoPlay, finished, phase),
    measuredSeconds,
  };
}

/** 按顶部/底部淡出状态拼接 CSS mask-image */
export function buildFadeMaskImage(fadeTop: boolean, fadeBottom: boolean) {
  if (!fadeTop && !fadeBottom) return undefined;
  const stops = [
    ...(fadeTop ? [`transparent 0px`, `black ${FADE_EDGE_PX}px`] : ["black 0px"]),
    ...(fadeBottom ? [`black calc(100% - ${FADE_EDGE_PX}px)`, "transparent 100%"] : ["black 100%"]),
  ];
  return `linear-gradient(${stops.join(", ")})`;
}

/** 展开后跟踪滚动位置，动态切换顶部与底部 16px 边缘淡出 */
export function useScrollFadeState(
  ref: RefObject<HTMLDivElement | null>,
  active: boolean,
  capped: boolean,
) {
  const [fades, setFades] = useState({ top: false, bottom: false });
  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setFades({
      top: el.scrollTop > 1,
      bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 1,
    });
  }, [ref]);

  useEffect(() => {
    const el = ref.current;
    if (!active || !capped || !el) return;
    el.scrollTop = 0;
    const raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, [ref, active, capped, sync]);

  return {
    fades: active && capped ? fades : { top: false, bottom: false },
    onScroll: sync,
  };
}
