"use client";

/**
 * NotificationStack 的栈状态：卡片列表始终跟随 data；内部只记录滑出中的卡片与已关闭 id。
 * 关闭时先标记滑出并回调 onDismiss，动画结束后才把 id 计入已关闭列表（受控时交给 onDismissedIdsChange）。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type {
  NotificationStackBaseProps,
  NotificationStackItem,
} from "./notification-stack.types.js";

/** 滑出动画时长；结束后才计入已关闭 */
export const EXIT_MS = 300;

const EMPTY: NotificationStackItem[] = [];

type StackOptions = Pick<
  NotificationStackBaseProps,
  "dismissedIds" | "defaultDismissedIds" | "onDismissedIdsChange" | "onDismiss" | "onAction"
> & { data: NotificationStackItem[] | undefined };

export const useNotificationStack = ({
  data,
  dismissedIds,
  defaultDismissedIds,
  onDismissedIdsChange,
  onDismiss,
  onAction,
}: StackOptions) => {
  const [innerDismissed, setInnerDismissed] = useState(defaultDismissedIds ?? []);
  const [exitingIds, setExitingIds] = useState<string[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const dismissed = dismissedIds ?? innerDismissed;
  // 回调中读取最新的已关闭列表，避免多张卡片相继滑出时互相覆盖
  const dismissedRef = useRef(dismissed);
  useEffect(() => {
    dismissedRef.current = dismissed;
  }, [dismissed]);

  useEffect(
    () => () => {
      for (const timer of timers.current.values()) clearTimeout(timer);
    },
    [],
  );

  const items = useMemo(
    () => (data ?? EMPTY).filter((item) => !dismissed.includes(item.id)),
    [data, dismissed],
  );

  const commit = (id: string) => {
    timers.current.delete(id);
    const next = [...dismissedRef.current, id];
    dismissedRef.current = next;
    if (dismissedIds === undefined) setInnerDismissed(next);
    onDismissedIdsChange?.(next);
    setExitingIds((prev) => prev.filter((item) => item !== id));
  };

  const dismiss = (id: string) => {
    if (exitingIds.includes(id)) return;
    setExitingIds((prev) => [...prev, id]);
    onDismiss?.(id);
    timers.current.set(
      id,
      setTimeout(() => commit(id), EXIT_MS),
    );
  };

  const act = (id: string) => {
    onAction?.(id);
    dismiss(id);
  };

  return { items, exitingIds, dismiss, act };
};
