/**
 * TagsInput 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { InputRadius, InputSize, InputVariant } from "../input/index.js";

export type TagsInputRejectReason = "duplicate" | "invalid" | "max";

export interface TagsInputRejection {
  text: string;
  reason: TagsInputRejectReason;
  message?: string;
}

/** 组件内部生成的界面文案 */
export interface TagsInputLabels {
  /** 默认占位文字 */
  placeholder: string;
  /** 标签移除按钮的无障碍名称 */
  removeTag: (tag: string) => string;
  /** 清空按钮的无障碍名称 */
  clearAll: string;
  /** 超出数量上限的反馈 */
  maxReached: (max: number) => string;
  /** 重复标签的反馈 */
  duplicate: string;
  /** validateTag 拒绝且未返回消息时的反馈 */
  invalid: string;
}

/** 普通字符串标签输入框的 Props。 */
export interface TagsInputProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** 受控标签数组 */
  value?: string[];
  /** 非受控初始标签数组 */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 输入框上方的可见标签，同时作为输入框可访问名称 */
  label?: string;
  description?: string;
  error?: string;
  /** 占位文字，默认 labels.placeholder */
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** 最多允许的标签数量 */
  max?: number;
  /** 返回 true 表示接受；返回字符串表示拒绝原因 */
  validateTag?: (text: string) => true | string;
  onTagReject?: (rejections: TagsInputRejection[]) => void;
  /** 是否允许重复标签，默认 false */
  allowDuplicates?: boolean;
  /** 显示一键清空按钮 */
  clearable?: boolean;
  /** 标签右侧的自定义内容 */
  tagTrailing?: (tag: string) => ReactNode;
  variant?: InputVariant;
  size?: InputSize;
  radius?: InputRadius;
  /** 覆盖组件内部文案 */
  labels?: Partial<TagsInputLabels>;
}

/** useTagsInput 需要的行为配置子集。 */
export type TagsInputStateProps = Pick<
  TagsInputProps,
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "max"
  | "validateTag"
  | "allowDuplicates"
  | "onTagReject"
  | "disabled"
  | "readOnly"
>;
