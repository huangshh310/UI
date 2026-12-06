"use client";

/**
 * CheckboxControl：复选框控制件逃生舱。
 *
 * 这里集中持有 底层实现 的键盘、表单、半选与父子组行为；视觉包装组件只负责布局与自定义 glyphs。
 */
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { cn } from "@matt-ui/utils";
import { Check, Minus } from "lucide-react";
import type { CheckboxControlProps } from "./checkbox.types.js";
import { checkboxControlVariants, checkboxGlyphVariants } from "./checkbox.variants.js";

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
