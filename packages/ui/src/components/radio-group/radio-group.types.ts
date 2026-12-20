/**
 * RadioGroup 的类型定义。
 */
import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";

export type RadioGroupOrientation = "vertical" | "horizontal";
export type RadioGroupVariant = "default" | "card" | "minimal";

export interface RadioGroupOption {
  value: string;
  label: string;
  description?: string;
  badge?: ReactNode;
  disabled?: boolean;
}

/** 单个 radio 控制件逃生舱，供高层 RadioGroup 与 FormRadioItem 复用。 */
export interface RadioItemControlProps extends Omit<ComponentProps<"span">, "onChange"> {
  value: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  inputRef?: Ref<HTMLInputElement>;
}

export interface RadioGroupProps {
  /** 选项列表，由使用者提供 */
  options: RadioGroupOption[];
  /** 受控选中值 */
  value?: string;
  /** 非受控初始选中值 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  form?: string;
  orientation?: RadioGroupOrientation;
  variant?: RadioGroupVariant;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** 错误提示；存在时渲染 role=alert 文案、标记 aria-invalid 并经 aria-describedby 关联到组 */
  error?: ReactNode;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}
