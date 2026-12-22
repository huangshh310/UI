/**
 * DragToConfirm 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

/** 语义色调 */
export type DragToConfirmTone = "primary" | "signal" | "destructive" | "emerald";

/** 滑轨材质变体 */
export type DragToConfirmVariant = "subtle" | "glass";

/** 滑轨尺寸 */
export type DragToConfirmSize = "sm" | "md" | "lg";

/** 组件内部生成的全部文案 */
export interface DragToConfirmLabels {
  /** 轨道提示文字，也是滑块默认的可访问名称 */
  slide: string;
  /** 确认后显示的文字 */
  confirmed: string;
  /** 加载中显示的文字与读屏提示 */
  loading: string;
  /** 滑块无障碍操作提示模板 */
  handleAriaLabel: (slideLabel: string) => string;
}

export interface DragToConfirmProps extends Omit<ComponentProps<"div">, "children" | "onReset"> {
  /** 覆盖组件内部文案 */
  labels?: Partial<DragToConfirmLabels>;
  /** 轨道提示文字的快捷写法，等价于 labels.slide */
  label?: string;
  /** 确认后文案的快捷写法，等价于 labels.confirmed */
  confirmedLabel?: string;
  /** 受控的确认状态 */
  confirmed?: boolean;
  /** 非受控时的初始确认状态，默认 false */
  defaultConfirmed?: boolean;
  /** 确认状态变化时调用（确认后为 true，复位后为 false） */
  onConfirmedChange?: (confirmed: boolean) => void;
  /** 语义色调，默认 primary */
  tone?: DragToConfirmTone;
  /** 滑轨材质变体，默认 subtle */
  variant?: DragToConfirmVariant;
  /** 滑轨尺寸，默认 md */
  size?: DragToConfirmSize;
  /** 自定义滑块未确认时的图标，默认为右箭头 */
  icon?: ReactNode;
  /** 确认时调用 */
  onConfirm?: () => void;
  /** 自动复位时调用 */
  onReset?: () => void;
  /** 确认后多久自动复位，单位毫秒；0 表示不复位。默认 2500 */
  autoResetDelay?: number;
  /** 跨过确认阈值与确认时是否触发设备震动反馈，默认是 */
  haptics?: boolean;
  /** 加载状态：锁定滑块并显示加载指示 */
  loading?: boolean;
  /** 禁用状态 */
  disabled?: boolean;
}
