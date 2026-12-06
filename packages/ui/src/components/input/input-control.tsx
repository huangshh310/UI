"use client";

/**
 * InputControl：文本控制件的内部逃生舱。
 *
 * 它集中持有 Field 集成与表面样式；Input、Textarea 及后续输入组件在它之上补全自己的语义，
 * 避免每个组件复制一份校验、焦点和禁用状态逻辑。
 */
import { Field } from "@base-ui/react/field";
import { cn } from "@matt-ui/utils";
import type { InputControlProps } from "./input.types.js";
import { inputControlVariants } from "./input.variants.js";

export const InputControl = ({
  variant = "default",
  size = "md",
  radius = "md",
  className,
  onValueChange,
  ...props
}: InputControlProps) => (
  <Field.Control
    data-slot="input-control"
    data-variant={variant}
    data-size={size}
    data-radius={radius}
    className={cn(inputControlVariants({ variant, size, radius }), className)}
    onValueChange={(value) => onValueChange?.(value)}
    {...props}
  />
);
