"use client";

/**
 * Form：模块化、可组合的表单系统根部件。
 *
 * 本文件只保留表单容器、字段、标签、描述、错误、分组与操作栏；文本控制件和单选组
 * 分别拆到 form-controls.tsx 与 form-radio.tsx，避免单文件同时承担多个职责。
 */
import { Field } from "@base-ui/react/field";
import { Form as BaseForm } from "@base-ui/react/form";
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { FormStyleContext, useFormStyle } from "./form-context.js";
import { FormInput, FormTextarea } from "./form-controls.js";
import { FormRadioGroup, FormRadioItem } from "./form-radio.js";
import type {
  FormActionsProps,
  FormDescriptionProps,
  FormErrorProps,
  FormFieldProps,
  FormLabelProps,
  FormProps,
  FormSectionProps,
} from "./form.types.js";
import {
  DEFAULT_FORM_LABELS,
  formActionsVariants,
  formFieldVariants,
  formVariants,
} from "./form.variants.js";

export { FormInput, FormTextarea, FormRadioGroup, FormRadioItem };

export const Form = ({
  validationMode = "onSubmit",
  errors,
  onFormSubmit,
  variant = "default",
  density = "default",
  controlVariant = "default",
  controlSize = "md",
  controlRadius = "md",
  labels,
  className,
  children,
  ...props
}: FormProps) => {
  const styleValue = useMemo(
    () => ({
      controlVariant,
      controlSize,
      controlRadius,
      labels: { ...DEFAULT_FORM_LABELS, ...labels },
    }),
    [controlVariant, controlSize, controlRadius, labels],
  );
  return (
    <FormStyleContext.Provider value={styleValue}>
      <BaseForm
        data-slot="form"
        data-variant={variant}
        validationMode={validationMode}
        errors={errors}
        onFormSubmit={onFormSubmit ? (values) => onFormSubmit(values) : undefined}
        className={cn(formVariants({ variant, density }), className)}
        {...props}
      >
        {children}
      </BaseForm>
    </FormStyleContext.Provider>
  );
};

export const FormField = ({
  name,
  validate,
  validationMode,
  layout = "vertical",
  invalid,
  disabled,
  className,
  ...props
}: FormFieldProps) => (
  <Field.Root
    data-slot="form-field"
    data-layout={layout}
    name={name}
    validate={validate ? (value) => validate(value) : undefined}
    validationMode={validationMode}
    invalid={invalid}
    disabled={disabled}
    className={cn(formFieldVariants({ layout }), className)}
    {...props}
  />
);

export const FormLabel = ({
  required = false,
  optional = false,
  labels,
  className,
  children,
  ...props
}: FormLabelProps) => {
  const ctx = useFormStyle();
  return (
    <Field.Label
      data-slot="form-label"
      className={cn(
        "inline-flex items-center gap-1.5 text-[13px] font-medium tracking-tight text-foreground",
        className,
      )}
      {...props}
    >
      <span>
        {children}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        )}
      </span>
      {optional && !required && (
        <span
          data-slot="form-label-optional"
          className="text-[11px] font-normal text-muted-foreground"
        >
          {labels?.optional ?? ctx.labels.optional}
        </span>
      )}
    </Field.Label>
  );
};

export const FormDescription = ({ className, ...props }: FormDescriptionProps) => (
  <Field.Description
    data-slot="form-description"
    className={cn("m-0 text-xs leading-relaxed text-muted-foreground", className)}
    {...props}
  />
);

export const FormError = ({ match, className, ...props }: FormErrorProps) => (
  <Field.Error
    data-slot="form-error"
    match={match}
    className={cn(
      "m-0 text-xs font-medium text-destructive transition-opacity duration-(--ui-duration-fast) data-starting-style:opacity-0",
      className,
    )}
    {...props}
  />
);

export const FormSection = ({
  title,
  description,
  className,
  children,
  ...props
}: FormSectionProps) => (
  <div
    data-slot="form-section"
    className={cn(
      "flex flex-col gap-3.5 border-b border-solid border-border/65 pb-4 last:border-b-0 last:pb-0 dark:border-white/8",
      className,
    )}
    {...props}
  >
    {(title || description) && (
      <div className="flex flex-col gap-0.5">
        {title && (
          <h3 className="m-0 text-sm font-semibold tracking-tight text-foreground">{title}</h3>
        )}
        {description && (
          <p className="m-0 text-xs leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
    )}
    <div className="flex flex-col gap-3.5">{children}</div>
  </div>
);

export const FormActions = ({ align = "between", className, ...props }: FormActionsProps) => (
  <div
    data-slot="form-actions"
    className={cn(formActionsVariants({ align }), className)}
    {...props}
  />
);
