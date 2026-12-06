"use client";

/**
 * Switch：带可选标签与说明的设置开关。
 * 键盘、表单隐藏输入与 checked 状态只来自 底层开关原语。
 */
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import type { SwitchProps } from "./switch.types.js";
import { switchRootVariants, switchThumbVariants } from "./switch.variants.js";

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
