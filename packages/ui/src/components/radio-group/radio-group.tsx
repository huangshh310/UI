"use client";

/**
 * RadioGroup：共享一个值的一组单选项。
 * 键盘漫游、隐藏表单输入与选中状态只来自 底层单选组原语。
 */
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import type { RadioGroupProps, RadioItemControlProps } from "./radio-group.types.js";
import {
  radioControlVariants,
  radioGroupVariants,
  radioItemVariants,
} from "./radio-group.variants.js";

/** 单个 radio 控制件逃生舱：只负责控制件本身，不负责标签布局。 */
export const RadioItemControl = ({ className, ...props }: RadioItemControlProps) => (
  <Radio.Root
    {...props}
    data-slot="radio-item-control"
    className={cn(radioControlVariants(), className)}
  >
    <Radio.Indicator className="size-1.5 rounded-full bg-primary-foreground transition-transform duration-(--ui-duration-fast) data-starting-style:scale-0" />
  </Radio.Root>
);

const RadioOption = ({
  option,
  variant,
  disabled,
}: {
  option: RadioGroupProps["options"][number];
  variant: NonNullable<RadioGroupProps["variant"]>;
  disabled?: boolean;
}) => {
  const labelId = useId();
  const descriptionId = useId();
  return (
    <label
      data-slot="radio-group-item"
      data-disabled={disabled || option.disabled ? "" : undefined}
      className={radioItemVariants({ variant })}
    >
      <RadioItemControl
        value={option.value}
        disabled={disabled || option.disabled}
        aria-labelledby={labelId}
        aria-describedby={option.description ? descriptionId : undefined}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center justify-between gap-2">
          <span id={labelId} className="text-[13px] leading-snug font-medium text-foreground">
            {option.label}
          </span>
          {option.badge}
        </span>
        {option.description && (
          <span id={descriptionId} className="text-xs leading-relaxed text-muted-foreground">
            {option.description}
          </span>
        )}
      </span>
    </label>
  );
};

const hasRadioError = (error: RadioGroupProps["error"]) =>
  error !== undefined && error !== null && error !== false && error !== "";

const joinDescribedBy = (ariaDescribedBy: string | undefined, errorId: string, hasError: boolean) =>
  [ariaDescribedBy, hasError ? errorId : undefined].filter(Boolean).join(" ") || undefined;

const RadioGroupError = ({ id, error }: { id: string; error: RadioGroupProps["error"] }) => {
  if (!hasRadioError(error)) return null;
  return (
    <p
      id={id}
      role="alert"
      data-slot="radio-group-error"
      className="m-0 w-full basis-full text-xs text-destructive"
    >
      {error}
    </p>
  );
};

export const RadioGroup = ({
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  form,
  orientation = "vertical",
  variant = "default",
  disabled,
  readOnly,
  required,
  error,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
}: RadioGroupProps) => {
  const errorId = useId();
  const hasError = hasRadioError(error);
  return (
    <BaseRadioGroup
      value={value}
      defaultValue={defaultValue}
      name={name}
      form={form}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={joinDescribedBy(ariaDescribedBy, errorId, hasError)}
      aria-invalid={hasError || undefined}
      data-invalid={hasError ? "" : undefined}
      onValueChange={(next) => onValueChange?.(String(next))}
      data-slot="radio-group"
      className={cn(radioGroupVariants({ orientation }), className)}
      style={style}
    >
      {options.map((option) => (
        <RadioOption key={option.value} option={option} variant={variant} disabled={disabled} />
      ))}
      <RadioGroupError id={errorId} error={error} />
    </BaseRadioGroup>
  );
};
