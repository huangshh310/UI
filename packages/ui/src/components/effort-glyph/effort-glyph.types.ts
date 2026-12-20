/**
 * EffortGlyph 的类型定义。
 */
import type { CSSProperties } from "react";

/** 内置档位标尺：off/none 为关闭档，其余按推理强度递增 */
export type EffortGlyphLevel =
  "off" | "none" | "low" | "medium" | "high" | "xhigh" | "ultra" | "max" | (string & {});

/** 组件内部生成的文案 */
export interface EffortGlyphLabels {
  /** 默认可访问名称模板 */
  level: (level: EffortGlyphLevel) => string;
}

export interface EffortGlyphProps {
  /**
   * 当前推理强度档位。
   * off/none 渲染全部未点亮条；low/medium/high/xhigh 点亮递增条数；
   * ultra/max 与未识别的具名档视为超出档位标尺，全部实心并以名称区分。
   */
  level: EffortGlyphLevel;
  /** 总条数，夹取到 2–7；超过 7 条无法在整像素下保持锐利 */
  count?: number;
  /** fast 模式：用闪电图标替代竖条；level=ultra 时闪电带浅色重影 */
  fast?: boolean;
  /** 尺寸阶梯：xs 12px / sm 14px（默认）/ md 18px */
  size?: "xs" | "sm" | "md";
  /** 着色语义：inherit 跟随当前文字色（默认）、muted 弱化、signal 信号色 */
  tone?: "inherit" | "muted" | "signal";
  /** 覆盖默认文案（可访问名称模板） */
  labels?: Partial<EffortGlyphLabels>;
  /** 单个实例的可访问名称，优先于 labels.level */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}
