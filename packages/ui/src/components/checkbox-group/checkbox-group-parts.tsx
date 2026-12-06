/**
 * CheckboxGroup 的内部视觉部件：父级控制与单个子选项。
 */
import { Checkbox, CheckboxControl } from "../checkbox/index.js";
import type { CheckboxGroupOption, CheckboxGroupProps } from "./checkbox-group.types.js";

type SharedControlProps = Pick<CheckboxGroupProps, "size" | "shape" | "tone">;

export const ParentCheckbox = ({
  label,
  size,
  shape,
  tone,
}: SharedControlProps & { label: string }) => (
  <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-foreground select-none">
    <CheckboxControl parent size={size} shape={shape} tone={tone} slot="checkbox-group-parent" />
    {label}
  </label>
);

export const CheckboxGroupOptionItem = ({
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
