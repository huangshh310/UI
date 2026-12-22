// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ColorPicker：多色彩空间拾色器。
 * 支持 HSV / HSL / sRGB / OKLCH 二维色盘、色域自动裁剪、色相与不透明度滑轨、预设色板与色值输入。
 */

import { cn } from "@/lib/utils";
import {
  ColorPicker as SdkColorPicker,
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerAreaThumb,
  ColorPickerChannelInput,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatchItem,
  ColorPickerSwatches,
  type ColorChannel,
} from "@ui-sdk/react/color-picker";
import { Pipette } from "lucide-react";
import { type CSSProperties, useId, useMemo } from "react";

export const COLOR_PICKER_SHELL_CLASS =
  "flex w-full max-w-xs flex-col gap-3.5 rounded-2xl border border-solid border-border bg-card p-4 font-sans text-card-foreground shadow-xs data-[disabled]:opacity-55";

export const COLOR_AREA_CLASS =
  "relative h-40 w-full cursor-crosshair overflow-hidden rounded-xl bg-muted [background:var(--color-area-background)] data-[disabled]:cursor-not-allowed";

export const COLOR_AREA_THUMB_CLASS =
  "size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-solid border-white shadow-[0_0_0_1px_rgba(0,0,0,0.3),0_2px_4px_rgba(0,0,0,0.2)] outline-none [background:var(--color-picker-color)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-[out-of-gamut]:border-dashed";

export const COLOR_SLIDER_TRACK_CLASS =
  "relative h-3 w-full cursor-pointer rounded-full [background:var(--color-slider-background)] data-[disabled]:cursor-not-allowed";

export const COLOR_SLIDER_THUMB_CLASS =
  "top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-solid border-white bg-background shadow-[0_0_0_1px_rgba(0,0,0,0.3),0_1px_3px_rgba(0,0,0,0.2)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const COLOR_SWATCH_PREVIEW_CLASS =
  "size-8 shrink-0 rounded-lg shadow-[inset_0_0_0_1px_var(--ui-border,var(--border))] [background:var(--color-picker-color)]";

export const COLOR_HEX_INPUT_CLASS =
  "h-8 min-w-0 flex-1 rounded-lg border border-solid border-border bg-background px-2.5 font-mono text-xs text-foreground outline-none transition-[border-color,box-shadow] duration-(--ui-duration-fast) focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed";

export const COLOR_CHANNEL_INPUT_CLASS =
  "h-7 w-full min-w-0 rounded-md border border-solid border-border bg-background px-1.5 text-center font-mono text-[11px] text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed";

export const COLOR_EYEDROPPER_BTN_CLASS =
  "inline-flex size-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-secondary p-0 font-sans text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 data-[unsupported]:hidden";

export const COLOR_PRESET_LIST_CLASS = "flex flex-wrap items-center gap-1.5 outline-none";

export const COLOR_PRESET_ITEM_CLASS =
  "size-6 cursor-pointer appearance-none rounded-md border-0 p-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] transition-transform duration-(--ui-duration-fast) outline-none [background:var(--color-picker-color)] hover:scale-105 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-[selected]:ring-2 data-[selected]:ring-foreground data-[selected]:ring-offset-1 data-[selected]:ring-offset-card disabled:cursor-not-allowed";
export type ColorSpaceMode = "hsv" | "hsl" | "srgb" | "oklch";

export type ColorOutputFormat = "hex" | "hsl" | "srgb" | "oklch";

export type ColorGamutBoundary = "srgb" | "p3" | false;

/** 组件内部生成的全部无障碍文案；含变量的文案为函数 */
export interface ColorPickerLabels {
  /** 未提供 label 与 aria-label 时整个拾色器分组的名称 */
  picker: string;
  /** 二维色盘滑块 */
  area: string;
  /** 色相滑轨 */
  hue: string;
  /** sRGB 模式下的蓝色通道滑轨 */
  blue: string;
  /** 不透明度滑轨 */
  alpha: string;
  /** 当前颜色预览色块 */
  swatch: string;
  /** CSS 色值输入框 */
  input: string;
  /** 屏幕吸管按钮 */
  eyeDropper: string;
  /** 数值通道输入框，参数为通道缩写（H / S / V / R …） */
  channel: (shortName: string) => string;
  /** 预设色板分组 */
  presets: string;
}

export interface ColorPickerProps {
  /** 受控 CSS 色值字符串 */
  value?: string;
  /** 非受控初始 CSS 色值字符串，默认 #0070d6 */
  defaultValue?: string;
  /** 拖拽或按键过程中的实时色值回调 */
  onValueChange?: (value: string) => void;
  /** 交互结束或回车提交时的色值确认回调 */
  onValueCommit?: (value: string) => void;
  /** 编辑色彩空间，默认 hsv */
  space?: ColorSpaceMode;
  /** 输出色值格式 */
  format?: ColorOutputFormat;
  /** 色域边界裁剪策略，默认 srgb */
  gamut?: ColorGamutBoundary;
  /** 是否展示透明度滑轨 */
  showAlpha?: boolean;
  /** 是否展示底部色块预览与 CSS 色值输入框，默认 true */
  showInput?: boolean;
  /** 是否展示数值通道输入框 */
  showChannelInputs?: boolean;
  /** 是否展示屏幕吸管取色按钮 */
  showEyeDropper?: boolean;
  /** 预设色值数组 */
  presets?: string[];
  /** 可见标题文案 */
  label?: string;
  /** 无障碍分组名称；未提供 label 时生效 */
  "aria-label"?: string;
  /** 覆盖组件内部无障碍文案 */
  labels?: Partial<ColorPickerLabels>;
  /** 表单字段名 */
  name?: string;
  /** 关联的表单 id */
  form?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** 表单必填 */
  required?: boolean;
  /** 错误提示；存在时渲染 role=alert 文案并经 aria-describedby 关联 */
  error?: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
}
const SPACE_CHANNELS: Record<
  ColorSpaceMode,
  { primarySlider: ColorChannel; list: ColorChannel[] }
> = {
  hsv: { primarySlider: "hue", list: ["hue", "saturation", "brightness"] },
  hsl: { primarySlider: "hue", list: ["hue", "saturation", "lightness"] },
  srgb: { primarySlider: "blue", list: ["red", "green", "blue"] },
  oklch: { primarySlider: "hue", list: ["lightness", "chroma", "hue"] },
};

const CHANNEL_SHORT_LABEL: Record<string, string> = {
  hue: "H",
  saturation: "S",
  brightness: "V",
  lightness: "L",
  chroma: "C",
  red: "R",
  green: "G",
  blue: "B",
  alpha: "A",
};

const PickerHeader = ({ label, labelId }: { label?: string; labelId: string }) => {
  if (!label) return null;
  return (
    <span id={labelId} className="text-xs font-medium text-foreground">
      {label}
    </span>
  );
};

const PickerSurfaceAndSliders = ({
  space,
  showAlpha,
  labels,
}: {
  space: ColorSpaceMode;
  showAlpha?: boolean;
  labels: ColorPickerLabels;
}) => {
  const needsCanvas = space === "oklch" || space === "srgb";
  const primaryChannel = SPACE_CHANNELS[space].primarySlider;

  return (
    <>
      <ColorPickerArea className={COLOR_AREA_CLASS}>
        {needsCanvas && <ColorPickerAreaCanvas />}
        <ColorPickerAreaThumb aria-label={labels.area} className={COLOR_AREA_THUMB_CLASS} />
      </ColorPickerArea>
      <div className="flex flex-col gap-2.5">
        <ColorPickerSlider channel={primaryChannel} className={COLOR_SLIDER_TRACK_CLASS}>
          <ColorPickerSliderThumb
            aria-label={primaryChannel === "blue" ? labels.blue : labels.hue}
            className={COLOR_SLIDER_THUMB_CLASS}
          />
        </ColorPickerSlider>
        {showAlpha && (
          <ColorPickerSlider channel="alpha" className={COLOR_SLIDER_TRACK_CLASS}>
            <ColorPickerSliderThumb
              aria-label={labels.alpha}
              className={COLOR_SLIDER_THUMB_CLASS}
            />
          </ColorPickerSlider>
        )}
      </div>
    </>
  );
};

const PickerValueRow = ({
  showInput,
  showEyeDropper,
  labels,
}: {
  showInput: boolean;
  showEyeDropper?: boolean;
  labels: ColorPickerLabels;
}) => {
  if (!showInput && !showEyeDropper) return null;
  return (
    <div className="flex items-center gap-2">
      <ColorPickerSwatch aria-label={labels.swatch} className={COLOR_SWATCH_PREVIEW_CLASS} />
      {showInput && (
        <ColorPickerInput aria-label={labels.input} className={COLOR_HEX_INPUT_CLASS} />
      )}
      {showEyeDropper && (
        <ColorPickerEyeDropper
          aria-label={labels.eyeDropper}
          className={COLOR_EYEDROPPER_BTN_CLASS}
        >
          <Pipette aria-hidden="true" className="size-3.5" />
        </ColorPickerEyeDropper>
      )}
    </div>
  );
};

const PickerChannelGrid = ({
  space,
  showAlpha,
  labels,
}: {
  space: ColorSpaceMode;
  showAlpha?: boolean;
  labels: ColorPickerLabels;
}) => {
  const channels: ColorChannel[] = showAlpha
    ? [...SPACE_CHANNELS[space].list, "alpha"]
    : SPACE_CHANNELS[space].list;

  return (
    <div className="grid grid-cols-4 gap-1.5">
      {channels.map((ch) => (
        <div key={ch} className="flex flex-col items-center gap-1">
          <ColorPickerChannelInput
            channel={ch}
            aria-label={labels.channel(CHANNEL_SHORT_LABEL[ch] ?? ch)}
            className={COLOR_CHANNEL_INPUT_CLASS}
          />
          <span className="font-mono text-[10px] text-muted-foreground">
            {CHANNEL_SHORT_LABEL[ch] ?? ch}
          </span>
        </div>
      ))}
    </div>
  );
};

const PickerPresetRow = ({ presets, label }: { presets: string[]; label: string }) => (
  <ColorPickerSwatches aria-label={label} className={COLOR_PRESET_LIST_CLASS}>
    {presets.map((color) => (
      <ColorPickerSwatchItem key={color} value={color} className={COLOR_PRESET_ITEM_CLASS} />
    ))}
  </ColorPickerSwatches>
);
export const DEFAULT_COLOR_PICKER_LABELS: ColorPickerLabels = {
  picker: "颜色选择器",
  area: "二维色盘调节",
  hue: "色相调节",
  blue: "蓝色通道",
  alpha: "不透明度调节",
  swatch: "当前颜色预览",
  input: "颜色值输入",
  eyeDropper: "屏幕取色",
  channel: (shortName) => `${shortName} 通道数值`,
  presets: "预设色板",
};
/** 可见标题优先作为名称；否则取 aria-label，再退回默认文案 */
const resolveAriaLabel = (fallback: string, label?: string, ariaLabel?: string) => {
  if (ariaLabel) return ariaLabel;
  return label ? undefined : fallback;
};

const resolveDefaultValue = (value?: string, defaultValue?: string) => {
  if (value !== undefined) return undefined;
  return defaultValue ?? "#0070d6";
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
