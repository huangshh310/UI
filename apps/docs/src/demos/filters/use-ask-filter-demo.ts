import type { AskFilterHandle } from "@matt-ui/ui";
import { type RefObject, useCallback, useEffect, useRef } from "react";
import { INITIAL_ASK_QUERY } from "./ask-filter-data";

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const scheduleAskDemoCycle = (
  api: AskFilterHandle,
  schedule: (fn: () => void, ms: number) => void,
  onRestart: () => void,
) => {
  api.clear();
  const chars = Array.from(INITIAL_ASK_QUERY);
  let cursor = 900;

  chars.forEach((_, idx) => {
    cursor += 62;
    const nextText = chars.slice(0, idx + 1).join("");
    schedule(() => api.type(nextText), cursor);
  });

  cursor += 180;
  schedule(() => {
    void api.submit(INITIAL_ASK_QUERY);
  }, cursor);

  cursor += 780 + 2500;
  schedule(() => api.answer(0), cursor);

  cursor += 2000;
  schedule(() => api.open("browser"), cursor);

  cursor += 1800;
  schedule(() => api.choose("browser", 1), cursor);

  cursor += 2500;
  schedule(() => api.clear(), cursor);

  cursor += 1300;
  schedule(onRestart, cursor);
};

const useAfViewportTrigger = (
  containerRef: RefObject<HTMLDivElement | null>,
  stoppedByUserRef: RefObject<boolean>,
  onEnter: () => void,
  onCleanup: () => void,
) => {
  const startedRef = useRef(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      return onCleanup;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (startedRef.current || stoppedByUserRef.current) return;
        if (entries.some((entry) => entry.isIntersecting)) {
          startedRef.current = true;
          observer.disconnect();
          onEnter();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      onCleanup();
    };
  }, [containerRef, onCleanup, onEnter, stoppedByUserRef]);
};

export const useAskFilterDemoLoop = (
  containerRef: RefObject<HTMLDivElement | null>,
  handleRef: RefObject<AskFilterHandle | null>,
) => {
  const timersRef = useRef<number[]>([]);
  const stoppedByUserRef = useRef(false);
  const restartRef = useRef<() => void>(() => {});

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const stopAutoPlay = useCallback(() => {
    stoppedByUserRef.current = true;
    clearTimers();
  }, [clearTimers]);

  const runCycle = useCallback(() => {
    clearTimers();
    const api = handleRef.current;
    if (!api) return;
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!stoppedByUserRef.current) fn();
      }, ms);
      timersRef.current.push(id);
    };
    scheduleAskDemoCycle(api, schedule, () => {
      if (!stoppedByUserRef.current) restartRef.current();
    });
  }, [clearTimers, handleRef]);

  useEffect(() => {
    restartRef.current = runCycle;
  }, [runCycle]);

  const replay = useCallback(() => {
    stoppedByUserRef.current = false;
    runCycle();
  }, [runCycle]);

  useAfViewportTrigger(containerRef, stoppedByUserRef, runCycle, clearTimers);
  return { replay, stopAutoPlay };
};
