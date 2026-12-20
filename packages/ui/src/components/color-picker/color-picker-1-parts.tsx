/**
 * ColorPicker 内部子部件：按当前色彩空间分发通道滑轨、数值通道输入框与预设色板。
 */
import {
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerAreaThumb,
  ColorPickerChannelInput,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
  type ColorChannel,
} from "@ui-sdk/react/color-picker";
import { Pipette } from "lucide-react";
import type { ColorPickerLabels, ColorSpaceMode } from "./color-picker.types.js";
import {
  COLOR_AREA_CLASS,
  COLOR_AREA_THUMB_CLASS,
  COLOR_CHANNEL_INPUT_CLASS,
  COLOR_EYEDROPPER_BTN_CLASS,
  COLOR_HEX_INPUT_CLASS,
  COLOR_PRESET_ITEM_CLASS,
  COLOR_PRESET_LIST_CLASS,
  COLOR_SLIDER_THUMB_CLASS,
  COLOR_SLIDER_TRACK_CLASS,
  COLOR_SWATCH_PREVIEW_CLASS,
} from "./color-picker.variants.js";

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

export const PickerHeader = ({ label, labelId }: { label?: string; labelId: string }) => {
  if (!label) return null;
  return (
    <span id={labelId} className="text-xs font-medium text-foreground">
      {label}
    </span>
  );
};

export const PickerSurfaceAndSliders = ({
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

export const PickerValueRow = ({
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

export const PickerChannelGrid = ({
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

export const PickerPresetRow = ({ presets, label }: { presets: string[]; label: string }) => (
  <ColorPickerSwatches aria-label={label} className={COLOR_PRESET_LIST_CLASS}>
    {presets.map((color) => (
      <ColorPickerSwatchItem key={color} value={color} className={COLOR_PRESET_ITEM_CLASS} />
    ))}
  </ColorPickerSwatches>
);
