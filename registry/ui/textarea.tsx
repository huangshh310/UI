// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * Textarea：多行文本输入框。
 *
 * 与 Input 共用 InputControl 的 Field 集成和表面样式，只把最终元素替换为原生 textarea。
 */

import {
  InputControl,
  type InputRadius,
  type InputSize,
  type InputVariant,
} from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { type ComponentProps } from "react";

export const textareaSizeVariants = cva("h-auto resize-y leading-relaxed", {
  variants: {
    size: {
      sm: "min-h-14 px-3 py-1.5 text-xs",
      md: "min-h-18 px-3.5 py-2 text-sm",
      lg: "min-h-24 px-4 py-2.5 text-sm",
    },
  },
  defaultVariants: {
    size: "md",
  },
});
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
export const Textarea = ({
  variant = "default",
  size = "md",
  radius = "md",
  rows = 3,
  className,
  onValueChange,
  ...props
}: TextareaProps) => (
  <InputControl
    data-slot="textarea"
    variant={variant}
    size={size}
    radius={radius}
    className={cn(textareaSizeVariants({ size }), className)}
    onValueChange={onValueChange}
    render={<textarea rows={rows} {...props} />}
  />
);
