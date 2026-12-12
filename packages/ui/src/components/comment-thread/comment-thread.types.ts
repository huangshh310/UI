/**
 * CommentThread 的类型定义：卡片式评论线程——主评论、缩进嵌套回复、
 * 智能体执行报告与可折叠详情，底部常驻回复输入框。
 */
import type { ComponentProps, ReactNode } from "react";

/** 评论作者 */
export interface CommentThreadAuthor {
  /** 显示名称 */
  name: string;
  /** 角色或来源，例如「Reviewer Agent」 */
  role?: string;
  /** 作者类型：agent 使用像素星形头像与渐变底，user 使用浅色底首字母 */
  kind?: "user" | "agent";
  /** 自定义头像；缺省时按 kind 渲染 */
  avatar?: ReactNode;
}

/** 处理详情中的一行（label/value 对）；details 也接受纯字符串行 */
export interface CommentThreadDetail {
  /** 行标签 */
  label: string;
  /** 行内容 */
  value: ReactNode;
}

/** 一条回复（可继续嵌套，渲染最多缩进两层） */
export interface CommentThreadReply {
  /** 稳定标识 */
  id: string;
  /** 回复作者 */
  author: CommentThreadAuthor;
  /** 回复正文；字符串中的反引号片段（如 `/edit`）渲染为命令 chip */
  body: ReactNode;
  /** 时间文案 */
  time?: string;
  /** 嵌套回复 */
  replies?: CommentThreadReply[];
}

/** 主评论 */
export interface CommentThreadItem {
  /** 稳定标识 */
  id: string;
  /** 作者 */
  author: CommentThreadAuthor;
  /** 正文；字符串中的反引号片段（如 `/edit`）渲染为命令 chip */
  body: ReactNode;
  /** 时间文案 */
  time?: string;
  /** 智能体处理状态；thinking 时显示进行中提示并禁用回复输入 */
  status?: "thinking" | "done" | "error";
  /** 状态说明，例如「编辑已完成」 */
  statusLabel?: string;
  /** 可展开的处理详情；字符串数组渲染为等宽行，或 label/value 对 */
  details?: (CommentThreadDetail | string)[];
  /** 回复列表 */
  replies?: CommentThreadReply[];
}

export interface CommentThreadProps extends Omit<ComponentProps<"article">, "title"> {
  /** 主评论 */
  comment: CommentThreadItem;
  /** 卡片标题，默认「评论」 */
  title?: ReactNode;
  /** 回复输入框的占位文案 */
  replyPlaceholder?: string;
  /** 发送回复时触发；正文为空时不会触发 */
  onReply?: (body: string) => void;
  /** 提供后标题区显示 Resolve 按钮；点击切换已解决态并回传新状态 */
  onResolveChange?: (resolved: boolean) => void;
  /** 初始已解决态（非受控），默认 false */
  defaultResolved?: boolean;
  /** 提供后标题区右上角显示关闭按钮 */
  onClose?: () => void;
}
