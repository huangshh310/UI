// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Field：一个完整表单字段。
 *
 * 对外只暴露标签、说明、控制件和校验规则；底层字段原语 在内部负责可访问名称、
 * 描述关联、校验生命周期和状态属性。
 */

import { cn } from "@/lib/utils";
import { Field as BaseField } from "@base-ui/react/field";
import { cva } from "class-variance-authority";
import { type ReactNode } from "react";

export const fieldVariants = cva("w-full", {
  variants: {
    layout: {
      vertical: "flex flex-col gap-1.5",
      horizontal:
        "grid grid-cols-1 gap-1.5 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-start sm:gap-x-4 sm:gap-y-1.5 [&>[data-slot=field-label]]:sm:pt-2 [&>[data-slot=field-description]]:sm:col-start-2 [&>[data-slot=field-error]]:sm:col-start-2",
    },
  },
  defaultVariants: { layout: "vertical" },
});
export type FieldValidationMode = "onSubmit" | "onBlur" | "onChange";
export type FieldLayout = "vertical" | "horizontal";

export interface FieldProps {
  /** 字段名称，用于表单提交与校验错误映射 */
  name?: string;
  /** 可见标签 */
  label: string;
  /** 字段辅助说明 */
  description?: string;
  /** 外部受控错误文案（独立使用或服务端校验返回时展示） */
  error?: string;
  /** 表单控制件，通常是 Input、Textarea 或其他兼容 Field 的组件 */
  control: ReactNode;
  /** 自定义校验；返回错误文案即视为不合法 */
  validate?: (value: unknown) => string | string[] | null | void;
  validationMode?: FieldValidationMode;
  layout?: FieldLayout;
  invalid?: boolean;
  disabled?: boolean;
  /** 视觉必填星号；真实约束仍应放在 control 上 */
  required?: boolean;
  /** 显示“选填”说明 */
  optional?: boolean;
  className?: string;
}
const FieldLabel = ({
  label,
  required,
  optional,
}: {
  label: string;
  required: boolean;
  optional: boolean;
}) => (
  <BaseField.Label
    data-slot="field-label"
    className="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-tight text-foreground"
  >
    <span>
      {label}
      {required && (
        <span aria-hidden="true" className="ml-0.5 text-destructive">
          *
        </span>
      )}
    </span>
    {optional && !required && (
      <span className="text-[11px] font-normal text-muted-foreground">选填</span>
    )}
  </BaseField.Label>
);

const FieldDescription = ({ description }: { description: string }) => (
  <BaseField.Description
    data-slot="field-description"
    className="m-0 text-xs leading-relaxed text-muted-foreground"
  >
    {description}
  </BaseField.Description>
);

const FIELD_ERROR_CLASS =
  "m-0 text-xs font-medium text-destructive transition-opacity duration-(--ui-duration-fast) data-starting-style:opacity-0";

const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <BaseField.Error match={true} data-slot="field-error" className={FIELD_ERROR_CLASS}>
      {message}
    </BaseField.Error>
  ) : (
    <BaseField.Error data-slot="field-error" className={FIELD_ERROR_CLASS} />
  );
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
