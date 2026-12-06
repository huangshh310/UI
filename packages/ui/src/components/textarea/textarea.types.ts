/**
 * Textarea 的类型定义。
 */
import type { ComponentProps } from "react";
import type { InputRadius, InputSize, InputVariant } from "../input/index.js";

/**
 * Textarea 的 Props：原生 <textarea> 的全部属性，加上统一的视觉变体。
 */
export interface TextareaProps extends ComponentProps<"textarea"> {
  /** 外观变体：标准描边、柔灰填充或无框 ghost */
  variant?: InputVariant;
  /** 字号与内边距规格 */
  size?: InputSize;
  /** 圆角风格 */
  radius?: InputRadius;
  /** 值变化回调，只回传最新字符串 */
  onValueChange?: (value: string) => void;
}
