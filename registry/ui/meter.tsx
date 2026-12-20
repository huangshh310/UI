// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Meter：表示已知范围内静态测量值的仪表，例如存储、电量或配额用量。 */

import { cn } from "@/lib/utils";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { cva } from "class-variance-authority";
import { type CSSProperties, type ReactNode } from "react";

export const meterIndicatorVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        default: "bg-primary",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { tone: "default" },
  },
);
/** 测量语义色调 */
export type MeterTone = "default" | "success" | "warning" | "destructive";

export interface MeterProps {
  /** 当前测量值 */
  value: number;
  /** 范围下限，默认 0 */
  min?: number;
  /** 范围上限，默认 100 */
  max?: number;
  /** 可见标签，同时作为 meter 的可访问名称 */
  label?: ReactNode;
  /** 是否在右上角显示格式化后的读数 */
  showValue?: boolean;
  /** 传给 Intl.NumberFormat 的格式选项 */
  format?: Intl.NumberFormatOptions;
  /** 数字格式化使用的地区，默认跟随运行环境 */
  locale?: Intl.LocalesArgument;
  /** 完全覆盖可见读数文本；percent 为按范围换算的 0-100 百分比 */
  formatValue?: (value: number, percent: number) => string;
  /** 测量语义色调 */
  tone?: MeterTone;
  className?: string;
  style?: CSSProperties;
}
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
