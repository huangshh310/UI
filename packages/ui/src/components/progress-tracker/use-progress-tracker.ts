"use client";

/**
 * ProgressTracker 的完成状态：手动勾选、自动推进与完成回调。
 * 自动推进按最小 200ms 间隔逐个完成；完成回调每轮只触发一次。
 */
import { useEffect, useRef, useState } from "react";
import type { ProgressTrackerStep } from "./progress-tracker.types.js";

interface ProgressTrackerOptions {
  steps: ProgressTrackerStep[];
  autoPlay: boolean;
  intervalMs: number;
  onToggle?: (id: string, done: boolean) => void;
  onComplete?: () => void;
}

export const useProgressTracker = ({
  steps,
  autoPlay,
  intervalMs,
  onToggle,
  onComplete,
}: ProgressTrackerOptions) => {
  const [doneIds, setDoneIds] = useState<string[]>(() =>
    steps.filter((step) => step.done).map((step) => step.id),
  );
  const complete = steps.length > 0 && doneIds.length >= steps.length;
  const currentId = steps.find((step) => !doneIds.includes(step.id))?.id;
  const notified = useRef(false);

  useEffect(() => {
    if (!complete || notified.current) return;
    notified.current = true;
    onComplete?.();
  }, [complete, onComplete]);

  useEffect(() => {
    if (!autoPlay || complete) return;
    const timer = setInterval(
      () => {
        setDoneIds((prev) => {
          const next = steps.find((step) => !prev.includes(step.id));
          return next ? [...prev, next.id] : prev;
        });
      },
      Math.max(200, intervalMs),
    );
    return () => clearInterval(timer);
  }, [autoPlay, complete, intervalMs, steps]);

  const toggle = (id: string) => {
    const next = !doneIds.includes(id);
    setDoneIds((prev) => (next ? [...prev, id] : prev.filter((item) => item !== id)));
    onToggle?.(id, next);
  };

  return { doneIds, complete, currentId, toggle };
};
