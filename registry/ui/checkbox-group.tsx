// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * CheckboxGroup：共享一个数组值的一组复选框，可选父级全选控制。
 * 组状态、半选与表单值只来自 底层复选组原语。
 */

import {
  Checkbox,
  CheckboxControl,
  type CheckboxShape,
  type CheckboxSize,
  type CheckboxTone,
} from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { cva } from "class-variance-authority";
import { type ReactNode } from "react";

export const checkboxGroupVariants = cva("w-full", {
  variants: {
    orientation: {
      vertical: "flex flex-col gap-2.5",
      horizontal: "flex flex-row flex-wrap gap-x-5 gap-y-2.5",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
});
export type CheckboxGroupOrientation = "vertical" | "horizontal";

export interface CheckboxGroupOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
}

export interface CheckboxGroupProps {
  options: CheckboxGroupOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 是否显示父级全选控制 */
  showParent?: boolean;
  parentLabel?: string;
  disabled?: boolean;
  orientation?: CheckboxGroupOrientation;
  size?: CheckboxSize;
  shape?: CheckboxShape;
  tone?: CheckboxTone;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}
type SharedControlProps = Pick<CheckboxGroupProps, "size" | "shape" | "tone">;

const ParentCheckbox = ({ label, size, shape, tone }: SharedControlProps & { label: string }) => (
  <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-foreground select-none">
    <CheckboxControl parent size={size} shape={shape} tone={tone} slot="checkbox-group-parent" />
    {label}
  </label>
);

const CheckboxGroupOptionItem = ({
  option,
  groupDisabled,
  size,
  shape,
  tone,
}: SharedControlProps & { option: CheckboxGroupOption; groupDisabled?: boolean }) => (
  <Checkbox
    value={option.value}
    label={option.label}
    description={option.description}
    disabled={groupDisabled || option.disabled}
    size={size}
    shape={shape}
    tone={tone}
  />
);
export const CheckboxGroup = ({
  options,
  value,
  defaultValue,
  onValueChange,
  showParent = false,
  parentLabel = "全部",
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
    allValues={showParent ? options.map((option) => option.value) : undefined}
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
        groupDisabled={disabled}
        size={size}
        shape={shape}
        tone={tone}
      />
    ))}
  </BaseCheckboxGroup>
);
