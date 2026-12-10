/**
 * Message 的类型定义：单回合对话复合原语，支持无框助手响应、元信息头、多版本分支切换、原位编辑与异常重试。
 */
import type { ComponentProps, ReactNode } from "react";

export type MessageRole = "user" | "assistant" | "system";
export type MessageStatus = "ready" | "streaming" | "stopped" | "error";
export type MessageVariant = "default" | "compact" | "flat";
export type MessageActionTone = "default" | "destructive";

export interface MessageContextValue {
  from: MessageRole;
  status: MessageStatus;
  variant: MessageVariant;
  errorMessage?: string;
  onRetry?: () => void;
}

export interface MessageProps extends ComponentProps<"article"> {
  /** 消息发送方角色（采用 from 属性命名，避免与原生 ARIA role 冲突） */
  from: MessageRole;
  /** 生成状态，默认 ready */
  status?: MessageStatus;
  /** 排版视觉变体：default 经典气泡+无框流式、compact 紧凑侧栏、flat 全左对齐极简流，默认 default */
  variant?: MessageVariant;
  /** 可选发送方或助手展示名 */
  author?: string;
  /** 可选模型标识等宽徽章（如 "Matt Pro 4"） */
  model?: string;
  /** 可选时间戳文案（如 "刚刚" / "14:22"） */
  timestamp?: string;
  /** 可选头像节点 */
  avatar?: ReactNode;
  /** status="error" 时展示的错误说明 */
  errorMessage?: string;
  /** status="error" 时点击重试的回调 */
  onRetry?: () => void;
}

export interface MessageContentProps extends ComponentProps<"div"> {}

export interface MessageActionsProps extends ComponentProps<"div"> {
  /** 是否默认弱化并在消息悬停或键盘聚焦时显现，默认 false */
  revealOnHover?: boolean;
}

export interface MessageActionProps extends ComponentProps<"button"> {
  /** 无障碍操作说明（必填以确保图标按钮可访问） */
  label: string;
  /** 是否处于激活态（如已点赞/已点踩） */
  active?: boolean;
  /** 动作色调，默认 default */
  tone?: MessageActionTone;
  /** 传入后点击自动写入剪贴板并在短时间内切换已复制视觉反馈 */
  copyText?: string;
}

export interface MessageBranchProps extends ComponentProps<"div"> {
  /** 非受控初始分支索引，默认 0 */
  defaultBranch?: number;
  /** 受控当前分支索引 */
  branch?: number;
  /** 分支切换回调 */
  onBranchChange?: (branch: number) => void;
}

export interface MessageBranchContentProps extends ComponentProps<"div"> {
  children: ReactNode;
}

export interface MessageBranchSelectorProps extends ComponentProps<"div"> {}

export interface MessageEditFormProps {
  /** 初始待编辑文本 */
  defaultValue: string;
  /** 保存并重新生成回调 */
  onSave: (nextText: string) => void;
  /** 取消编辑回调 */
  onCancel: () => void;
  /** 提交按钮文案，默认「保存并重发」 */
  submitLabel?: string;
  className?: string;
}

export type MessageReceiptStatus = "sending" | "sent" | "read";

export interface MessageStreamingTextProps extends ComponentProps<"span"> {
  /** 完整目标文本；增长为前缀续写时不重置，非前缀变化时重置重新打字 */
  text: string;
  /** 每个 tick 追加的字符数，默认 4 */
  charsPerTick?: number;
  /** 追加节拍毫秒数，默认 28 */
  interval?: number;
  /** 完整显示后触发一次 */
  onComplete?: () => void;
}

export interface MessageReceiptProps extends ComponentProps<"div"> {
  /** 送达状态：sending 发送中、sent 已送达、read 已读 */
  status: MessageReceiptStatus;
  /** 是否追加「已编辑」标记 */
  edited?: boolean;
  /** 可选时间文案（如 "14:22"），跟在状态词后 */
  time?: string;
}
