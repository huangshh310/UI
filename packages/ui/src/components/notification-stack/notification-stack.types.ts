/**
 * NotificationStack 的类型定义：多张通知卡前后叠放，最前一张可读、可关闭。
 */
import type { ComponentProps, ReactNode } from "react";

/** 通知语义色调，决定徽章底色 */
export type NotificationStackTone = "default" | "success" | "warning" | "danger";

/** 单条通知 */
export interface NotificationStackItem {
  /** 稳定标识 */
  id: string;
  /** 标题 */
  title: string;
  /** 顶部小徽章文案，如「NEW」「NOTICE」 */
  badge?: string;
  /** 说明 */
  description?: ReactNode;
  /** 时间文案 */
  time?: string;
  /** 底部操作按钮文案；提供后渲染操作按钮 */
  actionLabel?: string;
  /** 提供后操作按钮渲染为链接 */
  actionHref?: string;
  /** 语义色调，默认 default */
  tone?: NotificationStackTone;
  /** 覆盖默认图标 */
  icon?: ReactNode;
}

export interface NotificationStackProps extends ComponentProps<"div"> {
  /** 通知列表，第一项显示在最前 */
  notifications: NotificationStackItem[];
  /** 最多同时渲染的卡片数，默认 3 */
  maxVisible?: number;
  /** 关闭某张卡片时触发 */
  onDismiss?: (id: string) => void;
  /** 点击卡片操作按钮时触发；按钮同时会关闭该卡片 */
  onAction?: (id: string) => void;
  /** 全部关闭后的空状态文案 */
  emptyLabel?: string;
}
