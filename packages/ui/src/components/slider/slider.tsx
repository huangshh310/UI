"use client";

/**
 * Slider：精密单滑块与区间双滑块，支持三档尺寸、多语义色调、浮动读数气泡与刻度标记。
 */
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import type {
  SliderLabels,
  SliderMark,
  SliderProps,
  SliderSize,
  SliderTone,
  SliderValue,
} from "./slider.types.js";
import {
  DEFAULT_SLIDER_LABELS,
  SLIDER_TOOLTIP_CLASS,
  sliderIndicatorVariants,
  sliderThumbVariants,
  sliderTrackVariants,
} from "./slider.variants.js";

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
