/**
 * Input 的类型定义。
 */
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";
import type { inputControlVariants } from "./input.variants.js";

type InputVariantProps = VariantProps<typeof inputControlVariants>;

export type InputVariant = NonNullable<InputVariantProps["variant"]>;
export type InputSize = NonNullable<InputVariantProps["size"]>;
export type InputRadius = NonNullable<InputVariantProps["radius"]>;

/**
 * Input 的 Props：原生 <input> 的全部属性，加上统一的视觉变体。
 * size 被重新定义为视觉尺寸，因此先移除原生数字 size 属性。
 */
export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  /** 外观变体：标准描边、柔灰填充或无框 ghost */
  variant?: InputVariant;
  /** 高度与字号规格 */
  size?: InputSize;
  /** 圆角风格 */
  radius?: InputRadius;
  /** 值变化回调，只回传最新字符串，不暴露底层事件细节 */
  onValueChange?: (value: string) => void;
}

/** InputControl 的 Props：供文本控制件内部复用的低层接口。 */
export interface InputControlProps extends Omit<ComponentProps<"input">, "size"> {
  /** 外观变体 */
  variant?: InputVariant;
  /** 高度与字号规格 */
  size?: InputSize;
  /** 圆角风格 */
  radius?: InputRadius;
  /** 值变化回调，只回传最新字符串 */
  onValueChange?: (value: string) => void;
  /** 底层实现 render 元素；Textarea 用它把控制件渲染为 textarea */
  render?: ReactElement;
}
