import type { CSSProperties } from "react";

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
