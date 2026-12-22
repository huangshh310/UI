// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * RadioGroup：共享一个值的一组单选项。
 * 键盘漫游、隐藏表单输入与选中状态只来自 底层单选组原语。
 */

import { cn } from "@/lib/utils";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cva } from "class-variance-authority";
import { type CSSProperties, type ComponentProps, type ReactNode, type Ref, useId } from "react";

export const radioGroupVariants = cva("w-full", {
  variants: {
    orientation: {
      vertical: "flex flex-col gap-2",
      horizontal: "flex flex-row flex-wrap gap-x-5 gap-y-2",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

export const radioItemVariants = cva(
  "group/radio-item flex cursor-pointer items-start gap-3 rounded-lg font-sans select-none transition-colors duration-(--ui-duration-fast) data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "px-1 py-0.5",
        card: "border border-solid border-input bg-card p-3.5 shadow-2xs hover:border-foreground/22 hover:bg-accent/35 has-data-checked:border-foreground/30 has-data-checked:bg-secondary/55 dark:hover:border-white/22 dark:has-data-checked:border-white/28 dark:has-data-checked:bg-white/[0.05]",
        minimal: "px-2 py-1.5 hover:bg-accent/45 has-data-checked:bg-accent/55",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export const radioControlVariants = cva(
  "mt-0.5 inline-flex size-[17px] shrink-0 items-center justify-center rounded-full border border-solid border-input bg-card transition-colors duration-(--ui-duration-fast) outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring data-checked:border-primary data-checked:bg-primary data-disabled:pointer-events-none data-disabled:opacity-50",
);
export type RadioGroupOrientation = "vertical" | "horizontal";
export type RadioGroupVariant = "default" | "card" | "minimal";

export interface RadioGroupOption {
  value: string;
  label: string;
  description?: string;
  badge?: ReactNode;
  disabled?: boolean;
}

/** 单个 radio 控制件逃生舱，供高层 RadioGroup 与 FormRadioItem 复用。 */
export interface RadioItemControlProps extends Omit<ComponentProps<"span">, "onChange"> {
  value: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  inputRef?: Ref<HTMLInputElement>;
}

export interface RadioGroupProps {
  /** 选项列表，由使用者提供 */
  options: RadioGroupOption[];
  /** 受控选中值 */
  value?: string;
  /** 非受控初始选中值 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  form?: string;
  orientation?: RadioGroupOrientation;
  variant?: RadioGroupVariant;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** 错误提示；存在时渲染 role=alert 文案、标记 aria-invalid 并经 aria-describedby 关联到组 */
  error?: ReactNode;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}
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
