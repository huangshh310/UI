/**
 * CommentThread 的类型定义：一条评论及其回复组成的线程，
 * 支持引用回复、智能体执行状态与可折叠明细、表情回应与已解决态。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 评论作者 */
export interface CommentThreadAuthor {
  /** 显示名称 */
  name: string;
  /** 角色或来源，例如「产品」「助理」 */
  role?: string;
  /** 作者类型：agent 使用实心信号色星形头像，user 使用次级底首字母 */
  kind?: "user" | "agent";
  /** 自定义头像节点 */
  avatar?: ReactNode;
  /** 头像图片地址，仅接受 http(s) 与相对路径；加载失败时回退到首字母或星形 */
  avatarUrl?: string;
}

/** 处理明细中的一行标签/内容对；details 也接受纯字符串行 */
export interface CommentThreadDetail {
  /** 行标签 */
  label: string;
  /** 行内容 */
  value: ReactNode;
}

/** 一条消息上的表情回应 */
export interface CommentThreadReaction {
  /** 表情字符，同一条消息内保持唯一 */
  emoji: string;
  /** 回应数量 */
  count: number;
  /** 当前用户是否已回应 */
  mine?: boolean;
}

/** 引用回复时附在消息上方的原文摘要 */
export interface CommentThreadQuote {
  /** 被引用消息的 id，便于消费方路由或跳转 */
  messageId?: string;
  /** 被引用消息的作者名 */
  author: string;
  /** 被引用原文的纯文本摘要 */
  excerpt?: string;
}

/** 线程中的一条消息 */
export interface CommentThreadMessage {
  /** 稳定标识 */
  id: string;
  /** 作者 */
  author: CommentThreadAuthor;
  /** 发送时间；与 time 同时提供时 time 优先，createdAt 仍用于 datetime 语义 */
  createdAt?: Date | number;
  /** 显式时间文案，例如「刚刚」；缺省时按 createdAt 显示相对时间 */
  time?: string;
  /** 正文；字符串中的反引号片段渲染为命令 chip，@提及渲染为信号色 */
  body: ReactNode;
  /** 引用回复的原文摘要 */
  quote?: CommentThreadQuote;
  /** 智能体处理状态；仅当消息有状态时才渲染可折叠明细入口 */
  status?: "thinking" | "done" | "error";
  /** 状态说明，例如「编辑已完成 · 3 个文件」 */
  statusLabel?: string;
  /** 可展开的处理明细，支持文本或带标签的内容 */
  details?: (CommentThreadDetail | string)[];
  /** 表情回应 */
  reactions?: CommentThreadReaction[];
}

/** 组件数据模型：线程中的全部消息，由使用者提供并维护 */
export type CommentThreadData = CommentThreadMessage[];

/** onReply 的返回值：返回 Promise 时组件在等待期间展示输入中状态，拒绝时展示错误提示 */
export type CommentThreadReplyResult = Promise<void> | void;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CommentThreadLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  messageCount: (count: number) => string;
  resolve: string;
  resolved: string;
  close: string;
  /** 消息记录区的无障碍名称 */
  log: string;
  /** 智能体输入中时作者行的时间位文案 */
  typing: string;
  /** 智能体输入中的读屏文案 */
  typingAnnouncement: string;
  /** 输入框占位；assistant 为智能体名称 */
  replyPlaceholder: (assistant: string | undefined) => string;
  /** 输入框的无障碍名称 */
  replyInput: string;
  send: string;
  replyingTo: (author: string) => string;
  cancelQuote: string;
  replyError: string;
  quoteMessage: (author: string) => string;
  reaction: (emoji: string, count: number, mine: boolean) => string;
  statusThinking: string;
  statusDone: string;
  statusError: string;
  justNow: string;
  minutesAgo: (minutes: number) => string;
  hoursAgo: (hours: number) => string;
  daysAgo: (days: number) => string;
}

export interface CommentThreadBaseProps
  extends Omit<ComponentProps<"article">, "title" | "onReply">, DataStatusProps {
  /** 智能体；用于输入框占位提示与等待回复时的输入中状态 */
  assistant?: CommentThreadAuthor;
  /** 线程标题，默认 labels.title */
  title?: ReactNode;
  /**
   * 提交回复时触发，第二个参数是当前引用，没有引用时为 null；未提供时不渲染回复框与引用按钮。
   * 新消息由使用者追加到 data；返回 Promise 时等待期间展示输入中状态，拒绝时展示错误提示。
   */
  onReply?: (body: string, quote: CommentThreadQuote | null) => CommentThreadReplyResult;
  /** 切换表情回应时触发，active 为切换后的状态；未提供时表情回应只读展示 */
  onReact?: (messageId: string, emoji: string, active: boolean) => void;
  /** 受控已解决态 */
  resolved?: boolean;
  /** 非受控初始已解决态，默认 false */
  defaultResolved?: boolean;
  /** 提供后标题区显示解决按钮；点击切换已解决态并回传新状态 */
  onResolveChange?: (resolved: boolean) => void;
  /** 提供后标题区显示关闭按钮 */
  onClose?: () => void;
  /** 覆盖超过 30 天的消息日期格式 */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<CommentThreadLabels>;
}

export type CommentThreadProps<TSource = CommentThreadData> = CommentThreadBaseProps &
  DataSourceProps<CommentThreadData, TSource>;
