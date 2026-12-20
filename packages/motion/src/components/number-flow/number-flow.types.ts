/**
 * NumberFlow 的类型定义。
 */
import type { ComponentProps } from "react";

/** 数值字号档位 */
export type NumberFlowSize = "sm" | "md" | "lg" | "xl";

/** 数值变化趋势语义色 */
export type NumberFlowTrend = "neutral" | "up" | "down";

export interface NumberFlowProps extends Omit<ComponentProps<"span">, "children" | "prefix"> {
  /** 要展示的数值 */
  value: number;
  /** Intl.NumberFormat 格式化配置 */
  format?: Intl.NumberFormatOptions;
  /** 区域设置，默认 zh-CN；提供 formatValue 时不使用 */
  locales?: string;
  /** 覆盖数值格式化：返回的字符串中每个数字位独立滚动 */
  formatValue?: (value: number) => string;
  /** 前缀（如 ¥、+） */
  prefix?: string;
  /** 后缀（如 /月、ms） */
  suffix?: string;
  /** 排版字号档位，默认 md */
  size?: NumberFlowSize;
  /** 趋势语义着色，默认 neutral */
  trend?: NumberFlowTrend;
}
