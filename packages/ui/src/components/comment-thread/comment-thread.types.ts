/**
 * CommentThread 的类型定义：一条评论及其回复组成的线程，
 * 支持引用回复、智能体执行状态与可折叠明细、表情回应与已解决态。
 */
import type { ComponentProps, ReactNode } from "react";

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

/** onReply 的返回值：同步消息、异步消息或空（只发布用户回复） */
export type CommentThreadReplyResult =
  CommentThreadMessage | Promise<CommentThreadMessage | void> | void;

export interface CommentThreadProps extends Omit<ComponentProps<"article">, "title" | "onReply"> {
  /** 受控消息列表；传入后新回复不会自动追加，由消费方更新该数组 */
  messages?: CommentThreadMessage[];
  /** 非受控初始消息；组件在本地追加用户回复与 onReply 返回的智能体回复 */
  initialMessages?: CommentThreadMessage[];
  /** 当前回复者，默认「你」 */
  currentUser?: CommentThreadAuthor;
  /** 智能体；用于输入框占位提示与等待回复时的输入中状态 */
  assistant?: CommentThreadAuthor;
  /** 线程标题，默认「评论」 */
  title?: ReactNode;
  /** 输入框占位文案；缺省时根据 assistant 生成 */
  replyPlaceholder?: string;
  /**
   * 提交回复时触发。返回一条消息（或 Promise）时，组件在非受控模式下追加为智能体回复；
   * 返回空则只发布用户回复。第二个参数是当前引用，没有引用时为 null。
   */
  onReply?: (body: string, quote: CommentThreadQuote | null) => CommentThreadReplyResult;
  /** 切换表情回应时触发，active 为切换后的状态 */
  onReact?: (messageId: string, emoji: string, active: boolean) => void;
  /** 提供后标题区显示解决按钮；点击切换已解决态并回传新状态 */
  onResolveChange?: (resolved: boolean) => void;
  /** 初始已解决态（非受控），默认 false */
  defaultResolved?: boolean;
  /** 提供后标题区显示关闭按钮 */
  onClose?: () => void;
}
