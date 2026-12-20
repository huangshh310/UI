"use client";

/** 使用者追加评论后把新评论滚入可视区，减少动态偏好下直接跳转。 */
import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { CommentsPanelComment } from "./comments-panel.types.js";

const findComment = (list: HTMLElement | null, id: string) =>
  Array.from(list?.querySelectorAll<HTMLElement>("[data-comment-id]") ?? []).find(
    (element) => element.dataset.commentId === id,
  );

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

export const useCommentsPanelScroll = (
  listRef: RefObject<HTMLElement | null>,
  items: CommentsPanelComment[],
) => {
  const knownRef = useRef<ReadonlySet<string> | null>(null);

  useEffect(() => {
    const known = knownRef.current;
    knownRef.current = new Set(items.map((comment) => comment.id));
    // 首批数据只作为基线
    if (!known || known.size === 0) return;
    const added = items.find((comment) => !known.has(comment.id));
    if (!added) return;
    findComment(listRef.current, added.id)?.scrollIntoView?.({
      block: "nearest",
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [items, listRef]);
};
