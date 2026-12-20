"use client";

/**
 * ColorPicker：多色彩空间拾色器。
 * 支持 HSV / HSL / sRGB / OKLCH 二维色盘、色域自动裁剪、色相与不透明度滑轨、预设色板与色值输入。
 */
import { cn } from "@matt-ui/utils";
import { ColorPicker as SdkColorPicker } from "@ui-sdk/react/color-picker";
import { useId, useMemo } from "react";
import {
  PickerChannelGrid,
  PickerHeader,
  PickerPresetRow,
  PickerSurfaceAndSliders,
  PickerValueRow,
} from "./color-picker-1-parts.js";
import { DEFAULT_COLOR_PICKER_LABELS } from "./color-picker.model.js";
import type { ColorPickerProps } from "./color-picker.types.js";
import { COLOR_PICKER_SHELL_CLASS } from "./color-picker.variants.js";

/** 可见标题优先作为名称；否则取 aria-label，再退回默认文案 */
const resolveAriaLabel = (fallback: string, label?: string, ariaLabel?: string) => {
  if (ariaLabel) return ariaLabel;
  return label ? undefined : fallback;
};

const resolveDefaultValue = (value?: string, defaultValue?: string) => {
  if (value !== undefined) return undefined;
  return defaultValue ?? "#7a5ee4";
};

const ColorPickerContent = ({
  props,
  labelId,
  errorId,
  space,
  labels,
}: {
  props: ColorPickerProps;
  labelId: string;
  errorId: string;
  space: NonNullable<ColorPickerProps["space"]>;
  labels: typeof DEFAULT_COLOR_PICKER_LABELS;
}) => (
  <>
    <PickerHeader label={props.label} labelId={labelId} />
    <PickerSurfaceAndSliders space={space} showAlpha={props.showAlpha} labels={labels} />
    <PickerValueRow
      showInput={props.showInput ?? true}
      showEyeDropper={props.showEyeDropper}
      labels={labels}
    />
    {props.showChannelInputs && (
      <PickerChannelGrid space={space} showAlpha={props.showAlpha} labels={labels} />
    )}
    {props.presets && props.presets.length > 0 && (
      <PickerPresetRow presets={props.presets} label={labels.presets} />
    )}
    {props.error && (
      <p
        id={errorId}
        role="alert"
        data-slot="color-picker-error"
        className="m-0 text-xs text-destructive"
      >
        {props.error}
      </p>
    )}
  </>
);

export const ColorPicker = (props: ColorPickerProps) => {
  const labelId = useId();
  const errorId = useId();
  const space = props.space ?? "hsv";
  const labels = useMemo(
    () => ({ ...DEFAULT_COLOR_PICKER_LABELS, ...props.labels }),
    [props.labels],
  );

  return (
    <SdkColorPicker
      id={props.id}
      aria-label={resolveAriaLabel(labels.picker, props.label, props["aria-label"])}
      aria-labelledby={props.label ? labelId : undefined}
      aria-describedby={props.error ? errorId : undefined}
      data-slot="color-picker"
      data-invalid={props.error ? "" : undefined}
      value={props.value}
      defaultValue={resolveDefaultValue(props.value, props.defaultValue)}
      space={space}
      format={props.format}
      gamut={props.gamut}
      name={props.name}
      form={props.form}
      disabled={props.disabled}
      readOnly={props.readOnly}
      required={props.required}
      onValueChange={(next) => props.onValueChange?.(next)}
      onValueCommit={(next) => props.onValueCommit?.(next)}
      className={cn(COLOR_PICKER_SHELL_CLASS, props.className)}
      style={props.style}
    >
      <ColorPickerContent
        props={props}
        labelId={labelId}
        errorId={errorId}
        space={space}
        labels={labels}
      />
    </SdkColorPicker>
  );
};
