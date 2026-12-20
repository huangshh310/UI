/**
 * OtpInput 的类型定义。
 */
import type { CSSProperties, ReactNode } from "react";

export type OtpValidationType = "numeric" | "alpha" | "alphanumeric" | "none";
export type OtpInputVariant = "default" | "grouped" | "filled" | "underline";
export type OtpInputSize = "sm" | "md" | "lg";
export type OtpInputStatus = "default" | "success" | "error";

/** 组件内部生成的文案；含变量的文案为函数 */
export interface OtpInputLabels {
  /** 未提供 label 与 aria-label 时的输入组无障碍名称 */
  group: string;
  /** 第 2 位起各槽位的无障碍名称，position 从 1 开始 */
  slot: (position: number, length: number) => string;
}

export interface OtpInputProps {
  id?: string;
  name?: string;
  /** 验证码长度，默认 6 */
  length?: number;
  /** 在第几位之后插入分隔符（例如 6 位码传 3），不传则无分隔符 */
  separatorAt?: number;
  /** 自定义分隔符节点 */
  separator?: ReactNode;
  /** 视觉风格：独立描边、连体分组、柔灰填充或极简下划线 */
  variant?: OtpInputVariant;
  /** 槽位尺寸 */
  size?: OtpInputSize;
  /** 视觉反馈状态 */
  status?: OtpInputStatus;
  /** 可见的组标签；省略时以 aria-label 或 labels.group 作为隐藏标签 */
  label?: ReactNode;
  /** 下方辅助提示 */
  hint?: ReactNode;
  /** 错误提示（传入时自动进入错误态并设置 aria-invalid） */
  error?: ReactNode;
  /** 受控值 */
  value?: string;
  /** 非受控初始值 */
  defaultValue?: string;
  /** 字符校验类型，默认 numeric */
  validationType?: OtpValidationType;
  /** 是否掩码显示输入字符，默认否 */
  mask?: boolean;
  /** 是否处于错误态 */
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  onValueChange?: (value: string) => void;
  /** 填满全部槽位时触发 */
  onComplete?: (value: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<OtpInputLabels>;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}
