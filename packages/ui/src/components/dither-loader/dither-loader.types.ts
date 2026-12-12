/**
 * DitherLoader 的类型定义：色调枚举与公开 Props。
 */
import type { ComponentProps } from "react";

/** 着色语义：跟随弱化辅助色、正文色或信号色 */
export type DitherLoaderTone = "muted" | "foreground" | "signal";

export interface DitherLoaderProps extends Omit<ComponentProps<"svg">, "children" | "role"> {
  /** 渲染边长（像素），默认 20；内部始终是 12×12 像素网格与 16 帧步进 */
  size?: number;
  /** 着色语义，默认 "muted" */
  tone?: DitherLoaderTone;
  /** 覆盖可访问名称，默认「加载中」 */
  label?: string;
}
