"use client";

/**
 * CheckboxGroup：共享一个数组值的一组复选框，可选父级全选控制。
 * 组状态、半选与表单值只来自 底层复选组原语。
 */
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { CheckboxGroupOptionItem, ParentCheckbox } from "./checkbox-group-parts.js";
import { DEFAULT_CHECKBOX_GROUP_LABELS } from "./checkbox-group.model.js";
import type { CheckboxGroupProps } from "./checkbox-group.types.js";
import { checkboxGroupVariants } from "./checkbox-group.variants.js";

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
