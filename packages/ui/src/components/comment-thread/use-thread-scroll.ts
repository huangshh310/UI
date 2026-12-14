"use client";

/**
 * 首帧停留在最新内容的顶部，之后消息增加或进入输入中状态时跟随到底部；
 * 减少动态偏好下直接跳转。
 */
import { useEffect, useRef } from "react";
import type { RefObject } from "react";

export const useThreadAutoScroll = (
  ref: RefObject<HTMLElement | null>,
  count: number,
  pending: boolean,
) => {
  const mountedRef = useRef(false);
  const lastRef = useRef({ count, pending });

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      lastRef.current = { count, pending };
      return;
    }
    if (lastRef.current.count === count && lastRef.current.pending === pending) return;
    lastRef.current = { count, pending };
    const list = ref.current;
    if (!list) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    try {
      list.scrollTo?.({ top: list.scrollHeight, behavior: reduce ? "auto" : "smooth" });
    } catch {
      list.scrollTop = list.scrollHeight;
    }
  });
};
