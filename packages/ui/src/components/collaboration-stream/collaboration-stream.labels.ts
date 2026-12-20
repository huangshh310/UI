import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { CollaborationStreamLabels } from "./collaboration-stream.types.js";

export const DEFAULT_COLLABORATION_STREAM_LABELS: CollaborationStreamLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体对话",
  everyone: "所有人",
  self: "你",
  live: "实时",
  handoffBadge: "交接",
  awaitingReplyBadge: "待你回复",
  replyButton: "回复",
  replyToSenderAria: (sender) => `回复${sender}`,
  sentToPrefix: "发给",
  viewOriginalMessage: "查看原消息",
  openAttachmentAria: (label) => `打开 ${label}`,
  typingAria: "正在输入",
  typingIndicator: "正在输入…",
  spawnedText: (from, to) => `${from} 启动了 ${to}`,
  sentToText: (from, to) => `${from} 发给 ${to}`,
  unreadMessages: (count) => `${count} 条新消息`,
  composerAria: "消息",
  composerPlaceholder: "给智能体发消息，输入 @ 提及成员",
  replyPlaceholder: (sender) => `回复${sender}…`,
  replyingPrefix: "回复",
  cancelReplyAria: "取消回复",
  sendingToPrefix: "发送给",
  sendingToEveryone: "发送给所有人",
  mentionButtonAria: "提及智能体",
  mentionListboxAria: "提及智能体",
  sendAria: "发送",
  closePreviewAria: "关闭预览",
  noPreviewContent: "暂无预览内容",
};

export function defaultStreamFormatDate(value: Date | string | number): string {
  if (typeof value === "string") return value;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(date);
}
