import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface StreamAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
}

export interface StreamAttachment {
  label: string;
  kind?: "file" | "folder" | "table" | "link" | "tool" | "image" | "code" | "document";
  preview?: ReactNode;
  meta?: string;
}

export interface StreamDetails {
  facts?: readonly { label: string; value: ReactNode }[];
  items?: readonly { label: string; detail?: string; icon?: ReactNode }[];
}

export interface StreamMessage {
  id: string;
  from: string;
  to: string;
  kind: "ask" | "reply" | "handoff" | "share" | "question" | "spawn";
  text: string;
  at?: Date | string | number;
  replyTo?: string;
  typing?: boolean;
  attachments?: readonly StreamAttachment[];
  details?: StreamDetails;
}

export interface StreamSend {
  text: string;
  to: string[];
  replyTo?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface CollaborationStreamData {
  agents: readonly StreamAgent[];
  messages: readonly StreamMessage[];
}

/** CollaborationStream 内部生成的全部文案；含变量的文案为函数 */
export interface CollaborationStreamLabels extends DataStateLabels {
  defaultTitle: string;
  everyone: string;
  self: string;
  live: string;
  handoffBadge: string;
  awaitingReplyBadge: string;
  replyButton: string;
  replyToSenderAria: (sender: string) => string;
  sentToPrefix: string;
  viewOriginalMessage: string;
  openAttachmentAria: (label: string) => string;
  typingAria: string;
  typingIndicator: string;
  spawnedText: (from: string, to: string) => string;
  sentToText: (from: string, to: string) => string;
  unreadMessages: (count: number) => string;
  composerAria: string;
  composerPlaceholder: string;
  replyPlaceholder: (sender: string) => string;
  replyingPrefix: string;
  cancelReplyAria: string;
  sendingToPrefix: string;
  sendingToEveryone: string;
  mentionButtonAria: string;
  mentionListboxAria: string;
  sendAria: string;
  closePreviewAria: string;
  noPreviewContent: string;
}

export interface CollaborationStreamBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 可选对话标题，用于构成区域无障碍名称 */
  title?: string;
  /** 可选任务名称，拼接在无障碍名称中 */
  task?: string;
  /** 是否开启实时流式模式 */
  live?: boolean;
  /** 受控选中消息 id */
  selected?: string | null;
  /** 非受控初始选中消息 id */
  defaultSelected?: string | null;
  /** 选中消息变化回调 */
  onSelectedChange?: (id: string | null) => void;
  /** 受控筛选参与者 id */
  focusAgent?: string | null;
  /** 非受控初始筛选参与者 id */
  defaultFocusAgent?: string | null;
  /** 筛选参与者变化回调 */
  onFocusAgentChange?: (id: string | null) => void;
  /** 发送消息回调；未提供时不渲染输入框 */
  onSend?: (value: StreamSend) => void;
  /** 输入框占位文本 */
  placeholder?: string;
  /** 按名称在正文中渲染品牌/工具图标 */
  logos?: Readonly<Record<string, ReactNode>>;
  /** 消息区域最大高度（像素） */
  maxHeight?: number;
  /** 覆盖消息时间的展示格式 */
  formatDate?: (value: Date | string | number) => string;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<CollaborationStreamLabels>;
}

export type CollaborationStreamProps<TSource = CollaborationStreamData> =
  CollaborationStreamBaseProps & DataSourceProps<CollaborationStreamData, TSource>;
