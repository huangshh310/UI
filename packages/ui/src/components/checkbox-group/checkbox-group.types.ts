/**
 * CheckboxGroup 的类型定义。
 */
import type { ReactNode } from "react";
import type { CheckboxShape, CheckboxSize, CheckboxTone } from "../checkbox/index.js";

export type CheckboxGroupOrientation = "vertical" | "horizontal";

export interface CheckboxGroupOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
}

export interface CheckboxGroupProps {
  options: CheckboxGroupOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 是否显示父级全选控制 */
  showParent?: boolean;
  parentLabel?: string;
  /** 表单字段名，透传至各子复选框供 FormData 提交 */
  name?: string;
  disabled?: boolean;
  orientation?: CheckboxGroupOrientation;
  size?: CheckboxSize;
  shape?: CheckboxShape;
  tone?: CheckboxTone;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}
