// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Toggle：双状态按钮，用于加粗、固定、显示开关等即时切换操作。
 */

import { cn } from "@/lib/utils";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { cva } from "class-variance-authority";
import { type CSSProperties, type ReactNode } from "react";

export const toggleVariants = cva(
  "inline-flex cursor-pointer appearance-none items-center justify-center gap-2 rounded-lg font-sans font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-pressed:bg-signal/10 data-pressed:text-foreground data-pressed:ring-1 data-pressed:ring-signal/30 data-pressed:ring-inset dark:data-pressed:bg-signal/16 dark:data-pressed:ring-signal/40",
  {
    variants: {
      variant: {
        default: "border-0 bg-transparent",
        outline: "border border-solid border-border bg-transparent shadow-sm",
      },
      size: {
        sm: "h-8 min-w-8 px-2 text-xs",
        default: "h-9 min-w-9 px-3 text-sm",
        lg: "h-10 min-w-10 px-4 text-sm",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export interface ToggleProps {
  /** 按钮内容 */
  children: ReactNode;
  /** 受控的按下状态 */
  pressed?: boolean;
  /** 非受控的初始按下状态 */
  defaultPressed?: boolean;
  /** 按下状态变化回调 */
  onPressedChange?: (pressed: boolean) => void;
  /** 禁用切换 */
  disabled?: boolean;
  /** 在 ToggleGroup 等容器中标识该按钮的值 */
  value?: string;
  /** 视觉变体 */
  variant?: "default" | "outline";
  /** 尺寸 */
  size?: "sm" | "default" | "lg";
  /** 根节点附加类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
  /** 无可见文字（如仅图标）时的无障碍名称 */
  "aria-label"?: string;
  /** 以外部元素作为无障碍名称 */
  "aria-labelledby"?: string;
}
export const Toggle = ({
  children,
  pressed,
  defaultPressed,
  onPressedChange,
  disabled,
  value,
  variant = "default",
  size = "default",
  className,
  ...props
}: ToggleProps) => (
  <BaseToggle
    pressed={pressed}
    defaultPressed={defaultPressed}
    onPressedChange={(next) => onPressedChange?.(next)}
    disabled={disabled}
    value={value}
    data-slot="toggle"
    className={cn(toggleVariants({ variant, size }), className)}
    {...props}
  >
    {children}
  </BaseToggle>
);
