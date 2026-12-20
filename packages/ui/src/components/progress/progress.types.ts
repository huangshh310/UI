/**
 * Progress 的类型定义。
 */
import type { CSSProperties } from "react";

export type ProgressTone = "default" | "primary" | "signal" | "success" | "warning" | "destructive";

export type ProgressSize = "sm" | "md" | "lg";

/** 组件内部生成的文案 */
export interface ProgressLabels {
  /** 未提供 label 时进度条的默认可访问名称 */
  progress: string;
}

export interface ProgressProps {
  /** 当前进度值；传 null 或配合 indeterminate 表示不确定加载状态 */
  value?: number | null;
  /** 最大值，默认 100 */
  max?: number;
  /** 顶部左侧标签 */
  label?: string;
  /** 是否在右侧展示等宽百分比读数 */
  showValue?: boolean;
  /** 是否强制切换为不确定流光加载态 */
  indeterminate?: boolean;
  /** 指示条色调 */
  tone?: ProgressTone;
  /** 轨道高度 */
  size?: ProgressSize;
  /** 自定义容器类名 */
  className?: string;
  /** 透传到根节点的内联样式 */
  style?: CSSProperties;
  /** 覆盖百分比读数格式，入参为 0~100 的整数百分比 */
  formatValue?: (percent: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ProgressLabels>;
}
