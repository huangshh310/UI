/** Meter 的类型定义。 */
import type { CSSProperties, ReactNode } from "react";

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
