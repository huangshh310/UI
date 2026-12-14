/**
 * CommentsPanel 的文本分类、筛选、排序与相对时间。
 */
import type {
  CommentsPanelComment,
  CommentsPanelFilter,
  CommentsPanelSort,
} from "./comments-panel.types.js";

const DAY_FORMAT = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" });

/** text 是否以 /edit 开头 */
export const isEditComment = (text: string) => /^\/edit(?:\s|$)/i.test(text.trim());

/** text 是否以问号结尾 */
export const isQuestionComment = (text: string) => /[?？]\s*$/.test(text.trim());

/** 拆出开头的 /edit 指令与剩余正文 */
export const splitCommentCommand = (text: string) => {
  const match = text.trim().match(/^(\/edit)(?:\s+|$)([\s\S]*)$/i);
  return match ? { command: match[1], body: match[2] } : { command: null, body: text };
};

const relativeLabel = (seconds: number) => {
  if (seconds < 45) return "刚刚";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `${days} 天前` : null;
};

/** 返回显示文案与 datetime 属性 */
export const formatCommentTime = (comment: CommentsPanelComment, now: number) => {
  if (comment.createdAt === undefined) {
    return comment.time ? { label: comment.time, dateTime: undefined } : null;
  }
  const time = new Date(comment.createdAt).getTime();
  if (Number.isNaN(time)) {
    return comment.time ? { label: comment.time, dateTime: undefined } : null;
  }
  if (comment.time) return { label: comment.time, dateTime: new Date(time).toISOString() };
  const label = relativeLabel(Math.max(0, Math.round((now - time) / 1000)));
  return {
    label: label ?? DAY_FORMAT.format(time),
    dateTime: new Date(time).toISOString(),
  };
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
export const filterComments = (
  comments: CommentsPanelComment[],
  filter: CommentsPanelFilter,
  resolved: ReadonlySet<string>,
) =>
  comments.filter((comment) => {
    if (filter === "all") return true;
    if (resolved.has(comment.id)) return false;
    return filter === "edits" ? isEditComment(comment.text) : isQuestionComment(comment.text);
  });

export const commentMatchesFilter = (comment: CommentsPanelComment, filter: CommentsPanelFilter) =>
  filter === "all" ||
  (filter === "edits" ? isEditComment(comment.text) : isQuestionComment(comment.text));

/** 可运行的编辑数量：未解决且未运行 */
export const countEdits = (
  comments: CommentsPanelComment[],
  resolved: ReadonlySet<string>,
  applied: ReadonlySet<string>,
) =>
  comments.filter(
    (comment) =>
      isEditComment(comment.text) && !resolved.has(comment.id) && !applied.has(comment.id),
  ).length;
