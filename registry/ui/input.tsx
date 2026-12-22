// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Input：单行文本输入框。
 *
 * 基于 底层输入原语，不使用第二套交互底座。除了样式外，它保留 底层实现 与 Field 的
 * 标签、描述、校验和状态属性集成；onValueChange 只暴露最新字符串。
 */

import { cn } from "@/lib/utils";
import { Field } from "@base-ui/react/field";
import { cva, type VariantProps } from "class-variance-authority";
import { type ComponentProps, type ReactElement } from "react";

export const inputControlVariants = cva(
  "w-full min-w-0 appearance-none border border-solid font-sans text-foreground placeholder:text-muted-foreground/75 transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) ease-(--ui-ease-out) outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-invalid:border-destructive data-invalid:hover:border-destructive data-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive aria-invalid:border-destructive aria-invalid:hover:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive dark:data-invalid:border-destructive dark:data-invalid:hover:border-destructive dark:aria-invalid:border-destructive dark:aria-invalid:hover:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "border-transparent bg-card shadow-xs hover:shadow-sm",
        filled:
          "border-transparent bg-secondary/80 shadow-none hover:bg-secondary focus-visible:bg-card focus-visible:shadow-xs",
        ghost:
          "border-transparent bg-transparent shadow-none hover:bg-accent/60 focus-visible:bg-card focus-visible:shadow-xs",
      },
      size: {
        sm: "h-7 px-2.5 text-xs",
        md: "h-8 px-3 text-[13px]",
        lg: "h-9 px-3.5 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      radius: "md",
    },
  },
);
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
export const InputFeedback = ({
  id,
  description,
  error,
}: {
  id?: string;
  description?: string;
  error?: string;
}) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (description) {
    return (
      <p id={id} className="m-0 text-xs text-muted-foreground">
        {description}
      </p>
    );
  }
  return null;
};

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
