"use client";

/**
 * Field：一个完整表单字段。
 *
 * 对外只暴露标签、说明、控制件和校验规则；底层字段原语 在内部负责可访问名称、
 * 描述关联、校验生命周期和状态属性。
 */
import { Field as BaseField } from "@base-ui/react/field";
import { cn } from "@matt-ui/utils";
import { FieldDescription, FieldError, FieldLabel } from "./field-parts.js";
import type { FieldProps } from "./field.types.js";
import { fieldVariants } from "./field.variants.js";

export const Field = ({
  name,
  label,
  description,
  error,
  control,
  validate,
  validationMode,
  layout = "vertical",
  invalid,
  disabled,
  required = false,
  optional = false,
  className,
}: FieldProps) => (
  <BaseField.Root
    name={name}
    validate={validate ? (value) => validate(value) : undefined}
    validationMode={validationMode}
    invalid={invalid ?? (error ? true : undefined)}
    disabled={disabled}
    data-slot="field"
    className={cn(fieldVariants({ layout }), className)}
  >
    <FieldLabel label={label} required={required} optional={optional} />
    {control}
    {description && <FieldDescription description={description} />}
    <FieldError message={error} />
  </BaseField.Root>
);
