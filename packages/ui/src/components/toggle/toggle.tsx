"use client";

/**
 * Toggle：双状态按钮，用于加粗、固定、显示开关等即时切换操作。
 */
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { cn } from "@matt-ui/utils";
import type { ToggleProps } from "./toggle.types.js";
import { toggleVariants } from "./toggle.variants.js";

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
