// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Toggle：双状态按钮，用于加粗、固定、显示开关等即时切换操作。
 */

import { cn } from "@/lib/utils";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { cva } from "class-variance-authority";
import { type ReactNode } from "react";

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
  children: ReactNode;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  disabled?: boolean;
  value?: string;
  variant?: "default" | "outline";
  size?: "sm" | "default" | "lg";
  className?: string;
  "aria-label"?: string;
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
