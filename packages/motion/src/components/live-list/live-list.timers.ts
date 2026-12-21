"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface TimerRegistry {
  clearTimer: (key: string) => void;
  scheduleTimer: (key: string, delayMs: number, fn: () => void) => void;
}

export const useTimerRegistry = (): TimerRegistry => {
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const clearTimer = useCallback((key: string) => {
    const existing = timersRef.current.get(key);
    if (existing !== undefined) {
      clearTimeout(existing);
      timersRef.current.delete(key);
    }
  }, []);

  const scheduleTimer = useCallback(
    (key: string, delayMs: number, fn: () => void) => {
      clearTimer(key);
      const id = setTimeout(() => {
        timersRef.current.delete(key);
        fn();
      }, delayMs);
      timersRef.current.set(key, id);
    },
    [clearTimer],
  );

  useEffect(
    () => () => {
      for (const id of timersRef.current.values()) clearTimeout(id);
      timersRef.current.clear();
    },
    [],
  );

  return { clearTimer, scheduleTimer };
};

const removeFromSet = (prev: Set<string>, id: string): Set<string> => {
  if (!prev.has(id)) return prev;
  const next = new Set(prev);
  next.delete(id);
  return next;
};

export const useFreshTracker = (freshMs: number, timers: TimerRegistry) => {
  const [freshIds, setFreshIds] = useState<Set<string>>(() => new Set());
  const { scheduleTimer } = timers;

  const markFresh = useCallback(
    (ids: readonly string[]) => {
      if (ids.length === 0 || freshMs <= 0) return;
      setFreshIds((prev) => {
        const next = new Set(prev);
        for (const id of ids) next.add(id);
        return next;
      });
      for (const id of ids) {
        scheduleTimer(`fresh:${id}`, freshMs, () => {
          setFreshIds((prev) => removeFromSet(prev, id));
        });
      }
    },
    [freshMs, scheduleTimer],
  );

  return { freshIds, markFresh };
};

export const useSettlingTracker = (settleMs: number, timers: TimerRegistry) => {
  const [settlingIds, setSettlingIds] = useState<Set<string>>(() => new Set());
  const { clearTimer, scheduleTimer } = timers;

  const beginSettle = useCallback(
    (id: string) => {
      clearTimer(`settle:${id}`);
      if (settleMs <= 0) return;
      setSettlingIds((prev) => new Set(prev).add(id));
      scheduleTimer(`settle:${id}`, settleMs, () => {
        setSettlingIds((prev) => removeFromSet(prev, id));
      });
    },
    [clearTimer, scheduleTimer, settleMs],
  );

  const cancelSettle = useCallback(
    (id: string) => {
      clearTimer(`settle:${id}`);
      setSettlingIds((prev) => removeFromSet(prev, id));
    },
    [clearTimer],
  );

  return { settlingIds, beginSettle, cancelSettle };
};
