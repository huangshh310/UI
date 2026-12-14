"use client";

/**
 * CommentsPanel 的组合状态：Reducer 管理评论与动作，派生当前筛选/排序后的列表。
 */
import { useReducer } from "react";
import { useCommentsPanelActions } from "./comments-panel.actions.js";
import { commentsPanelReducer, createCommentsPanelStore } from "./comments-panel.reducer.js";
import type {
  CommentsPanelAuthor,
  CommentsPanelComment,
  CommentsPanelFilter,
  CommentsPanelProps,
  CommentsPanelSort,
} from "./comments-panel.types.js";
import { countEdits, filterComments, sortComments } from "./comments-panel.utils.js";
import { useCommentsPanelClock } from "./use-comments-panel-clock.js";

export interface CommentsPanelState {
  visible: CommentsPanelComment[];
  filter: CommentsPanelFilter;
  setFilter: (filter: CommentsPanelFilter) => void;
  sort: CommentsPanelSort;
  setSort: (sort: CommentsPanelSort) => void;
  editCount: number;
  resolved: ReadonlySet<string>;
  applied: ReadonlySet<string>;
  runningId: string | null;
  failed: ReadonlySet<string>;
  lastAddedId: string | null;
  announcement: string;
  now: number;
  canRunEdits: boolean;
  addComment: (text: string) => boolean;
  runEdit: (comment: CommentsPanelComment) => void;
  undoEdit: (comment: CommentsPanelComment) => void;
  toggleResolve: (comment: CommentsPanelComment, resolved: boolean) => void;
}

interface CommentsPanelStateArgs {
  comments?: CommentsPanelComment[];
  currentUser: CommentsPanelAuthor;
  defaultFilter: CommentsPanelFilter;
  defaultSort: CommentsPanelSort;
  onAdd?: CommentsPanelProps["onAdd"];
  onRunEdit?: CommentsPanelProps["onRunEdit"];
  onUndoEdit?: CommentsPanelProps["onUndoEdit"];
  onResolveChange?: CommentsPanelProps["onResolveChange"];
}

export const useCommentsPanel = ({
  comments,
  currentUser,
  defaultFilter,
  defaultSort,
  onAdd,
  onRunEdit,
  onUndoEdit,
  onResolveChange,
}: CommentsPanelStateArgs): CommentsPanelState => {
  const [store, dispatch] = useReducer(
    commentsPanelReducer,
    { comments, defaultFilter, defaultSort },
    createCommentsPanelStore,
  );
  const now = useCommentsPanelClock();
  const actions = useCommentsPanelActions({
    dispatch,
    currentUser,
    onAdd,
    onRunEdit,
    onUndoEdit,
    onResolveChange,
  });
  const visible = sortComments(
    filterComments(store.items, store.filter, store.resolved),
    store.sort,
  );
  const editCount = countEdits(store.items, store.resolved, store.applied);

  return {
    visible,
    filter: store.filter,
    setFilter: (filter) => dispatch({ type: "filter", filter }),
    sort: store.sort,
    setSort: (sort) => dispatch({ type: "sort", sort }),
    editCount,
    resolved: store.resolved,
    applied: store.applied,
    runningId: store.runningId,
    failed: store.failed,
    lastAddedId: store.lastAddedId,
    announcement: store.announcement,
    now,
    canRunEdits: Boolean(onRunEdit),
    ...actions,
  };
};
