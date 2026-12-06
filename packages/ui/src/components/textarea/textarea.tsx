"use client";

/**
 * Textarea：多行文本输入框。
 *
 * 与 Input 共用 InputControl 的 Field 集成和表面样式，只把最终元素替换为原生 textarea。
 */
import { cn } from "@matt-ui/utils";
import { InputControl } from "../input/index.js";
import type { TextareaProps } from "./textarea.types.js";
import { textareaSizeVariants } from "./textarea.variants.js";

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
