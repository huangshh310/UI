/**
 * Alert 的公开类型：语义级别、外观、文案与受控显隐。
 */
import type { ComponentProps, ReactNode } from "react";

export type AlertVariant = "neutral" | "info" | "success" | "warning" | "destructive";
export type AlertAppearance = "soft" | "accent" | "solid" | "banner";

/** 组件内部生成的文案 */
export interface AlertLabels {
  /** 关闭按钮的无障碍名称 */
  dismiss: string;
}

export interface AlertProps extends Omit<ComponentProps<"div">, "title" | "children"> {
  /** 语义级别 */
  variant?: AlertVariant;
  /** 视觉呈现形态：柔和底色 / 图标强调 / 实色高强调 / 通栏横幅 */
  appearance?: AlertAppearance;
  /** 提示标题 */
  title: ReactNode;
  /** 详细说明 */
  description?: ReactNode;
  /** 自定义左侧图标，省略时按 variant 匹配默认图标 */
  icon?: ReactNode;
  /** 右侧操作按钮槽 */
  action?: ReactNode;
  /** 受控显隐状态 */
  open?: boolean;
  /** 非受控的初始显隐状态，默认 true */
  defaultOpen?: boolean;
  /** 显隐状态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 是否允许关闭（传入 onDismiss 或 onOpenChange 时默认开启） */
  dismissible?: boolean;
  /** 关闭回调 */
  onDismiss?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AlertLabels>;
}
