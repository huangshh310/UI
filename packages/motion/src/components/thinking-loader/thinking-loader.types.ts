import type { ComponentProps } from "react";

export type ThinkingLoaderSize = "sm" | "md";
export type ThinkingLoaderVariant = "pill" | "plain" | "minimal";
export type ThinkingLoaderSurface = "clean" | "classic";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ThinkingLoaderLabels {
  /** 未传 phases 时轮播的默认阶段文案 */
  phases: readonly string[];
  /** 完成态文案，参数为思考耗时（秒） */
  done: (seconds: number) => string;
}

export interface ThinkingLoaderProps extends Omit<ComponentProps<"output">, "children"> {
  /** 轮播的阶段文案；省略时使用 labels.phases */
  phases?: readonly string[];
  /** 自动轮播间隔（毫秒），最小 200 */
  interval?: number;
  /** 受控的当前阶段索引 */
  phase?: number;
  /** 非受控的初始阶段索引 */
  defaultPhase?: number;
  /** 自动轮播推进阶段时触发；受控时由使用者回写 phase */
  onPhaseChange?: (phase: number) => void;
  /** 轮播到最后一个阶段后是否回到第一个 */
  loop?: boolean;
  /** 进入完成态：停止计时与轮播，显示完成文案 */
  done?: boolean;
  /** 思考耗时（秒）；省略时从组件挂载起计时，直到 done 为止 */
  elapsedSeconds?: number;
  size?: ThinkingLoaderSize;
  variant?: ThinkingLoaderVariant;
  /** 是否显示前置旋转/完成图标；minimal 形态默认 false，其余形态默认 true */
  showIcon?: boolean;
  surface?: ThinkingLoaderSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<ThinkingLoaderLabels>;
}
