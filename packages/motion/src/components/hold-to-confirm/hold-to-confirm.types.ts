/**
 * HoldToConfirm 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

/** 蓄力进度与确认后的语义色调 */
export type HoldToConfirmTone = "primary" | "signal" | "destructive" | "emerald";

/** 按钮底面视觉变体 */
export type HoldToConfirmVariant = "surface" | "solid" | "outline";

/** 按钮尺寸 */
export type HoldToConfirmSize = "sm" | "md" | "lg";

/** 圆角风格 */
export type HoldToConfirmRadius = "pill" | "default";

/** 组件内部生成的全部文案 */
export interface HoldToConfirmLabels {
  /** 未确认时的按住提示 */
  hold: string;
  /** 完成确认后的文案 */
  confirmed: string;
  /** 重置按钮的无障碍名称 */
  reset: string;
}

export interface HoldToConfirmProps extends Omit<ComponentProps<"div">, "children" | "onReset"> {
  /** 覆盖组件内部文案 */
  labels?: Partial<HoldToConfirmLabels>;
  /** 需要持续按住的毫秒数（默认 900ms） */
  holdDurationMs?: number;
  /** 语义色调，默认 primary */
  tone?: HoldToConfirmTone;
  /** 底面视觉变体，默认 surface */
  variant?: HoldToConfirmVariant;
  /** 按钮尺寸，默认 md */
  size?: HoldToConfirmSize;
  /** 圆角风格，默认 pill */
  radius?: HoldToConfirmRadius;
  /** 未确认状态的可选前置图标 */
  icon?: ReactNode;
  /** 受控的确认状态 */
  confirmed?: boolean;
  /** 非受控时的初始确认状态，默认 false */
  defaultConfirmed?: boolean;
  /** 确认状态变化时调用（蓄力完成为 true，点击重置为 false） */
  onConfirmedChange?: (confirmed: boolean) => void;
  /** 确认后是否显示重置按钮，默认显示 */
  showReset?: boolean;
  /** 蓄力完成时调用，执行业务动作 */
  onConfirm?: () => void;
  /** 点击重置按钮后的回调 */
  onReset?: () => void;
  /** 禁用状态 */
  disabled?: boolean;
}
