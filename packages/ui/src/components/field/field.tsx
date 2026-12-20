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
import { DEFAULT_FIELD_LABELS, fieldVariants } from "./field.variants.js";

const resolveOptionalLabel = (optional: boolean, labels?: FieldProps["labels"]) =>
  optional ? (labels?.optional ?? DEFAULT_FIELD_LABELS.optional) : undefined;

const resolveInvalid = (invalid: boolean | undefined, error: FieldProps["error"]) =>
  invalid ?? (error ? true : undefined);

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
  labels,
  className,
  style,
}: FieldProps) => (
  <BaseField.Root
    name={name}
    validate={validate ? (value) => validate(value) : undefined}
    validationMode={validationMode}
    invalid={resolveInvalid(invalid, error)}
    disabled={disabled}
    data-slot="field"
    className={cn(fieldVariants({ layout }), className)}
    style={style}
  >
    <FieldLabel
      label={label}
      required={required}
      optionalLabel={resolveOptionalLabel(optional, labels)}
    />
    {control}
    {description && <FieldDescription description={description} />}
    <FieldError message={error} />
  </BaseField.Root>
);
