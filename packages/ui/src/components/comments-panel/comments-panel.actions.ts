"use client";

/**
 * CommentsPanel 的动作：运行与撤销编辑、解决切换与读屏播报。
 * 评论本身（含 resolved / applied）由使用者维护，这里只保存运行中与失败的瞬时状态。
 */
import { useRef, useState } from "react";
import type { CommentsPanelView } from "./comments-panel.model.js";
import type { CommentsPanelBaseProps, CommentsPanelComment } from "./comments-panel.types.js";

const withFlag = (set: ReadonlySet<string>, id: string, on: boolean) => {
  const next = new Set(set);
  if (on) next.add(id);
  else next.delete(id);
  return next;
};

type ActionProps = Pick<CommentsPanelBaseProps, "onRunEdit" | "onUndoEdit" | "onResolveChange">;

export const useCommentsPanelActions = (props: ActionProps, view: CommentsPanelView) => {
  const [runningId, setRunningId] = useState<string | null>(null);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const [announcement, setAnnouncement] = useState("");
  const runningRef = useRef(false);
  const { onRunEdit, onUndoEdit, onResolveChange } = props;
  const { labels } = view;

  const settleRun = (id: string, ok: boolean) => {
    runningRef.current = false;
    setRunningId(null);
    setFailed((previous) => withFlag(previous, id, !ok));
    setAnnouncement(ok ? labels.editAppliedAnnouncement : labels.editFailedAnnouncement);
  };

  const runEdit =
    onRunEdit &&
    ((comment: CommentsPanelComment) => {
      if (runningRef.current) return;
      runningRef.current = true;
      setRunningId(comment.id);
      void Promise.resolve()
        .then(() => onRunEdit(comment))
        .then(
          () => settleRun(comment.id, true),
          () => settleRun(comment.id, false),
        );
    });

  const undoEdit =
    onUndoEdit &&
    ((comment: CommentsPanelComment) => {
      setFailed((previous) => withFlag(previous, comment.id, false));
      setAnnouncement(labels.editUndoneAnnouncement);
      void onUndoEdit(comment);
    });

  const toggleResolve =
    onResolveChange &&
    ((comment: CommentsPanelComment) => {
      const next = !comment.resolved;
      setAnnouncement(next ? labels.resolvedAnnouncement : labels.reopenedAnnouncement);
      onResolveChange(comment, next);
    });

  return { runningId, failed, announcement, runEdit, undoEdit, toggleResolve };
};
