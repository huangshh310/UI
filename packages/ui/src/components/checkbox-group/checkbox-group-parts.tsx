/**
 * CheckboxGroup 的内部视觉部件：父级控制与单个子选项。
 */
import { Checkbox, CheckboxControl } from "../checkbox/index.js";
import type { CheckboxGroupOption, CheckboxGroupProps } from "./checkbox-group.types.js";

type SharedControlProps = Pick<CheckboxGroupProps, "size" | "shape" | "tone" | "readOnly">;

export const ParentCheckbox = ({
  label,
  size,
  shape,
  tone,
  readOnly,
}: SharedControlProps & { label: string }) => (
  <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-foreground select-none">
    <CheckboxControl
      parent
      size={size}
      shape={shape}
      tone={tone}
      readOnly={readOnly}
      slot="checkbox-group-parent"
    />
    {label}
  </label>
);

export const CheckboxGroupOptionItem = ({
  option,
  name,
  groupDisabled,
  size,
  shape,
  tone,
  readOnly,
}: SharedControlProps & {
  option: CheckboxGroupOption;
  name?: string;
  groupDisabled?: boolean;
}) => (
  <Checkbox
    name={name}
    value={option.value}
    label={
      option.icon ? (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-flex shrink-0 text-muted-foreground">
            {option.icon}
          </span>
          <span>{option.label}</span>
        </span>
      ) : (
        option.label
      )
    }
    description={option.description}
    disabled={groupDisabled || option.disabled}
    size={size}
    shape={shape}
    tone={tone}
    readOnly={readOnly}
  />
);
