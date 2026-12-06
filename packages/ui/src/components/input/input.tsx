"use client";

/**
 * Input：单行文本输入框。
 *
 * 基于 底层输入原语，不使用第二套交互底座。除了样式外，它保留 底层实现 与 Field 的
 * 标签、描述、校验和状态属性集成；onValueChange 只暴露最新字符串。
 */
import { InputControl } from "./input-control.js";
import { InputFeedback } from "./input-feedback.js";
import type { InputProps } from "./input.types.js";

export { InputControl, InputFeedback };

export const Input = ({
  variant = "default",
  size = "md",
  radius = "md",
  className,
  onValueChange,
  ...props
}: InputProps) => (
  <InputControl
    data-slot="input"
    variant={variant}
    size={size}
    radius={radius}
    className={className}
    onValueChange={(value) => onValueChange?.(value)}
    {...props}
  />
);
