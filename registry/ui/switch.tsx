// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Switch：带可选标签与说明的设置开关。
 * 键盘、表单隐藏输入与 checked 状态只来自 底层开关原语。
 */

import { cn } from "@/lib/utils";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cva } from "class-variance-authority";
import { type ComponentProps, type Ref, useId } from "react";

export const switchRootVariants = cva(
  "group/switch peer relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent shadow-xs transition-[background-color,box-shadow] duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring data-checked:bg-primary data-unchecked:bg-input data-disabled:pointer-events-none data-disabled:opacity-50 dark:data-unchecked:bg-white/16",
  {
    variants: {
      size: {
        sm: "h-4 w-7",
        md: "h-[22px] w-10",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export const switchThumbVariants = cva(
  "pointer-events-none block rounded-full bg-background shadow-sm ring-0 transition-transform duration-(--ui-duration-fast) data-checked:bg-primary-foreground dark:data-unchecked:bg-foreground",
  {
    variants: {
      size: {
        sm: "size-3 translate-x-0.5 data-checked:translate-x-[14px]",
        md: "size-4 translate-x-[3px] data-checked:translate-x-[21px]",
      },
    },
    defaultVariants: { size: "md" },
  },
);
export type SwitchSize = "sm" | "md";

export interface SwitchProps extends Omit<ComponentProps<"span">, "onChange"> {
  id?: string;
  name?: string;
  form?: string;
  value?: string;
  uncheckedValue?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  label?: string;
  description?: string;
  size?: SwitchSize;
}
export const Switch = ({
  label,
  description,
  size = "md",
  className,
  id,
  onCheckedChange,
  ...props
}: SwitchProps) => {
  const autoId = useId();
  const controlId = id ?? autoId;
  const control = (
    <BaseSwitch.Root
      {...props}
      id={controlId}
      onCheckedChange={(checked) => onCheckedChange?.(checked)}
      data-slot="switch"
      data-size={size}
      className={cn(switchRootVariants({ size }), !label && className)}
    >
      <BaseSwitch.Thumb data-slot="switch-thumb" className={switchThumbVariants({ size })} />
    </BaseSwitch.Root>
  );

  if (!label) return control;
  return (
    <label
      htmlFor={controlId}
      data-slot="switch-item"
      data-disabled={props.disabled ? "" : undefined}
      className={cn(
        "inline-flex cursor-pointer items-start gap-3 font-sans select-none data-disabled:cursor-not-allowed data-disabled:opacity-55",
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
};
