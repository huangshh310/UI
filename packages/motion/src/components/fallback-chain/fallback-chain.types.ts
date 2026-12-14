/**
 * FallbackChain 的公开类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

/** 单个模型在一次请求中的状态。 */
export type FallbackAttemptStatus = "waiting" | "trying" | "failed" | "answered" | "skipped";

/** 详情卡片中的一行附加信息。 */
export interface FallbackDetail {
  label: string;
  value: ReactNode;
}

/** 请求或响应端点的信息，用于节点与详情卡片。 */
export interface ChainEnd {
  name: string;
  logo?: ReactNode;
  text?: ReactNode;
  details?: readonly FallbackDetail[];
}

/** 按回退顺序排列的一个模型尝试。 */
export interface FallbackAttempt {
  id: string;
  model: string;
  provider?: string;
  providerLogo?: ReactNode;
  region?: string;
  logo?: ReactNode;
  status: FallbackAttemptStatus;
  /** 与 now 同一时钟的毫秒时间戳，用于运行中耗时。 */
  startedAt?: number;
  /** 已结束尝试的毫秒耗时。 */
  duration?: number;
  /** 该模型允许的最长毫秒耗时。 */
  timeout?: number;
  /** 本次尝试的花费（美元）。 */
  cost?: number;
  /** 失败原因，例如“Rate limited · 429”。 */
  reason?: string;
  /** 状态后的简短备注，例如回答的 token 数。 */
  note?: string;
  /** 详情卡片中的额外行。 */
  details?: readonly FallbackDetail[];
}

export interface FallbackChainProps extends Omit<ComponentProps<"div">, "children" | "title"> {
  /** 按尝试顺序排列的模型。 */
  attempts: readonly FallbackAttempt[];
  /** 图表左上方的请求标题。 */
  title?: string;
  /** 请求节点上的路由名，例如 openrouter/auto。 */
  route?: string;
  request?: ChainEnd;
  response?: ChainEnd;
  /** 受控时钟，用于运行中计时；省略时跟随真实时间。 */
  now?: number;
  /** 所有模型失败后显示重试按钮，点击时调用。 */
  onRetry?: () => void;
}
