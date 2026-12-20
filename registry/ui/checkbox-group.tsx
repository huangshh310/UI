// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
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
import { type ComponentProps, type ReactNode, useId, useMemo } from "react";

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

/** 组件内部生成的文案 */
export interface CheckboxGroupLabels {
  /** 父级全选控制的标签 */
  parent: string;
}

export interface CheckboxGroupProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> {
  options: CheckboxGroupOption[];
  /** 受控选中值 */
  value?: string[];
  /** 非受控初始选中值 */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 是否显示父级全选控制 */
  showParent?: boolean;
  /** 表单字段名，透传至各子复选框供 FormData 提交 */
  name?: string;
  disabled?: boolean;
  /** 只读：子项可聚焦但不可切换 */
  readOnly?: boolean;
  /** 错误提示；存在时渲染 role=alert 文案并经 aria-describedby 关联到组 */
  error?: string;
  orientation?: CheckboxGroupOrientation;
  size?: CheckboxSize;
  shape?: CheckboxShape;
  tone?: CheckboxTone;
  /** 覆盖组件内部文案 */
  labels?: Partial<CheckboxGroupLabels>;
}
type SharedControlProps = Pick<CheckboxGroupProps, "size" | "shape" | "tone" | "readOnly">;

const ParentCheckbox = ({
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

const CheckboxGroupOptionItem = ({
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
export const DEFAULT_CHECKBOX_GROUP_LABELS: CheckboxGroupLabels = {
  parent: "全部",
};
const mergeDescribedBy = (describedBy: string | undefined, errorId: string | undefined) =>
  [describedBy, errorId].filter(Boolean).join(" ") || undefined;

const resolveGroupDefaults = (props: CheckboxGroupProps) => ({
  showParent: props.showParent ?? false,
  orientation: props.orientation ?? "vertical",
  shared: {
    size: props.size ?? "md",
    shape: props.shape ?? "rounded",
    tone: props.tone ?? "primary",
    readOnly: props.readOnly,
  },
});

const CheckboxGroupError = ({ id, error }: { id: string; error?: CheckboxGroupProps["error"] }) =>
  error ? (
    <p
      id={id}
      role="alert"
      data-slot="checkbox-group-error"
      className="m-0 w-full text-xs text-destructive"
    >
      {error}
    </p>
  ) : null;

const nativeGroupProps = (props: CheckboxGroupProps) => {
  const {
    options: _options,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    showParent: _showParent,
    labels: _labels,
    name: _name,
    disabled: _disabled,
    readOnly: _readOnly,
    error: _error,
    orientation: _orientation,
    size: _size,
    shape: _shape,
    tone: _tone,
    className: _className,
    "aria-describedby": _describedBy,
    ...rest
  } = props;
  return rest;
};

export const CheckboxGroup = (props: CheckboxGroupProps) => {
  const errorId = useId();
  const { options, labels, showParent = false, error } = props;
  const { orientation, shared } = resolveGroupDefaults(props);
  const text = useMemo(() => ({ ...DEFAULT_CHECKBOX_GROUP_LABELS, ...labels }), [labels]);
  const allValues = useMemo(
    () => (showParent ? options.filter((o) => !o.disabled).map((o) => o.value) : undefined),
    [options, showParent],
  );
  return (
    <BaseCheckboxGroup
      {...nativeGroupProps(props)}
      value={props.value}
      defaultValue={props.defaultValue}
      allValues={allValues}
      disabled={props.disabled}
      aria-describedby={mergeDescribedBy(props["aria-describedby"], error ? errorId : undefined)}
      onValueChange={(next) => props.onValueChange?.(next)}
      data-slot="checkbox-group"
      data-invalid={error ? "" : undefined}
      className={cn(checkboxGroupVariants({ orientation }), props.className)}
    >
      {showParent && <ParentCheckbox label={text.parent} {...shared} />}
      {options.map((option) => (
        <CheckboxGroupOptionItem
          key={option.value}
          option={option}
          name={props.name}
          groupDisabled={props.disabled}
          {...shared}
        />
      ))}
      <CheckboxGroupError id={errorId} error={error} />
    </BaseCheckboxGroup>
  );
};
