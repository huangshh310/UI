"use client";

/**
 * ProgressTracker 的完成状态：受控 / 非受控勾选、自动推进与完成回调。
 * 非受控且用户尚未勾选时，完成态随 data[].done 推导，异步到达的数据同样生效；
 * 自动推进按最小 200ms 间隔逐个完成；完成回调每轮只触发一次，取消勾选后重新计数。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { ProgressTrackerBaseProps, ProgressTrackerData } from "./progress-tracker.types.js";

type TrackerOptions = Pick<
  ProgressTrackerBaseProps,
  | "completed"
  | "defaultCompleted"
  | "onCompletedChange"
  | "autoPlay"
  | "intervalMs"
  | "onToggle"
  | "onComplete"
>;

const useCompletionNotice = (complete: boolean, onComplete?: () => void) => {
  const notified = useRef(false);
  useEffect(() => {
    if (!complete) {
      notified.current = false;
      return;
    }
    if (notified.current) return;
    notified.current = true;
    onComplete?.();
  }, [complete, onComplete]);
};

export const useProgressTracker = (items: ProgressTrackerData, options: TrackerOptions) => {
  const { completed: controlled, autoPlay = false, intervalMs = 900 } = options;
  const [inner, setInner] = useState<readonly string[] | null>(options.defaultCompleted ?? null);
  const derived = useMemo(() => items.filter((item) => item.done).map((item) => item.id), [items]);
  const completed = controlled ?? inner ?? derived;
  const doneSet = useMemo(() => new Set(completed), [completed]);
  const complete = items.length > 0 && items.every((item) => doneSet.has(item.id));
  const currentId = items.find((item) => !doneSet.has(item.id))?.id;

  const commit = (next: string[]) => {
    if (controlled === undefined) setInner(next);
    options.onCompletedChange?.(next);
  };
  const latest = useRef({ completed, commit });
  useEffect(() => {
    latest.current = { completed, commit };
  });

  useCompletionNotice(complete, options.onComplete);

  useEffect(() => {
    if (!autoPlay || currentId === undefined) return;
    const timer = setTimeout(
      () => {
        latest.current.commit([...latest.current.completed, currentId]);
      },
      Math.max(200, intervalMs),
    );
    return () => clearTimeout(timer);
  }, [autoPlay, currentId, intervalMs]);

  const toggle = (id: string) => {
    const done = !doneSet.has(id);
    commit(done ? [...completed, id] : completed.filter((item) => item !== id));
    options.onToggle?.(id, done);
  };

  return {
    doneSet,
    doneCount: items.filter((item) => doneSet.has(item.id)).length,
    complete,
    toggle,
  };
};
