/**
 * Conversation 的类型定义：流式对话滚动视口、智能贴底锚定、固定头尾插槽、空状态与回到底部悬浮触发器。
 */
import type { ComponentProps, ReactNode } from "react";

export type ConversationVariant = "minimal" | "surface" | "glass";
export type ConversationContentSize = "sm" | "md" | "lg";
export type ConversationEmptyStateSize = "sm" | "md" | "lg";
export type ConversationEmptyStateAlign = "center" | "left";
export type ConversationScrollButtonVariant = "pill" | "icon";

/** 组件内部生成的文案；含变量的文案为函数 */
export interface ConversationLabels {
  /** ConversationEmptyState 未传 title 时的欢迎标题 */
  emptyTitle: string;
  /** 回到底部按钮的文字与无障碍名称 */
  scrollToBottom: string;
  /** 存在未读时回到底部按钮的无障碍名称 */
  scrollToBottomUnread: (label: string, count: number) => string;
}

export interface ConversationContextValue {
  isAtBottom: boolean;
  isAtTop: boolean;
  isScrollable: boolean;
  unreadCount: number;
  scrollToBottom: (behavior?: ScrollBehavior) => void;
  /** 已合并默认值的文案 */
  labels: ConversationLabels;
}

export interface ConversationProps extends ComponentProps<"div"> {
  /** 外观风格：minimal 无框容器、surface 抬升卡片画布、glass 毛玻璃容器，默认 minimal */
  variant?: ConversationVariant;
  /** 是否在视口存在溢出时按方向智能叠加边缘渐变遮罩，默认 false */
  fadeEdges?: boolean;
  /** 判定贴底的像素阈值，默认 36 */
  bottomThreshold?: number;
  /** 初始挂载存在溢出时是否自动定位到底部，默认 true */
  autoScrollOnMount?: boolean;
  /** 用户上滚离开底部期间新增的未读回合数，默认 0 */
  unreadCount?: number;
  /** 固定在滚动视口顶部的头部插槽（如会话标题、状态或模型信息） */
  header?: ReactNode;
  /** 固定在滚动视口底部的尾部插槽（如对话输入栏或快捷追问条） */
  footer?: ReactNode;
  /** 覆盖组件内部文案，经上下文传给空状态与回到底部按钮 */
  labels?: Partial<ConversationLabels>;
  /** 贴底状态变化回调 */
  onAtBottomChange?: (atBottom: boolean) => void;
}

export interface ConversationContentProps extends ComponentProps<"div"> {
  /** 内容区阅读宽度与排版间距密度，默认 md */
  size?: ConversationContentSize;
}

export interface ConversationEmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  /** 可选视觉标志（仅在传入时渲染，留空以保持极简排版焦点） */
  icon?: ReactNode;
  /** 可选顶部细小眉标（如当前模型或工作区分支） */
  badge?: ReactNode;
  /** 欢迎主标题，默认取 labels.emptyTitle */
  title?: ReactNode;
  /** 可选辅助引导说明 */
  description?: ReactNode;
  /** 留白与标题尺度，默认 md */
  size?: ConversationEmptyStateSize;
  /** 对齐方式：center 居中引导（默认）、left 编辑式左对齐 */
  align?: ConversationEmptyStateAlign;
}

export interface ConversationScrollButtonProps extends ComponentProps<"button"> {
  /** 按钮外观：pill 胶囊文案按钮、icon 极简圆形悬浮按钮，默认 pill */
  variant?: ConversationScrollButtonVariant;
  /** 覆盖按钮文案；未传的键取所在 Conversation 的 labels */
  labels?: Partial<Pick<ConversationLabels, "scrollToBottom" | "scrollToBottomUnread">>;
  /** 强制展示开关（用于受控预览），未传时仅在离开底部后显示 */
  forceVisible?: boolean;
}
