/**
 * RadioGroup 的类型定义。
 */
import type { ComponentProps, ReactNode, Ref } from "react";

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
  options: RadioGroupOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  form?: string;
  orientation?: RadioGroupOrientation;
  variant?: RadioGroupVariant;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}
