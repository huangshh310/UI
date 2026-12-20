// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Checkbox：带可选标签、说明与错误提示的标准复选框。
 * 单个交互行为只来自 底层复选原语。
 */

import { cn } from "@/lib/utils";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { cva } from "class-variance-authority";
import { Check, Minus } from "lucide-react";
import { type ComponentProps, type ReactNode, type Ref, useId } from "react";

export const checkboxControlVariants = cva(
  "group/cb relative inline-flex shrink-0 cursor-pointer items-center justify-center border border-solid border-foreground/22 bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[transform,background-color,border-color,box-shadow] duration-(--ui-duration-fast) ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:border-foreground/38 active:scale-[0.88] motion-reduce:active:scale-100 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid data-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50 dark:bg-card",
  {
    variants: {
      size: {
        sm: "size-4",
        md: "size-[18px]",
        lg: "size-[22px]",
      },
      shape: {
        rounded: "rounded-[6px]",
        circle: "rounded-full",
        square: "rounded-[3px]",
      },
      tone: {
        primary:
          "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-checked:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground",
        signal:
          "data-checked:border-signal data-checked:bg-signal data-checked:text-signal-foreground data-checked:shadow-[inset_0_1px_0_rgba(255,255,255,0.24)] data-indeterminate:border-signal data-indeterminate:bg-signal data-indeterminate:text-signal-foreground",
        destructive:
          "data-checked:border-destructive data-checked:bg-destructive data-checked:text-destructive-foreground data-checked:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] data-indeterminate:border-destructive data-indeterminate:bg-destructive data-indeterminate:text-destructive-foreground",
      },
    },
    defaultVariants: {
      size: "md",
      shape: "rounded",
      tone: "primary",
    },
  },
);

export const checkboxGlyphVariants = cva("shrink-0", {
  variants: {
    size: {
      sm: "size-3",
      md: "size-3.5",
      lg: "size-4",
    },
  },
  defaultVariants: {
    size: "md",
  },
});
export type CheckboxSize = "sm" | "md" | "lg";
export type CheckboxShape = "rounded" | "circle" | "square";
export type CheckboxTone = "primary" | "signal" | "destructive";

/** Checkbox 的行为属性，公开类型不泄漏 底层实现。 */
export interface CheckboxBehaviorProps extends Omit<ComponentProps<"span">, "onChange"> {
  id?: string;
  name?: string;
  form?: string;
  value?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  parent?: boolean;
  uncheckedValue?: string;
  inputRef?: Ref<HTMLInputElement>;
  onCheckedChange?: (checked: boolean) => void;
}

/** 低层控制件逃生舱：供 Checkbox、DrawCheckbox 与 CheckboxGroup 复用。 */
export interface CheckboxControlProps extends CheckboxBehaviorProps {
  size?: CheckboxSize;
  shape?: CheckboxShape;
  tone?: CheckboxTone;
  /** 内部使用的 data-slot 名称，包装组件用它保持自身兼容标识 */
  slot?: string;
  children?: ReactNode;
}

/** 高层 Checkbox：一个带可选标签、说明与错误提示的完整表单控制。 */
export interface CheckboxProps extends CheckboxBehaviorProps {
  label?: ReactNode;
  description?: string;
  error?: string;
  size?: CheckboxSize;
  shape?: CheckboxShape;
  tone?: CheckboxTone;
}
export const CheckboxControl = ({
  size = "md",
  shape = "rounded",
  tone = "primary",
  slot = "checkbox-control",
  className,
  children,
  indeterminate,
  onCheckedChange,
  ...props
}: CheckboxControlProps) => (
  <BaseCheckbox.Root
    {...props}
    indeterminate={indeterminate}
    onCheckedChange={(checked) => onCheckedChange?.(checked)}
    data-slot={slot}
    data-shape={shape}
    data-size={size}
    className={cn(checkboxControlVariants({ size, shape, tone }), className)}
  >
    {children ?? (
      <BaseCheckbox.Indicator className="inline-flex items-center justify-center">
        <Check
          aria-hidden="true"
          className={cn(checkboxGlyphVariants({ size }), "group-data-indeterminate/cb:hidden")}
        />
        <Minus
          aria-hidden="true"
          className={cn(
            checkboxGlyphVariants({ size }),
            "hidden group-data-indeterminate/cb:block",
          )}
        />
      </BaseCheckbox.Indicator>
    )}
  </BaseCheckbox.Root>
);
const CheckboxLabelBody = ({
  controlId,
  disabled,
  className,
  control,
  label,
  description,
}: {
  controlId: string;
  disabled?: boolean;
  className?: string;
  control: ReactNode;
  label: ReactNode;
  description?: string;
}) => (
  <label
    htmlFor={controlId}
    data-slot="checkbox-item"
    data-disabled={disabled ? "" : undefined}
    className={cn(
      "inline-flex cursor-pointer items-start gap-2.5 font-sans select-none data-disabled:cursor-not-allowed data-disabled:opacity-55",
      className,
    )}
  >
    <span className={description ? "mt-0.5 inline-flex" : "inline-flex"}>{control}</span>
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-[13px] leading-snug font-medium text-foreground">{label}</span>
      {description && (
        <span className="text-xs leading-relaxed text-muted-foreground">{description}</span>
      )}
    </span>
  </label>
);

const CheckboxError = ({ id, error }: { id: string; error: string }) => (
  <p id={id} role="alert" data-slot="checkbox-error" className="m-0 text-xs text-destructive">
    {error}
  </p>
);

const joinDescribedBy = (custom: string | undefined, errorId: string, hasError: boolean) =>
  [custom, hasError ? errorId : undefined].filter(Boolean).join(" ") || undefined;

export const Checkbox = ({
  label,
  description,
  error,
  size = "md",
  shape = "rounded",
  tone = "primary",
  className,
  id,
  ...props
}: CheckboxProps) => {
  const autoId = useId();
  const controlId = id ?? autoId;
  const errorId = `${controlId}-error`;
  const hasError = Boolean(error);
  const control = (
    <CheckboxControl
      {...props}
      id={controlId}
      size={size}
      shape={shape}
      tone={tone}
      slot="checkbox"
      aria-invalid={hasError || undefined}
      aria-describedby={joinDescribedBy(props["aria-describedby"], errorId, hasError)}
      className={cn(!label && className)}
    />
  );

  const body = label ? (
    <CheckboxLabelBody
      controlId={controlId}
      disabled={props.disabled}
      className={className}
      control={control}
      label={label}
      description={description}
    />
  ) : (
    control
  );
  if (!error) return body;
  // 无标签时也渲染错误提示，保证 aria-describedby 指向的节点存在
  return (
    <div data-slot="checkbox-field" className="flex flex-col gap-1.5">
      {body}
      <CheckboxError id={errorId} error={error} />
    </div>
  );
};
