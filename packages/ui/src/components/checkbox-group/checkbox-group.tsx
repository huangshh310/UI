"use client";

/**
 * CheckboxGroup：共享一个数组值的一组复选框，可选父级全选控制。
 * 组状态、半选与表单值只来自 底层复选组原语。
 */
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { cn } from "@matt-ui/utils";
import { CheckboxGroupOptionItem, ParentCheckbox } from "./checkbox-group-parts.js";
import type { CheckboxGroupProps } from "./checkbox-group.types.js";
import { checkboxGroupVariants } from "./checkbox-group.variants.js";

export const CheckboxGroup = ({
  options,
  value,
  defaultValue,
  onValueChange,
  showParent = false,
  parentLabel = "全部",
  name,
  disabled,
  orientation = "vertical",
  size = "md",
  shape = "rounded",
  tone = "primary",
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: CheckboxGroupProps) => (
  <BaseCheckboxGroup
    value={value}
    defaultValue={defaultValue}
    allValues={showParent ? options.filter((o) => !o.disabled).map((o) => o.value) : undefined}
    disabled={disabled}
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledBy}
    onValueChange={(next) => onValueChange?.(next)}
    data-slot="checkbox-group"
    className={cn(checkboxGroupVariants({ orientation }), className)}
  >
    {showParent && <ParentCheckbox label={parentLabel} size={size} shape={shape} tone={tone} />}
    {options.map((option) => (
      <CheckboxGroupOptionItem
        key={option.value}
        option={option}
        name={name}
        groupDisabled={disabled}
        size={size}
        shape={shape}
        tone={tone}
      />
    ))}
  </BaseCheckboxGroup>
);
