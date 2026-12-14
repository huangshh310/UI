/**
 * CommentsPanel 的状态机：评论、筛选、排序、解决与运行编辑。
 */
import type {
  CommentsPanelComment,
  CommentsPanelFilter,
  CommentsPanelSort,
} from "./comments-panel.types.js";
import { commentMatchesFilter } from "./comments-panel.utils.js";

export interface CommentsPanelStore {
  items: CommentsPanelComment[];
  resolved: ReadonlySet<string>;
  applied: ReadonlySet<string>;
  runningId: string | null;
  failed: ReadonlySet<string>;
  lastAddedId: string | null;
  announcement: string;
  filter: CommentsPanelFilter;
  sort: CommentsPanelSort;
}

export type CommentsPanelAction =
  | { type: "filter"; filter: CommentsPanelFilter }
  | { type: "sort"; sort: CommentsPanelSort }
  | { type: "add"; comment: CommentsPanelComment }
  | { type: "resolve"; id: string; resolved: boolean }
  | { type: "run-start"; id: string }
  | { type: "run-success"; id: string }
  | { type: "run-failure"; id: string }
  | { type: "undo"; id: string };

const withFlag = (set: ReadonlySet<string>, id: string, on: boolean) => {
  const next = new Set(set);
  if (on) next.add(id);
  else next.delete(id);
  return next;
};

export const createCommentsPanelStore = ({
  comments,
  defaultFilter,
  defaultSort,
}: {
  comments?: CommentsPanelComment[];
  defaultFilter: CommentsPanelFilter;
  defaultSort: CommentsPanelSort;
}): CommentsPanelStore => ({
  items: comments ?? [],
  resolved: new Set(
    (comments ?? []).filter((comment) => comment.resolved).map((comment) => comment.id),
  ),
  applied: new Set<string>(),
  runningId: null,
  failed: new Set<string>(),
  lastAddedId: null,
  announcement: "",
  filter: defaultFilter,
  sort: defaultSort,
});

const addCommentToStore = (state: CommentsPanelStore, comment: CommentsPanelComment) => ({
  ...state,
  items: [...state.items, comment],
  lastAddedId: comment.id,
  filter: commentMatchesFilter(comment, state.filter) ? state.filter : "all",
  announcement: "已添加评论",
});

const resolveInStore = (state: CommentsPanelStore, id: string, resolved: boolean) => ({
  ...state,
  resolved: withFlag(state.resolved, id, resolved),
  announcement: resolved ? "已解决评论" : "已重新打开评论",
});

const startRunInStore = (state: CommentsPanelStore, id: string) => ({
  ...state,
  runningId: id,
  failed: withFlag(state.failed, id, false),
});

const completeRunInStore = (state: CommentsPanelStore, id: string) => ({
  ...state,
  runningId: null,
  applied: withFlag(state.applied, id, true),
  announcement: "编辑已应用，可撤销",
});

const failRunInStore = (state: CommentsPanelStore, id: string) => ({
  ...state,
  runningId: null,
  failed: withFlag(state.failed, id, true),
  announcement: "编辑运行失败，请重试",
});

const undoInStore = (state: CommentsPanelStore, id: string) => ({
  ...state,
  runningId: state.runningId === id ? null : state.runningId,
  applied: withFlag(state.applied, id, false),
  failed: withFlag(state.failed, id, false),
  announcement: "已撤销编辑，可重新运行",
});

export const commentsPanelReducer = (
  state: CommentsPanelStore,
  action: CommentsPanelAction,
): CommentsPanelStore => {
  switch (action.type) {
    case "filter":
      return { ...state, filter: action.filter };
    case "sort":
      return { ...state, sort: action.sort };
    case "add":
      return addCommentToStore(state, action.comment);
    case "resolve":
      return resolveInStore(state, action.id, action.resolved);
    case "run-start":
      return startRunInStore(state, action.id);
    case "run-success":
      return completeRunInStore(state, action.id);
    case "run-failure":
      return failRunInStore(state, action.id);
    case "undo":
      return undoInStore(state, action.id);
    default:
      return state;
  }
};
