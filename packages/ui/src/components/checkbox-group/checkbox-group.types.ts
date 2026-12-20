/**
 * CheckboxGroup 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { CheckboxShape, CheckboxSize, CheckboxTone } from "../checkbox/index.js";

export type CheckboxGroupOrientation = "vertical" | "horizontal";

export interface CheckboxGroupOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
}

/** 组件内部生成的文案 */
export interface CheckboxGroupLabels {
  /** 父级全选控制的标签 */
  parent: string;
}

export interface CheckboxGroupProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> {
  options: CheckboxGroupOption[];
  /** 受控选中值 */
  value?: string[];
  /** 非受控初始选中值 */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 是否显示父级全选控制 */
  showParent?: boolean;
  /** 表单字段名，透传至各子复选框供 FormData 提交 */
  name?: string;
  disabled?: boolean;
  /** 只读：子项可聚焦但不可切换 */
  readOnly?: boolean;
  /** 错误提示；存在时渲染 role=alert 文案并经 aria-describedby 关联到组 */
  error?: string;
  orientation?: CheckboxGroupOrientation;
  size?: CheckboxSize;
  shape?: CheckboxShape;
  tone?: CheckboxTone;
  /** 覆盖组件内部文案 */
  labels?: Partial<CheckboxGroupLabels>;
}
