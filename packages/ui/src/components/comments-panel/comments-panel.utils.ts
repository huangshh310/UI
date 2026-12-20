/**
 * CommentsPanel 的文本分类、筛选与排序。
 */
import type {
  CommentsPanelComment,
  CommentsPanelFilter,
  CommentsPanelSort,
} from "./comments-panel.types.js";

/** text 是否以 /edit 开头 */
export const isEditComment = (text: string) => /^\/edit(?:\s|$)/i.test(text.trim());

/** text 是否以问号结尾 */
export const isQuestionComment = (text: string) => /[?？]\s*$/.test(text.trim());

/** 拆出开头的 /edit 指令与剩余正文 */
export const splitCommentCommand = (text: string) => {
  const match = text.trim().match(/^(\/edit)(?:\s+|$)([\s\S]*)$/i);
  return match ? { command: match[1], body: match[2] } : { command: null, body: text };
};

const stampOf = (comment: CommentsPanelComment) => {
  if (comment.createdAt === undefined) return 0;
  const value = new Date(comment.createdAt).getTime();
  return Number.isNaN(value) ? 0 : value;
};

export const sortComments = (comments: CommentsPanelComment[], sort: CommentsPanelSort) => {
  // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 不提供 toSorted，先克隆再排序
  return [...comments].sort((a, b) =>
    sort === "newest" ? stampOf(b) - stampOf(a) : stampOf(a) - stampOf(b),
  );
};

/** All 展示全部；Questions / Edits 排除已解决项，已应用的编辑仍留在 Edits 中 */
export const filterComments = (comments: CommentsPanelComment[], filter: CommentsPanelFilter) =>
  comments.filter((comment) => {
    if (filter === "all") return true;
    if (comment.resolved) return false;
    return filter === "edits" ? isEditComment(comment.text) : isQuestionComment(comment.text);
  });

/** 可运行的编辑数量：未解决且未应用 */
export const countEdits = (comments: CommentsPanelComment[]) =>
  comments.filter((comment) => isEditComment(comment.text) && !comment.resolved && !comment.applied)
    .length;
