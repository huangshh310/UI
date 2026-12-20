/**
 * MessageScroller 的类型定义：滚动容器、jump 按钮与 useMessageScroller 暴露的操作句柄。
 */
import type { ComponentProps, ReactNode } from "react";

/** 初始定位方向：bottom 打开即贴底（默认），top 从顶部开始阅读 */
export type MessageScrollerInitialPosition = "bottom" | "top";

/** 回合导航方向 */
export type MessageScrollerTurnDirection = "prev" | "next";

/** 组件内部生成的用户可见文案 */
export interface MessageScrollerLabels {
  /** 归位按钮默认文案 */
  scrollToBottom: string;
  /** 未读计数徽标格式化 */
  unreadBadge: (count: number) => string;
}

/** useMessageScroller 暴露给会话区内部元素的操作句柄 */
export interface MessageScrollerHandle {
  /** 当前是否处于贴底状态（阈值内视为贴底） */
  isAtBottom: boolean;
  /** 上方是否还有可回滚阅读的内容 */
  canScrollUp: boolean;
  /** 是否正在加载更早的历史内容 */
  loadingEarlier: boolean;
  /** 组件层传入的未读计数（供按钮等自行展示） */
  unreadCount: number;
  /**
   * 回到底部。默认平滑滚动并恢复跟随；传 { smooth: false } 立即定位。
   * 平滑滚动在 prefers-reduced-motion 下自动降级为 instant。
   */
  scrollToBottom: (options?: { smooth?: boolean }) => void;
  /** 在标记了 turnSelector（默认 [data-turn]）的回合元素间前后跳跃 */
  scrollToTurn: (direction: MessageScrollerTurnDirection) => void;
}

export interface MessageScrollerProps extends ComponentProps<"div"> {
  /** 初始定位，默认 "bottom" */
  initialPosition?: MessageScrollerInitialPosition;
  /** 判定贴底的像素阈值，默认 24 */
  bottomThreshold?: number;
  /** 触发加载更早的顶部像素阈值，默认 48 */
  topThreshold?: number;
  /** 是否还有更多历史内容；false 后不再触发 onLoadEarlier，默认 true */
  hasMore?: boolean;
  /** 受控的加载中标记；未传时组件内部维护 */
  loadingEarlier?: boolean;
  /** 用户上滚离开底部期间新增的未读消息数（透传给按钮展示），默认 0 */
  unreadCount?: number;
  /** 回合导航的选择器，默认 "[data-turn]" */
  turnSelector?: string;
  /** 滚动视口元素的追加类名（根 className 之外独立控制视口） */
  viewportClassName?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<MessageScrollerLabels>;
  /**
   * 滚动近顶时触发加载更早历史。回调 resolve 时应已完成新内容插入，
   * 组件按 scrollHeight 差值补偿滚动位置，保持视觉位置不跳变。
   */
  onLoadEarlier?: () => Promise<void> | void;
  /** 贴底状态变化回调 */
  onAtBottomChange?: (atBottom: boolean) => void;
  /** 固定在滚动视口上方、不随内容滚动的头部插槽（内部可使用 useMessageScroller） */
  header?: ReactNode;
  /** 固定在滚动视口下方、不随内容滚动的尾部插槽（内部可使用 useMessageScroller） */
  footer?: ReactNode;
  children?: ReactNode;
}

export interface MessageScrollerButtonProps extends ComponentProps<"button"> {
  /** 按钮文案，缺省取 labels.scrollToBottom */
  label?: string;
  /** 是否处于加载态，加载期间自动禁用按钮并标记 aria-busy */
  loading?: boolean;
  /** 覆盖按钮与未读徽标文案 */
  labels?: Partial<MessageScrollerLabels>;
  /** 自定义按钮内容；未传时渲染下拉箭头 + 文案 + 未读计数徽标 */
  children?: ReactNode;
}
