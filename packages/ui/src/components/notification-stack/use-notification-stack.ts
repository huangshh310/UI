"use client";

/**
 * NotificationStack 的栈状态：关闭时先标记滑出，动画结束后才真正移除卡片；
 * 点击操作按钮先回调再走同一套滑出流程。
 */
import { useEffect, useRef, useState } from "react";
import type { NotificationStackItem } from "./notification-stack.types.js";

/** 滑出动画时长；结束后才真正移除卡片 */
export const EXIT_MS = 300;

export const useNotificationStack = ({
  notifications,
  onDismiss,
  onAction,
}: {
  notifications: NotificationStackItem[];
  onDismiss?: (id: string) => void;
  onAction?: (id: string) => void;
}) => {
  const [items, setItems] = useState(notifications);
  const [exitingIds, setExitingIds] = useState<string[]>([]);
  const timers = useRef(new Map<string, number>());

  useEffect(
    () => () => {
      for (const timer of timers.current.values()) clearTimeout(timer);
    },
    [],
  );

  const dismiss = (id: string) => {
    if (exitingIds.includes(id)) return;
    setExitingIds((prev) => [...prev, id]);
    onDismiss?.(id);
    timers.current.set(
      id,
      setTimeout(() => {
        timers.current.delete(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
        setExitingIds((prev) => prev.filter((item) => item !== id));
      }, EXIT_MS),
    );
  };

  const act = (id: string) => {
    onAction?.(id);
    dismiss(id);
  };

  return { items, exitingIds, dismiss, act };
};
