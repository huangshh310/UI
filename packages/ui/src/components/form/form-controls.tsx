"use client";

/**
 * FormInput 与 FormTextarea：表单上下文内的文本控制件包装。
 *
 * 它们只负责读取 Form 的默认样式并委托给独立的 Input/Textarea，不复制输入行为。
 */
import { Input } from "../input/index.js";
import { Textarea } from "../textarea/index.js";
import { useFormStyle } from "./form-context.js";
import type { FormInputProps, FormTextareaProps } from "./form.types.js";

export const FormInput = ({ variant, size, radius, ...props }: FormInputProps) => {
  const ctx = useFormStyle();
  return (
    <Input
      variant={variant ?? ctx.controlVariant}
      size={size ?? ctx.controlSize}
      radius={radius ?? ctx.controlRadius}
      {...props}
    />
  );
};

export const FormTextarea = ({
  variant,
  size,
  radius = "md",
  rows = 3,
  ...props
}: FormTextareaProps) => {
  const ctx = useFormStyle();
  return (
    <Textarea
      variant={variant ?? ctx.controlVariant}
      size={size ?? ctx.controlSize}
      radius={radius}
      rows={rows}
      {...props}
    />
  );
};
