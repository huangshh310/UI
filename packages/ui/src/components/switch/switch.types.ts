/**
 * Switch 的类型定义。
 */
import type { ComponentProps, Ref } from "react";

export type SwitchSize = "sm" | "md";

export interface SwitchProps extends Omit<ComponentProps<"span">, "onChange"> {
  id?: string;
  name?: string;
  form?: string;
  value?: string;
  uncheckedValue?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  label?: string;
  description?: string;
  size?: SwitchSize;
}
