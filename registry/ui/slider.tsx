// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Slider：精密单滑块与区间双滑块，支持三档尺寸、多语义色调、浮动读数气泡与刻度标记。
 */

import { cn } from "@/lib/utils";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cva } from "class-variance-authority";
import { type CSSProperties, useMemo, useState } from "react";

export const sliderTrackVariants = cva(
  "relative w-full rounded-full bg-secondary shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-border/60 dark:bg-white/12 dark:ring-white/10",
  {
    variants: {
      size: {
        sm: "h-1",
        md: "h-1.5",
        lg: "h-2.5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export const sliderIndicatorVariants = cva(
  "h-full rounded-full transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      tone: {
        default: "bg-primary",
        signal: "bg-signal",
        emerald: "bg-success",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  },
);

export const sliderThumbVariants = cva(
  "group/thumb relative cursor-pointer rounded-full border-2 border-solid bg-background shadow-[0_1px_3px_rgba(0,0,0,0.18),0_0.5px_1px_rgba(0,0,0,0.1)] outline-none transition-[transform,box-shadow,border-color] duration-(--ui-duration-fast) hover:scale-110 focus-visible:ring-4 data-dragging:scale-115 dark:bg-card",
  {
    variants: {
      size: {
        sm: "size-3.5",
        md: "size-4.5",
        lg: "size-5.5",
      },
      tone: {
        default: "border-primary focus-visible:ring-ring/25",
        signal: "border-signal focus-visible:ring-signal/25",
        emerald: "border-success focus-visible:ring-success/25",
      },
    },
    defaultVariants: {
      size: "md",
      tone: "default",
    },
  },
);

export const SLIDER_TOOLTIP_CLASS =
  "pointer-events-none absolute -top-7.5 left-1/2 -translate-x-1/2 translate-y-0.5 rounded-md bg-primary px-1.5 py-0.5 font-mono text-[10px] leading-tight font-medium whitespace-nowrap text-primary-foreground opacity-0 shadow-sm tabular-nums transition-[opacity,transform] duration-(--ui-duration-fast) group-hover/thumb:translate-y-0 group-hover/thumb:opacity-100 group-focus-visible/thumb:translate-y-0 group-focus-visible/thumb:opacity-100 group-data-dragging/thumb:translate-y-0 group-data-dragging/thumb:opacity-100";

/** Slider 默认无障碍名称 */
export const DEFAULT_SLIDER_LABELS: SliderLabels = {
  thumb: (label) => label ?? "滑块",
  rangeStart: (label) => (label ? `${label}下限` : "区间下限"),
  rangeEnd: (label) => (label ? `${label}上限` : "区间上限"),
};
export type SliderValue = number | [number, number];

export type SliderSize = "sm" | "md" | "lg";

export type SliderTone = "default" | "signal" | "emerald";

export interface SliderMark {
  value: number;
  label: string;
}

/** Slider 内部生成的默认无障碍名称；label 为字段标签（未提供时为 undefined） */
export interface SliderLabels {
  /** 单滑块的无障碍名称 */
  thumb: (label: string | undefined) => string;
  /** 区间下限滑块的无障碍名称 */
  rangeStart: (label: string | undefined) => string;
  /** 区间上限滑块的无障碍名称 */
  rangeEnd: (label: string | undefined) => string;
}

export interface SliderProps {
  /** 受控值：单数值或 [起, 止] 区间数组 */
  value?: SliderValue;
  /** 非受控初始值 */
  defaultValue?: SliderValue;
  /** 值变化回调 */
  onValueChange?: (value: SliderValue) => void;
  /** 最小值 */
  min?: number;
  /** 最大值 */
  max?: number;
  /** 步进 */
  step?: number;
  /** 轨道与滑块尺寸 */
  size?: SliderSize;
  /** 激活轨道色调 */
  tone?: SliderTone;
  /** 字段标签 */
  label?: string;
  /** 是否在右上角展示当前值 */
  showValue?: boolean;
  /** 是否在滑块上方悬停/拖拽时显示浮动数值气泡 */
  showTooltip?: boolean;
  /** 自定义数值格式化 */
  formatValue?: (val: number) => string;
  /** 底部刻度标记 */
  marks?: SliderMark[];
  /** 表单字段名 */
  name?: string;
  /** 禁用态 */
  disabled?: boolean;
  /** 只读态：保留焦点与读数，拒绝修改 */
  readOnly?: boolean;
  /** 覆盖滑块默认无障碍名称 */
  labels?: Partial<SliderLabels>;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
const formatSingle = (val: number, fmt?: (n: number) => string) => (fmt ? fmt(val) : String(val));

const formatReadout = (val: readonly number[], fmt?: (n: number) => string) =>
  val.length > 1
    ? `${formatSingle(val[0] ?? 0, fmt)} – ${formatSingle(val[1] ?? 0, fmt)}`
    : formatSingle(val[0] ?? 0, fmt);

const toTuple = (val: SliderValue): readonly number[] => (Array.isArray(val) ? val : [val]);

const normalizeValue = (next: number | readonly number[], min: number, max: number): SliderValue =>
  Array.isArray(next) ? [next[0] ?? min, next[1] ?? max] : (next as number);

const SliderHeader = ({
  label,
  showValue,
  formatValue,
}: {
  label?: string;
  showValue: boolean;
  formatValue?: (val: number) => string;
}) => {
  if (!label && !showValue) return null;
  return (
    <div data-slot="slider-header" className="flex items-center justify-between gap-2 text-xs">
      {label ? (
        <BaseSlider.Label className="font-medium text-foreground">{label}</BaseSlider.Label>
      ) : (
        <span />
      )}
      {showValue && (
        <BaseSlider.Value className="rounded-md bg-secondary/75 px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground tabular-nums dark:bg-white/[0.07]">
          {(_formatted, raw) => formatReadout(raw, formatValue)}
        </BaseSlider.Value>
      )}
    </div>
  );
};

const SliderMarksRow = ({
  marks,
  min,
  max,
}: {
  marks?: SliderMark[];
  min: number;
  max: number;
}) => {
  if (!marks || marks.length === 0) return null;
  const span = max - min;
  return (
    <div
      data-slot="slider-marks"
      className="relative h-4 font-mono text-[11px] text-muted-foreground tabular-nums"
    >
      {marks.map((mark) => {
        const pct = span > 0 ? Math.min(100, Math.max(0, ((mark.value - min) / span) * 100)) : 0;
        const alignClass =
          pct <= 2 ? "translate-x-0" : pct >= 98 ? "-translate-x-full" : "-translate-x-1/2";
        return (
          <span
            key={mark.value}
            style={{ left: `${pct}%` }}
            className={cn("absolute top-0 whitespace-nowrap", alignClass)}
          >
            {mark.label}
          </span>
        );
      })}
    </div>
  );
};

interface SliderTrackBarProps {
  isRange: boolean;
  size: SliderSize;
  tone: SliderTone;
  label?: string;
  labels: SliderLabels;
  readOnly: boolean;
  showTooltip: boolean;
  values: readonly number[];
  formatValue?: (val: number) => string;
}

const SliderThumb = ({
  index,
  ariaLabel,
  readOnly,
  className,
  showTooltip,
  value,
  formatValue,
}: {
  index: number;
  ariaLabel: string;
  readOnly: boolean;
  className: string;
  showTooltip: boolean;
  value: number;
  formatValue?: (val: number) => string;
}) => (
  <BaseSlider.Thumb
    index={index}
    aria-label={ariaLabel}
    aria-readonly={readOnly || undefined}
    className={className}
  >
    {showTooltip && (
      <span aria-hidden="true" className={SLIDER_TOOLTIP_CLASS}>
        {formatSingle(value, formatValue)}
      </span>
    )}
  </BaseSlider.Thumb>
);

const SliderTrackBar = ({
  isRange,
  size,
  tone,
  label,
  labels,
  readOnly,
  showTooltip,
  values,
  formatValue,
}: SliderTrackBarProps) => {
  const thumbClass = sliderThumbVariants({ size, tone });
  return (
    <BaseSlider.Control
      data-slot="slider-control"
      className="flex w-full touch-none items-center py-2.5"
    >
      <BaseSlider.Track data-slot="slider-track" className={sliderTrackVariants({ size })}>
        <BaseSlider.Indicator
          data-slot="slider-indicator"
          className={sliderIndicatorVariants({ tone })}
        />
        <SliderThumb
          index={0}
          ariaLabel={isRange ? labels.rangeStart(label) : labels.thumb(label)}
          readOnly={readOnly}
          className={thumbClass}
          showTooltip={showTooltip}
          value={values[0] ?? 0}
          formatValue={formatValue}
        />
        {isRange && (
          <SliderThumb
            index={1}
            ariaLabel={labels.rangeEnd(label)}
            readOnly={readOnly}
            className={thumbClass}
            showTooltip={showTooltip}
            value={values[1] ?? 0}
            formatValue={formatValue}
          />
        )}
      </BaseSlider.Track>
    </BaseSlider.Control>
  );
};

const resolveSliderConfig = (props: SliderProps) => ({
  defaultValue: props.defaultValue ?? 50,
  min: props.min ?? 0,
  max: props.max ?? 100,
  step: props.step ?? 1,
  size: props.size ?? "md",
  tone: props.tone ?? "default",
  showValue: props.showValue ?? false,
  showTooltip: props.showTooltip ?? false,
  disabled: props.disabled ?? false,
});

export const Slider = (props: SliderProps) => {
  const cfg = resolveSliderConfig(props);
  const readOnly = props.readOnly ?? false;
  const [internal, setInternal] = useState<SliderValue>(cfg.defaultValue);
  const currentValue = props.value ?? internal;
  const labels = useMemo(() => ({ ...DEFAULT_SLIDER_LABELS, ...props.labels }), [props.labels]);

  const handleChange = (next: number | readonly number[]) => {
    if (readOnly) return;
    const normalized = normalizeValue(next, cfg.min, cfg.max);
    if (props.value === undefined) setInternal(normalized);
    props.onValueChange?.(normalized);
  };

  return (
    <BaseSlider.Root
      name={props.name}
      value={currentValue}
      onValueChange={handleChange}
      min={cfg.min}
      max={cfg.max}
      step={cfg.step}
      disabled={cfg.disabled}
      data-slot="slider"
      data-size={cfg.size}
      data-tone={cfg.tone}
      data-readonly={readOnly || undefined}
      style={props.style}
      className={cn(
        "flex w-full flex-col gap-1.5 select-none data-disabled:opacity-50",
        props.className,
      )}
    >
      <SliderHeader label={props.label} showValue={cfg.showValue} formatValue={props.formatValue} />
      <SliderTrackBar
        isRange={Array.isArray(currentValue)}
        size={cfg.size}
        tone={cfg.tone}
        label={props.label}
        labels={labels}
        readOnly={readOnly}
        showTooltip={cfg.showTooltip}
        values={toTuple(currentValue)}
        formatValue={props.formatValue}
      />
      <SliderMarksRow marks={props.marks} min={cfg.min} max={cfg.max} />
    </BaseSlider.Root>
  );
};
