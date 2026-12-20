/** Toast 的类型定义。 */
import type { CSSProperties, ReactNode } from "react";

export type ToastTone = "default" | "signal" | "success" | "warning" | "destructive";
export type ToastPlacement = "bottom-right" | "bottom-center" | "top-right" | "top-center";

export interface ToastInput {
  /** 通知标题 */
  title: string;
  /** 辅助说明 */
  description?: string;
  /** 语义色调 */
  tone?: ToastTone;
  /** 自定义左侧状态图标 */
  icon?: ReactNode;
  /** 动作按钮文案（如「撤销」）；需与 onAction 同时提供才渲染按钮 */
  actionLabel?: string;
  /** 动作按钮点击回调；未提供时不渲染动作按钮 */
  onAction?: () => void;
  /** 是否显示右侧关闭按钮，默认 true */
  dismissible?: boolean;
  /** 自动关闭时长（毫秒，0 为不自动关闭） */
  timeout?: number;
}

/** Toast 内部生成的默认文案 */
export interface ToastLabels {
  /** 关闭按钮的无障碍名称 */
  close: string;
}

export interface ToastProviderProps {
  children: ReactNode;
  /** 通知停靠位置 */
  placement?: ToastPlacement;
  /** 默认停留时间（毫秒） */
  timeout?: number;
  /** 同时展示的最大数量 */
  limit?: number;
  /** 覆盖默认文案（关闭按钮无障碍名称等） */
  labels?: Partial<ToastLabels>;
  /** 通知视口的附加类名 */
  className?: string;
  /** 通知视口的内联样式 */
  style?: CSSProperties;
}
