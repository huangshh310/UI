/**
 * ColorPicker 的默认无障碍文案。
 */
import type { ColorPickerLabels } from "./color-picker.types.js";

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
