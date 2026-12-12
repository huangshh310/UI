"use client";

/**
 * CommentThread 的状态：详情折叠、Resolve 开关与本地追加的回复。
 * 本地回复以 enteringIds 记录滑入动画的新条目；Resolve 通过受控回调通知外部。
 */
import { useId, useState } from "react";
import { countReplies } from "./comment-thread.parts.js";
import type { CommentThreadItem, CommentThreadReply } from "./comment-thread.types.js";

export const useCommentThreadState = ({
  comment,
  defaultResolved,
  onReply,
  onResolveChange,
}: {
  comment: CommentThreadItem;
  defaultResolved: boolean;
  onReply?: (body: string) => void;
  onResolveChange?: (resolved: boolean) => void;
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [resolved, setResolved] = useState(defaultResolved);
  const [localReplies, setLocalReplies] = useState<CommentThreadReply[]>([]);
  const [enteringIds, setEnteringIds] = useState<ReadonlySet<string>>(new Set());
  const detailsId = useId();
  const givenReplies = comment.replies ?? [];
  const replies = [...givenReplies, ...localReplies];
  const messageCount = 1 + countReplies(givenReplies) + localReplies.length;

  const submit = (body: string) => {
    const id = `local-${Date.now()}-${localReplies.length}`;
    setLocalReplies((prev) => [
      ...prev,
      { id, author: { name: "你", kind: "user" }, body, time: "刚刚" },
    ]);
    setEnteringIds((prev) => new Set(prev).add(id));
    onReply?.(body);
  };

  const toggleResolved = () => {
    setResolved((prev) => {
      onResolveChange?.(!prev);
      return !prev;
    });
  };

  return {
    detailsOpen,
    setDetailsOpen,
    resolved,
    enteringIds,
    detailsId,
    replies,
    messageCount,
    submit,
    toggleResolved,
  };
};
