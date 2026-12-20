/**
 * DitherLoader 的类型定义：色调枚举与公开 Props。
 */
import type { ComponentProps } from "react";

/** 着色语义：跟随弱化辅助色、正文色或信号色 */
export type DitherLoaderTone = "muted" | "foreground" | "signal";

/** 组件内部生成的文案 */
export interface DitherLoaderLabels {
  /** 默认可访问名称 */
  loading: string;
}

export interface DitherLoaderProps extends Omit<ComponentProps<"svg">, "children" | "role"> {
  /** 渲染边长（像素），默认 20；内部始终是 12×12 像素网格与 16 帧步进 */
  size?: number;
  /** 着色语义，默认 "muted" */
  tone?: DitherLoaderTone;
  /** 覆盖默认文案；单个实例的可访问名称也可直接传原生 aria-label */
  labels?: Partial<DitherLoaderLabels>;
}
