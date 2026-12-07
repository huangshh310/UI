// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ToggleGroup：一组共享选中状态的切换按钮，支持单选或多选。
 */

import { cn } from "@/lib/utils";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cva } from "class-variance-authority";
import { type ReactNode } from "react";

export const toggleGroupVariants = cva(
  "inline-flex w-fit items-center gap-1 rounded-lg border border-solid border-border/70 bg-background p-1",
  {
    variants: {
      orientation: {
        horizontal: "flex-row",
        vertical: "flex-col items-stretch",
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);

export const toggleGroupItemVariants = cva(
  "inline-flex cursor-pointer appearance-none items-center justify-center gap-2 rounded-lg border-0 bg-transparent font-sans font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-pressed:bg-signal/10 data-pressed:text-foreground data-pressed:ring-1 data-pressed:ring-signal/30 data-pressed:ring-inset dark:data-pressed:bg-signal/16 dark:data-pressed:ring-signal/40",
  {
    variants: {
      size: {
        sm: "h-8 min-w-8 px-2 text-xs",
        default: "h-9 min-w-9 px-3 text-sm",
        lg: "h-10 min-w-10 px-4 text-sm",
      },
    },
    defaultVariants: { size: "default" },
  },
);
export interface ToggleGroupOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
}

export interface ToggleGroupProps {
  options: ToggleGroupOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  multiple?: boolean;
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}
export const ToggleGroup = ({
  options,
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  orientation = "horizontal",
  disabled,
  size = "default",
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: ToggleGroupProps) => (
  <BaseToggleGroup
    value={value}
    defaultValue={defaultValue}
    onValueChange={(next) => onValueChange?.(next.map(String))}
    multiple={multiple}
    orientation={orientation}
    disabled={disabled}
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledBy}
    data-slot="toggle-group"
    className={cn(toggleGroupVariants({ orientation }), className)}
  >
    {options.map((option) => (
      <BaseToggle
        key={option.value}
        value={option.value}
        disabled={option.disabled}
        aria-label={option.ariaLabel}
        className={toggleGroupItemVariants({ size })}
      >
        {option.label}
      </BaseToggle>
    ))}
  </BaseToggleGroup>
);
