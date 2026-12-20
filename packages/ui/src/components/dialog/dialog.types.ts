import type { CSSProperties, ReactElement, ReactNode } from "react";

export type DialogSize = "sm" | "md" | "lg" | "xl";
export type DialogTone = "default" | "signal" | "destructive";
export type DialogBackdrop = "blur" | "dim" | "transparent";
export type DialogAlign = "center" | "top";

/** Dialog 内部生成的文案 */
export interface DialogLabels {
  /** 右上角关闭按钮的无障碍名称 */
  close: string;
}

export interface DialogProps {
  /** 受控打开状态 */
  open?: boolean;
  /** 非受控初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 触发元素（传入按钮等交互元素，不嵌套额外 button） */
  trigger?: ReactElement;
  /** 弹窗标题，用于无障碍命名 */
  title: string;
  /** 弹窗副标题说明 */
  description?: string;
  /** 标题左侧徽章图标 */
  icon?: ReactNode;
  /** 视觉语义色调（默认中性，支持信号蓝与高危红） */
  tone?: DialogTone;
  /** 背景遮罩风格 */
  backdrop?: DialogBackdrop;
  /** 垂直对齐位置 */
  align?: DialogAlign;
  /** 主体内容 */
  children?: ReactNode;
  /** 底部操作栏 */
  footer?: ReactNode;
  /** 宽度预设 */
  size?: DialogSize;
  /** 是否显示右上角关闭按钮 */
  showCloseButton?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<DialogLabels>;
  /** 自定义弹窗面板类名 */
  className?: string;
  /** 自定义弹窗面板内联样式 */
  style?: CSSProperties;
  /** 内部动效模式：standard 为平稳落位，settle 供 SettleModal 使用 */
  motion?: "standard" | "settle";
  /** 内部 data-slot 标识，默认 dialog，供视觉变体包装覆写 */
  popupSlot?: string;
}
