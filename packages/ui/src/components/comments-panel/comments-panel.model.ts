/**
 * CommentsPanel 的默认文案与时间格式化。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { CommentsPanelComment, CommentsPanelLabels } from "./comments-panel.types.js";

export const DEFAULT_COMMENTS_PANEL_LABELS: CommentsPanelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "还没有评论",
  title: "评论",
  placeholder: "添加评论，或输入 /edit…",
  close: "关闭评论",
  filterGroup: "筛选评论",
  filterAll: "全部",
  filterQuestions: "提问",
  filterEdits: "编辑",
  editCount: (label, count) => `${label}，${count} 个`,
  noMatches: "没有符合条件的评论",
  sort: "排序评论",
  sortNewest: "最新优先",
  sortOldest: "最早优先",
  addComment: "添加评论",
  send: "发送评论",
  runEdit: "运行编辑",
  running: "运行中…",
  retryEdit: "重试",
  editApplied: "编辑已应用",
  undo: "撤销",
  resolve: "解决评论",
  reopen: "重新打开评论",
  resolveHint: "解决",
  reopenHint: "重新打开",
  resolvedAnnouncement: "已解决评论",
  reopenedAnnouncement: "已重新打开评论",
  editAppliedAnnouncement: "编辑已应用，可撤销",
  editFailedAnnouncement: "编辑运行失败，请重试",
  editUndoneAnnouncement: "已撤销编辑，可重新运行",
  justNow: "刚刚",
  minutesAgo: (minutes) => `${minutes} 分钟前`,
  hoursAgo: (hours) => `${hours} 小时前`,
  daysAgo: (days) => `${days} 天前`,
};

/** 各部件共享的展示配置：文案与日期格式 */
export interface CommentsPanelView {
  labels: CommentsPanelLabels;
  formatDate: (date: Date) => string;
}

const DAY_FORMAT = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric" });

export const defaultFormatCommentsDate = (date: Date) => DAY_FORMAT.format(date);

const relativeLabel = (seconds: number, labels: CommentsPanelLabels) => {
  if (seconds < 45) return labels.justNow;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return labels.minutesAgo(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return labels.hoursAgo(hours);
  const days = Math.floor(hours / 24);
  return days < 30 ? labels.daysAgo(days) : null;
};

/** 返回显示文案与 datetime 属性；显式 time 优先 */
export const formatCommentTime = (
  comment: CommentsPanelComment,
  now: number,
  view: CommentsPanelView,
) => {
  const date = comment.createdAt === undefined ? null : new Date(comment.createdAt);
  if (!date || Number.isNaN(date.getTime())) {
    return comment.time ? { label: comment.time, dateTime: undefined } : null;
  }
  const dateTime = date.toISOString();
  if (comment.time) return { label: comment.time, dateTime };
  const label = relativeLabel(Math.max(0, Math.round((now - date.getTime()) / 1000)), view.labels);
  return { label: label ?? view.formatDate(date), dateTime };
};
