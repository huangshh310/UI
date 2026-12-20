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

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiLoadingStateLabels {
  /** 未传 label 与 steps 时的默认动词文案 */
  defaultLabel: string;
  /** 耗时文本格式化 */
  elapsed: (seconds: number) => string;
}

export interface AiLoadingStateProps extends Omit<ComponentProps<"output">, "children"> {
  /** 光学点阵编排模式，默认 "drive" */
  pattern?: AiLoadingPattern;
  /** 外观变体，默认 "inline" */
  variant?: AiLoadingVariant;
  /** 尺寸大小，默认 "md" */
  size?: AiLoadingSize;
  /** 状态动词文案，省略时取 labels.defaultLabel */
  label?: string;
  /** 可选阶段说明副文案（例如「正在检索 12 份文档」） */
  detail?: string;
  /** 可选多阶段轮播动词列表；传入时自动按节奏平滑切换 */
  steps?: readonly string[];
  /** 受控的当前阶段索引（配合 steps 使用） */
  step?: number;
  /** 非受控的初始阶段索引（配合 steps 使用），默认 0 */
  defaultStep?: number;
  /** 阶段索引推进时触发 */
  onStepChange?: (step: number) => void;
  /** 阶段自动轮播间隔（毫秒），默认 2400 */
  stepInterval?: number;
  /** 是否展示实时耗时计时器，默认 true */
  showElapsed?: boolean;
  /** 受控耗时秒数；省略时自动从 0.0s 实时递增 */
  elapsedSeconds?: number;
  /** 覆盖耗时数字格式化，优先于 labels.elapsed */
  formatElapsed?: (seconds: number) => string;
  /** 暂停动画与计时，默认 false */
  paused?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiLoadingStateLabels>;
}
