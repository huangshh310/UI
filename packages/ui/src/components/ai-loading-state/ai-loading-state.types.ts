/**
 * AiLoadingState 的类型定义。
 */
import type { ComponentProps } from "react";

/** 3×3 光学点阵加载器的 4 种韵律编排 */
export type AiLoadingPattern = "drive" | "dots" | "orbit" | "surfer";

/** 展示形态：inline 无框内联、pill 精密胶囊、card 上下文状态卡 */
export type AiLoadingVariant = "inline" | "pill" | "card";

/** 尺寸阶梯 */
export type AiLoadingSize = "sm" | "md" | "lg";

export interface AiLoadingStateProps extends Omit<ComponentProps<"output">, "children"> {
  /** 光学点阵编排模式，默认 "drive" */
  pattern?: AiLoadingPattern;
  /** 外观变体，默认 "inline" */
  variant?: AiLoadingVariant;
  /** 尺寸大小，默认 "md" */
  size?: AiLoadingSize;
  /** 状态动词文案，默认 "思考中" */
  label?: string;
  /** 可选阶段说明副文案（例如「正在检索 12 份文档」） */
  detail?: string;
  /** 可选多阶段轮播动词列表；传入时自动按节奏平滑切换 */
  steps?: string[];
  /** 是否展示实时耗时计时器，默认 true */
  showElapsed?: boolean;
  /** 受控耗时秒数；省略时自动从 0.0s 实时递增 */
  elapsedSeconds?: number;
  /** 暂停动画与计时，默认 false */
  paused?: boolean;
}
