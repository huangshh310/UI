/**
 * FallbackChain 的公开类型定义。
 */
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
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
  /** 本次尝试的花费。 */
  cost?: number;
  /** 失败原因，例如“限流 · 429”。 */
  reason?: string;
  /** 状态后的简短备注，例如回答的 token 数。 */
  note?: string;
  /** 详情卡片中的额外行。 */
  details?: readonly FallbackDetail[];
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换。 */
export interface FallbackChainData {
  /** 按尝试顺序排列的模型。 */
  attempts: readonly FallbackAttempt[];
  /** 请求节点上的路由名，例如 openrouter/auto。 */
  route?: string;
  request?: ChainEnd;
  response?: ChainEnd;
}

/** 组件内部生成的全部文案；含变量的文案为函数。 */
export interface FallbackChainLabels extends DataStateLabels {
  request: string;
  response: string;
  modelsListAria: string;
  timeAria: string;
  costAria: string;
  retryAll: string;
  attemptProgress: (current: number, total: number) => string;
  summaryEmpty: string;
  summaryWaiting: string;
  summaryAnswered: string;
  summaryFailed: string;
  summarySkipped: string;
  statusWaiting: string;
  statusUpNext: string;
  statusTrying: string;
  statusFailed: string;
  statusAnswered: string;
  statusAnsweredWithNote: (note: string) => string;
  statusSkipped: string;
  badgeWaiting: string;
  badgeTrying: string;
  badgeFailed: string;
  badgeAnswered: string;
  badgeSkipped: string;
  responsePending: string;
  responseDelivered: string;
  responseFailed: string;
  responseReady: string;
  responseWaitingSub: string;
  responseFailedSub: string;
  responseWaitingDesc: string;
  responseFailedDesc: string;
  responseFromModel: (model: string) => string;
  triedOfTotal: (tried: number, total: number) => string;
  fieldModel: string;
  fieldTime: string;
  fieldCost: string;
  fieldWhy: string;
  fieldTriedSoFar: string;
  fieldTotalTime: string;
  fieldTotalCost: string;
  fieldAttempts: string;
  fieldOutput: string;
  timeUpTo: (timeout: string) => string;
  timeElapsedOf: (elapsed: string, timeout: string) => string;
}

export interface FallbackChainBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 图表左上方的请求标题。 */
  title?: ReactNode;
  /** 受控时钟，用于运行中计时；省略时跟随真实时间。 */
  now?: number;
  /** 覆盖耗时格式化（毫秒 -> 字符串）。 */
  formatDuration?: (ms: number) => string;
  /** 覆盖费用数值格式化。 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案。 */
  labels?: Partial<FallbackChainLabels>;
}

export type FallbackChainProps<TSource = FallbackChainData> = FallbackChainBaseProps &
  DataSourceProps<FallbackChainData, TSource>;
