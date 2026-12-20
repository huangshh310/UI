/**
 * PromptQueue 的类型定义：流式生成期间待发送消息队列，支持数据适配、状态视图、暂停续发、立即插队、编辑回填与移除。
 */
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type PromptQueueVariant = "default" | "glass" | "elevated";
export type PromptQueueSize = "sm" | "md";
export type PromptQueuePriority = "normal" | "high";
export type QueuedPromptPriority = PromptQueuePriority;

export interface PromptQueueItem {
  id: string;
  /** 待发送的指令文本 */
  content: string;
  /** 可选附加说明（如附带文件数或上下文标识） */
  meta?: string;
  /** 优先级标识：high 将以高对比标点突出提示 */
  priority?: PromptQueuePriority;
}

export type QueuedPromptItem = PromptQueueItem;

export interface PromptQueueLabels extends DataStateLabels {
  /** 页头计数文案 */
  count: (count: number) => string;
  /** 正常自动发送副标题 */
  statusReady: string;
  /** 已暂停自动发送副标题 */
  statusPaused: string;
  /** 暂停按钮文字 */
  pause: string;
  /** 恢复按钮文字 */
  resume: string;
  /** 清空按钮文字 */
  clearAll: string;
  /** 高优先级徽章文字 */
  priorityHigh: string;
  /** 立即发送按钮无障碍名称 */
  sendNow: (content: string) => string;
  /** 立即发送按钮提示文本 */
  sendNowTitle: string;
  /** 编辑按钮无障碍名称 */
  edit: (content: string) => string;
  /** 移除按钮无障碍名称 */
  remove: (content: string) => string;
}

export interface PromptQueueBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 兼容旧用法的队列列表；推荐使用 data + adapter */
  items?: PromptQueueItem[];
  /** 容器外观风格：default 次级停靠栏、glass 毛玻璃浮层、elevated 悬浮卡片 */
  variant?: PromptQueueVariant;
  /** 行高与间距密度 */
  size?: PromptQueueSize;
  /** 自定义页头辅助提示文案 */
  statusLabel?: ReactNode;
  /** 队列为空且未处于加载/错误态时隐藏整个容器 */
  hideWhenEmpty?: boolean;
  /** 受控展开状态 */
  expanded?: boolean;
  /** 非受控初始展开状态 */
  defaultExpanded?: boolean;
  /** 展开状态变化回调 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 受控暂停状态 */
  paused?: boolean;
  /** 非受控初始暂停状态 */
  defaultPaused?: boolean;
  /** 暂停状态变化回调（提供时渲染暂停/恢复按钮） */
  onPausedChange?: (paused: boolean) => void;
  /** 切换暂停/恢复的简化回调（提供时渲染暂停/恢复按钮） */
  onTogglePause?: () => void;
  /** 点击「立即发送」插队打断当前生成并发送该消息 */
  onSendNow?: (item: PromptQueueItem) => void;
  /** 点击「编辑」将消息取回输入器重新修改 */
  onEdit?: (item: PromptQueueItem) => void;
  /** 从队列移除某条待发消息 */
  onRemove?: (id: string) => void;
  /** 清空全部待发队列 */
  onClearAll?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<PromptQueueLabels>;
}

export type PromptQueueProps<TSource = PromptQueueItem[]> = PromptQueueBaseProps &
  DataSourceProps<PromptQueueItem[], TSource>;
