"use client";

/**
 * ToggleGroup：一组共享选中状态的切换按钮，支持单选或多选。
 */
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cn } from "@matt-ui/utils";
import type { ToggleGroupProps } from "./toggle-group.types.js";
import { toggleGroupItemVariants, toggleGroupVariants } from "./toggle-group.variants.js";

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
