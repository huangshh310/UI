"use client";

/** Meter：表示已知范围内静态测量值的仪表，例如存储、电量或配额用量。 */
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { cn } from "@matt-ui/utils";
import type { MeterProps } from "./meter.types.js";
import { meterIndicatorVariants } from "./meter.variants.js";

/** 按范围换算 0-100 百分比，越界值夹紧，零宽范围视为 0 */
const toPercent = (value: number, min: number, max: number) =>
  max === min ? 0 : Math.round(Math.min(Math.max((value - min) / (max - min), 0), 1) * 100);

const MeterHeader = ({
  label,
  showValue,
  value,
  percent,
  formatValue,
}: Pick<MeterProps, "label" | "showValue" | "value" | "formatValue"> & { percent: number }) => {
  if (!label && !showValue) return null;
  return (
    <div data-slot="meter-header" className="flex items-center justify-between gap-2 text-xs">
      {label ? (
        <BaseMeter.Label data-slot="meter-label" className="font-medium text-foreground">
          {label}
        </BaseMeter.Label>
      ) : (
        <span />
      )}
      {showValue && (
        <BaseMeter.Value
          data-slot="meter-value"
          className="font-mono text-muted-foreground tabular-nums"
        >
          {(formatted) => formatValue?.(value, percent) ?? (formatted || `${percent}%`)}
        </BaseMeter.Value>
      )}
    </div>
  );
};

export const Meter = ({
  value,
  min = 0,
  max = 100,
  label,
  showValue = false,
  format,
  locale,
  formatValue,
  tone = "default",
  className,
  style,
}: MeterProps) => {
  const percent = toPercent(value, min, max);
  return (
    <BaseMeter.Root
      value={value}
      min={min}
      max={max}
      format={format}
      locale={locale}
      data-slot="meter"
      data-tone={tone}
      className={cn("flex w-full flex-col gap-1.5", className)}
      style={style}
    >
      <MeterHeader
        label={label}
        showValue={showValue}
        value={value}
        percent={percent}
        formatValue={formatValue}
      />
      <BaseMeter.Track
        data-slot="meter-track"
        className="h-2.5 w-full overflow-hidden rounded-full bg-foreground/[0.08] dark:bg-foreground/[0.12]"
      >
        <BaseMeter.Indicator
          data-slot="meter-indicator"
          className={meterIndicatorVariants({ tone })}
        />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
};
