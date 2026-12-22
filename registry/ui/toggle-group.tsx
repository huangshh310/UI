// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ToggleGroup：一组共享选中状态的切换按钮，支持单选或多选。
 */

import { cn } from "@/lib/utils";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cva } from "class-variance-authority";
import { type CSSProperties, type ReactNode } from "react";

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
  "inline-flex cursor-pointer appearance-none items-center justify-center gap-2 rounded-lg border-0 bg-transparent font-sans font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-pressed:bg-secondary data-pressed:text-foreground data-pressed:ring-1 data-pressed:ring-foreground/20 data-pressed:ring-inset dark:data-pressed:bg-accent dark:data-pressed:ring-white/20",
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
/** 单个切换选项 */
export interface ToggleGroupOption {
  /** 选项值 */
  value: string;
  /** 选项内容 */
  label: ReactNode;
  /** 禁用该选项 */
  disabled?: boolean;
  /** 仅图标时的无障碍名称 */
  ariaLabel?: string;
}

export interface ToggleGroupProps {
  /** 选项列表 */
  options: ToggleGroupOption[];
  /** 受控的按下值列表 */
  value?: string[];
  /** 非受控的初始按下值列表 */
  defaultValue?: string[];
  /** 按下值列表变化回调 */
  onValueChange?: (value: string[]) => void;
  /** 允许多个选项同时按下 */
  multiple?: boolean;
  /** 排列与方向键导航方向 */
  orientation?: "horizontal" | "vertical";
  /** 禁用整组 */
  disabled?: boolean;
  /** 尺寸 */
  size?: "sm" | "default" | "lg";
  /** 根节点附加类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
  /** 组的无障碍名称 */
  "aria-label"?: string;
  /** 以外部元素作为组的无障碍名称 */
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
  style,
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
    style={style}
  >
    {options.map((option) => (
      <BaseToggle
        key={option.value}
        value={option.value}
        disabled={option.disabled}
        aria-label={option.ariaLabel}
        data-slot="toggle-group-item"
        className={toggleGroupItemVariants({ size })}
      >
        {option.label}
      </BaseToggle>
    ))}
  </BaseToggleGroup>
);
