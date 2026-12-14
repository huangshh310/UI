"use client";

/** 新增评论后把它滚入可视区，减少动态偏好下直接跳转。 */
import { useEffect, useRef } from "react";
import type { RefObject } from "react";

export const useCommentsPanelScroll = (
  listRef: RefObject<HTMLElement | null>,
  lastAddedId: string | null,
) => {
  const scrolledRef = useRef<string | null>(null);

  useEffect(() => {
    if (!lastAddedId || scrolledRef.current === lastAddedId) return;
    const target = listRef.current?.querySelector('[data-new="true"]');
    if (!target) return;
    scrolledRef.current = lastAddedId;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    target.scrollIntoView?.({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  });
};
