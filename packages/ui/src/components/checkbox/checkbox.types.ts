/**
 * Checkbox 的类型定义。
 */
import type { ComponentProps, ReactNode, Ref } from "react";

export type CheckboxSize = "sm" | "md" | "lg";
export type CheckboxShape = "rounded" | "circle" | "square";
export type CheckboxTone = "primary" | "signal" | "destructive";

/** Checkbox 的行为属性，公开类型不泄漏 底层实现。 */
export interface CheckboxBehaviorProps extends Omit<ComponentProps<"span">, "onChange"> {
  id?: string;
  name?: string;
  form?: string;
  value?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  parent?: boolean;
  uncheckedValue?: string;
  inputRef?: Ref<HTMLInputElement>;
  onCheckedChange?: (checked: boolean) => void;
}

/** 低层控制件逃生舱：供 Checkbox、DrawCheckbox 与 CheckboxGroup 复用。 */
export interface CheckboxControlProps extends CheckboxBehaviorProps {
  size?: CheckboxSize;
  shape?: CheckboxShape;
  tone?: CheckboxTone;
  /** 内部使用的 data-slot 名称，包装组件用它保持自身兼容标识 */
  slot?: string;
  children?: ReactNode;
}

/** 高层 Checkbox：一个带可选标签、说明与错误提示的完整表单控制。 */
export interface CheckboxProps extends CheckboxBehaviorProps {
  label?: ReactNode;
  description?: string;
  error?: string;
  size?: CheckboxSize;
  shape?: CheckboxShape;
  tone?: CheckboxTone;
}
