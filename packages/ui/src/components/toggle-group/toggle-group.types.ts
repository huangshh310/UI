/**
 * ToggleGroup 的类型定义。
 */
import type { CSSProperties, ReactNode } from "react";

/** 单个切换选项 */
export interface ToggleGroupOption {
  /** 选项值 */
  value: string;
  /** 选项内容 */
  label: ReactNode;
  /** 禁用该选项 */
  disabled?: boolean;
  /** 仅图标时的无障碍名称 */
  ariaLabel?: string;
}

export interface ToggleGroupProps {
  /** 选项列表 */
  options: ToggleGroupOption[];
  /** 受控的按下值列表 */
  value?: string[];
  /** 非受控的初始按下值列表 */
  defaultValue?: string[];
  /** 按下值列表变化回调 */
  onValueChange?: (value: string[]) => void;
  /** 允许多个选项同时按下 */
  multiple?: boolean;
  /** 排列与方向键导航方向 */
  orientation?: "horizontal" | "vertical";
  /** 禁用整组 */
  disabled?: boolean;
  /** 尺寸 */
  size?: "sm" | "default" | "lg";
  /** 根节点附加类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
  /** 组的无障碍名称 */
  "aria-label"?: string;
  /** 以外部元素作为组的无障碍名称 */
  "aria-labelledby"?: string;
}
