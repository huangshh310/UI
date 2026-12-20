/**
 * Field 的类型定义。
 */
import type { CSSProperties, ReactNode } from "react";

export type FieldValidationMode = "onSubmit" | "onBlur" | "onChange";
export type FieldLayout = "vertical" | "horizontal";

/** Field 内部生成的文案 */
export interface FieldLabels {
  /** optional 为 true 时标签旁的提示 */
  optional: string;
}

export interface FieldProps {
  /** 字段名称，用于表单提交与校验错误映射 */
  name?: string;
  /** 可见标签 */
  label: string;
  /** 字段辅助说明 */
  description?: string;
  /** 外部受控错误文案（独立使用或服务端校验返回时展示） */
  error?: string;
  /** 表单控制件，通常是 Input、Textarea 或其他兼容 Field 的组件 */
  control: ReactNode;
  /** 自定义校验；返回错误文案即视为不合法 */
  validate?: (value: unknown) => string | string[] | null | void;
  validationMode?: FieldValidationMode;
  layout?: FieldLayout;
  invalid?: boolean;
  disabled?: boolean;
  /** 视觉必填星号；真实约束仍应放在 control 上 */
  required?: boolean;
  /** 显示「选填」说明，文案经 labels.optional 覆盖 */
  optional?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<FieldLabels>;
  className?: string;
  style?: CSSProperties;
}
