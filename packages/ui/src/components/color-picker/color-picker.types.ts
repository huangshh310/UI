/**
 * ColorPicker 的公开类型定义：多色彩空间拾色器、预设色板与色值输入契约。
 */
import type { CSSProperties } from "react";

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
