// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/** Meter：表示已知范围内静态测量值的仪表，例如存储、电量或配额用量。 */

import { cn } from "@/lib/utils";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { cva } from "class-variance-authority";

export const meterIndicatorVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        default: "bg-primary",
        success: "bg-emerald-600 dark:bg-emerald-400",
        warning: "bg-amber-500 dark:bg-amber-400",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { tone: "default" },
  },
);
export interface MeterProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  format?: Intl.NumberFormatOptions;
  locale?: Intl.LocalesArgument;
  tone?: "default" | "success" | "warning" | "destructive";
  className?: string;
}
export const Meter = ({
  value,
  min = 0,
  max = 100,
  label,
  showValue = false,
  format,
  locale,
  tone = "default",
  className,
}: MeterProps) => {
  const percent = max === min ? 0 : Math.round(((value - min) / (max - min)) * 100);
  return (
    <BaseMeter.Root
      value={value}
      min={min}
      max={max}
      format={format}
      locale={locale}
      data-slot="meter"
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? (
            <BaseMeter.Label className="font-medium text-foreground">{label}</BaseMeter.Label>
          ) : (
            <span />
          )}
          {showValue && (
            <BaseMeter.Value className="font-mono text-muted-foreground tabular-nums">
              {(formatted) => formatted ?? `${percent}%`}
            </BaseMeter.Value>
          )}
        </div>
      )}
      <BaseMeter.Track className="h-2.5 w-full overflow-hidden rounded-full bg-foreground/[0.08] dark:bg-foreground/[0.12]">
        <BaseMeter.Indicator className={meterIndicatorVariants({ tone })} />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
};
