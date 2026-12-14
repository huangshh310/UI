/**
 * CommentsPanel 的动作：新增评论、运行编辑与解决切换。
 */
import { useRef } from "react";
import type { Dispatch } from "react";
import type {
  CommentsPanelAuthor,
  CommentsPanelComment,
  CommentsPanelProps,
} from "./comments-panel.types.js";
import type { CommentsPanelAction } from "./comments-panel.reducer.js";

const beginRunEdit = (
  comment: CommentsPanelComment,
  {
    dispatch,
    runningRef,
    onRunEdit,
  }: {
    dispatch: Dispatch<CommentsPanelAction>;
    runningRef: { current: boolean };
    onRunEdit?: CommentsPanelProps["onRunEdit"];
  },
) => {
  if (!onRunEdit || runningRef.current) return;
  runningRef.current = true;
  dispatch({ type: "run-start", id: comment.id });
  void Promise.resolve()
    .then(() => onRunEdit(comment))
    .then(() => dispatch({ type: "run-success", id: comment.id }))
    .catch(() => dispatch({ type: "run-failure", id: comment.id }))
    .finally(() => {
      runningRef.current = false;
    });
};

export const useCommentsPanelActions = ({
  dispatch,
  currentUser,
  onAdd,
  onRunEdit,
  onUndoEdit,
  onResolveChange,
}: {
  dispatch: Dispatch<CommentsPanelAction>;
  currentUser: CommentsPanelAuthor;
  onAdd?: CommentsPanelProps["onAdd"];
  onRunEdit?: CommentsPanelProps["onRunEdit"];
  onUndoEdit?: CommentsPanelProps["onUndoEdit"];
  onResolveChange?: CommentsPanelProps["onResolveChange"];
}) => {
  const sequenceRef = useRef(0);
  const runningRef = useRef(false);
  const addComment = (text: string) => {
    const value = text.trim();
    if (!value) return false;
    const comment: CommentsPanelComment = {
      id: `local-${Date.now()}-${sequenceRef.current++}`,
      author: currentUser,
      createdAt: Date.now(),
      text: value,
    };
    dispatch({ type: "add", comment });
    onAdd?.(comment);
    return true;
  };

  const runEdit = (comment: CommentsPanelComment) => {
    beginRunEdit(comment, { dispatch, runningRef, onRunEdit });
  };

  const undoEdit = (comment: CommentsPanelComment) => {
    dispatch({ type: "undo", id: comment.id });
    void onUndoEdit?.(comment);
  };

  const toggleResolve = (comment: CommentsPanelComment, resolved: boolean) => {
    dispatch({ type: "resolve", id: comment.id, resolved });
    onResolveChange?.(comment, resolved);
  };

  return { addComment, runEdit, undoEdit, toggleResolve };
};
