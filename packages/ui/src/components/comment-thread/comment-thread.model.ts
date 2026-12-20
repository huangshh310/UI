/**
 * CommentThread 的默认文案与时间格式化。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { CommentThreadLabels, CommentThreadMessage } from "./comment-thread.types.js";

export const DEFAULT_COMMENT_THREAD_LABELS: CommentThreadLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "还没有评论，写下第一条吧。",
  title: "评论",
  messageCount: (count) => `${count} 条消息`,
  resolve: "解决",
  resolved: "已解决",
  close: "关闭评论",
  log: "评论记录",
  typing: "正在输入",
  typingAnnouncement: "正在回复这条评论",
  replyPlaceholder: (assistant) => (assistant ? `回复，或提问 @${assistant}…` : "回复这条评论…"),
  replyInput: "回复内容",
  send: "发送回复",
  replyingTo: (author) => `回复 ${author}`,
  cancelQuote: "取消引用",
  replyError: "助手暂时没有回应，请稍后再试。",
  quoteMessage: (author) => `引用回复 ${author} 的消息`,
  reaction: (emoji, count, mine) => `${emoji} ${count} 个回应${mine ? "，已选择" : ""}`,
  statusThinking: "正在整理回复…",
  statusDone: "已完成",
  statusError: "处理失败",
  justNow: "刚刚",
  minutesAgo: (minutes) => `${minutes} 分钟前`,
  hoursAgo: (hours) => `${hours} 小时前`,
  daysAgo: (days) => `${days} 天前`,
};

/** 各部件共享的展示配置：文案与日期格式 */
export interface CommentThreadView {
  labels: CommentThreadLabels;
  formatDate: (date: Date) => string;
}

const DAY_FORMAT = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric" });

export const defaultFormatCommentDate = (date: Date) => DAY_FORMAT.format(date);

const relativeLabel = (seconds: number, labels: CommentThreadLabels) => {
  if (seconds < 45) return labels.justNow;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return labels.minutesAgo(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return labels.hoursAgo(hours);
  const days = Math.floor(hours / 24);
  return days < 30 ? labels.daysAgo(days) : null;
};

/** 显式 time 优先；否则按 createdAt 生成相对时间，超过 30 天显示日期 */
export const formatCommentTime = (
  message: CommentThreadMessage,
  now: number,
  view: CommentThreadView,
) => {
  if (message.time) {
    const stamp = message.createdAt ? new Date(message.createdAt) : null;
    return {
      label: message.time,
      dateTime: stamp && !Number.isNaN(stamp.getTime()) ? stamp.toISOString() : undefined,
    };
  }
  if (message.createdAt === undefined) return null;
  const date = new Date(message.createdAt);
  if (Number.isNaN(date.getTime())) return null;
  const label = relativeLabel(Math.max(0, Math.round((now - date.getTime()) / 1000)), view.labels);
  return { label: label ?? view.formatDate(date), dateTime: date.toISOString() };
};
