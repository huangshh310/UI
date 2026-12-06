"use client";

/**
 * FormRadioGroup 与 FormRadioItem：可组合的表单单选组。
 *
 * 组行为仍只来自 底层单选组原语；单选控制件复用 radio-group 的 RadioItemControl。
 */
import { Field } from "@base-ui/react/field";
import { RadioGroup } from "@base-ui/react/radio-group";
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { RadioItemControl } from "../radio-group/index.js";
import type { FormRadioGroupProps, FormRadioItemProps } from "./form.types.js";
import { formRadioGroupVariants, formRadioItemVariants } from "./form.variants.js";

export const FormRadioGroup = ({
  name,
  value,
  defaultValue,
  onValueChange,
  orientation = "vertical",
  disabled,
  readOnly,
  required,
  className,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: FormRadioGroupProps) => (
  <RadioGroup
    data-slot="form-radio-group"
    data-orientation={orientation}
    name={name}
    value={value}
    defaultValue={defaultValue}
    disabled={disabled}
    readOnly={readOnly}
    required={required}
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledBy}
    onValueChange={(next) => onValueChange?.(String(next))}
    className={cn(formRadioGroupVariants({ orientation }), className)}
  >
    {children}
  </RadioGroup>
);

export const FormRadioItem = ({
  value,
  label,
  description,
  badge,
  variant = "card",
  disabled = false,
  className,
}: FormRadioItemProps) => {
  const labelId = useId();
  const descId = useId();
  return (
    <Field.Item className="contents">
      <label
        data-slot="form-radio-item"
        data-variant={variant}
        data-disabled={disabled ? "" : undefined}
        className={cn(formRadioItemVariants({ variant }), className)}
      >
        <RadioItemControl
          value={value}
          disabled={disabled}
          aria-labelledby={labelId}
          aria-describedby={description ? descId : undefined}
          className="data-checked:shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center justify-between gap-2">
            <span id={labelId} className="text-[13px] leading-snug font-medium text-foreground">
              {label}
            </span>
            {badge && (
              <span className="shrink-0 rounded-full border border-solid border-border/75 bg-secondary/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground dark:border-white/10">
                {badge}
              </span>
            )}
          </span>
          {description && (
            <span id={descId} className="text-xs leading-relaxed text-muted-foreground">
              {description}
            </span>
          )}
        </span>
      </label>
    </Field.Item>
  );
};
