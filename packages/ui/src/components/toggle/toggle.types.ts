/**
 * Toggle 的类型定义。
 */
import type { CSSProperties, ReactNode } from "react";

export interface ToggleProps {
  /** 按钮内容 */
  children: ReactNode;
  /** 受控的按下状态 */
  pressed?: boolean;
  /** 非受控的初始按下状态 */
  defaultPressed?: boolean;
  /** 按下状态变化回调 */
  onPressedChange?: (pressed: boolean) => void;
  /** 禁用切换 */
  disabled?: boolean;
  /** 在 ToggleGroup 等容器中标识该按钮的值 */
  value?: string;
  /** 视觉变体 */
  variant?: "default" | "outline";
  /** 尺寸 */
  size?: "sm" | "default" | "lg";
  /** 根节点附加类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
  /** 无可见文字（如仅图标）时的无障碍名称 */
  "aria-label"?: string;
  /** 以外部元素作为无障碍名称 */
  "aria-labelledby"?: string;
}
