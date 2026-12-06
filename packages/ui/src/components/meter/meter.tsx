"use client";

/** Meter：表示已知范围内静态测量值的仪表，例如存储、电量或配额用量。 */
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { cn } from "@matt-ui/utils";
import type { MeterProps } from "./meter.types.js";
import { meterIndicatorVariants } from "./meter.variants.js";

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
