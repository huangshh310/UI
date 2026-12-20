/**
 * NotificationStack 的类型定义：多张通知卡前后叠放，最前一张可读、可关闭。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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
  /** 底部操作按钮文案；同时提供 actionHref 或 onAction 时才渲染操作入口 */
  actionLabel?: string;
  /** 提供后操作按钮渲染为链接 */
  actionHref?: string;
  /** 语义色调，默认 default */
  tone?: NotificationStackTone;
  /** 覆盖默认图标 */
  icon?: ReactNode;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface NotificationStackLabels extends DataStateLabels {
  /** 关闭按钮的无障碍名称 */
  dismiss: (title: string) => string;
}

export interface NotificationStackBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 最多同时渲染的卡片数，默认 3，限制在 1–4 */
  maxVisible?: number;
  /** 受控的已关闭通知 id 列表 */
  dismissedIds?: string[];
  /** 非受控的初始已关闭通知 id 列表 */
  defaultDismissedIds?: string[];
  /** 卡片滑出动画结束、已关闭列表变化时触发 */
  onDismissedIdsChange?: (ids: string[]) => void;
  /** 关闭某张卡片（开始滑出）时触发 */
  onDismiss?: (id: string) => void;
  /** 点击卡片操作按钮时触发；按钮同时会关闭该卡片 */
  onAction?: (id: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<NotificationStackLabels>;
}

export type NotificationStackProps<TSource = NotificationStackItem[]> = NotificationStackBaseProps &
  DataSourceProps<NotificationStackItem[], TSource>;
