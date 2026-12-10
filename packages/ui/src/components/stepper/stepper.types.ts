/**
 * Stepper 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

export type StepperOrientation = "horizontal" | "vertical";
export type StepState = "completed" | "active" | "pending";

export interface StepperProps extends Omit<ComponentProps<"div">, "onChange"> {
  /** 受控当前步骤索引 */
  value?: number;
  /** 初始步骤索引 */
  defaultValue?: number;
  /** 步骤变化回调 */
  onValueChange?: (value: number) => void;
  /** 排列方向，决定键盘漫游键位与分隔线走向 */
  orientation?: StepperOrientation;
  /** 线性模式：禁止跳到未完成的后续步骤 */
  linear?: boolean;
}

export interface StepperItemProps extends Omit<ComponentProps<"div">, "title"> {
  /** 步骤索引（从 0 开始） */
  step: number;
  /** 步骤标题 */
  title: ReactNode;
  /** 步骤描述 */
  description?: ReactNode;
  /** 指示器自定义图标，completed 时仍以对勾呈现 */
  icon?: ReactNode;
  /** 禁用该步骤 */
  disabled?: boolean;
}

export interface StepperTriggerProps extends ComponentProps<"button"> {
  /** 当前步骤执行中：指示器渲染 spinner 并标记 aria-busy */
  loading?: boolean;
}

export type StepperSeparatorProps = ComponentProps<"span">;

export interface StepperContentProps extends ComponentProps<"div"> {
  /** 内容对应的步骤索引 */
  step: number;
  /** 未激活时也保持挂载（以 hidden 隐藏），默认卸载 */
  forceMount?: boolean;
}
