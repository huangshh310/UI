/**
 * Stepper 的上下文：根级状态分发与 item 级步骤信息。
 */
import { createContext } from "react";
import type { StepperOrientation, StepState } from "./stepper.types.js";
import type { ReactNode } from "react";

export interface StepperContextValue {
  /** 当前步骤索引 */
  value: number;
  orientation: StepperOrientation;
  linear: boolean;
  /** useId 生成的实例前缀，保证多实例 aria-controls/labelledby 唯一 */
  baseId: string;
  /** 激活某一步骤（内含 linear 约束守卫） */
  activate: (step: number) => void;
}

export const StepperContext = createContext<StepperContextValue | null>(null);

export interface StepperItemContextValue {
  step: number;
  state: StepState;
  disabled: boolean;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
}

export const StepperItemContext = createContext<StepperItemContextValue | null>(null);
