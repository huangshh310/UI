import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ToolCallsNetworkSurface = "clean" | "classic";

export type NetworkCallKind = "llm" | "tool";

export type NetworkCallStatus = "queued" | "running" | "done" | "failed";

export interface NetworkCallPhases {
  queued?: number;
  waiting?: number;
}

export interface NetworkCallRetry {
  start: number;
  duration: number;
  code?: string;
  error?: string;
}

export interface NetworkCall {
  id: string;
  name: string;
  detail?: string;
  kind: NetworkCallKind;
  status: NetworkCallStatus;
  agent: string;
  start: number;
  end?: number;
  phases?: NetworkCallPhases;
  tokensIn?: number;
  tokensOut?: number;
  bytes?: number;
  code?: string;
  request?: unknown;
  response?: unknown;
  error?: string;
  retries?: readonly NetworkCallRetry[];
}

export interface NetworkAgent {
  id: string;
  name: string;
  color?: string;
}

/** 组件数据模型：调用记录与参与的智能体 */
export interface ToolCallsNetworkData {
  calls: readonly NetworkCall[];
  /** 智能体元数据，按 NetworkCall.agent 关联 */
  agents?: readonly NetworkAgent[];
}

/** 调用类型筛选 */
export type NetworkFilterKey = "all" | "llm" | "tool" | "errors" | "retries";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ToolCallsNetworkLabels extends DataStateLabels {
  live: string;
  filterLegend: string;
  filterAll: string;
  filterLlm: string;
  filterTool: string;
  filterErrors: string;
  filterRetries: string;
  searchLabel: string;
  searchPlaceholder: string;
  columnName: string;
  columnSize: string;
  columnDuration: string;
  columnWaterfall: string;
  listLabel: string;
  noMatch: string;
  callCount: (count: number) => string;
  failedCount: (count: number) => string;
  tokens: (value: string) => string;
  totalSpan: (value: string) => string;
  kindLlm: string;
  kindTool: string;
  statusQueued: string;
  statusRunning: string;
  statusDone: string;
  statusFailed: string;
  closeDetail: string;
  tabRequest: string;
  tabResponse: string;
  tabTiming: string;
  tabRetries: (count: number) => string;
  copyPayload: string;
  noPayload: string;
  phaseQueued: string;
  phaseWaiting: string;
  totalDuration: string;
  noRetries: string;
  retryAttempt: (index: number, code?: string, error?: string) => string;
  /** 失败调用详情中的重新发起按钮 */
  retryCall: string;
}

export interface ToolCallsNetworkBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 当前时间基准（ms），用于计算运行中调用的耗时；省略时取所有调用的最晚结束时间 */
  now?: number;
  /** 显示实时徽标 */
  live?: boolean;
  /** 受控的详情抽屉调用 id；null 表示关闭 */
  openId?: string | null;
  /** 非受控的初始详情调用 id */
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null) => void;
  /** 受控的类型筛选 */
  filter?: NetworkFilterKey;
  /** 非受控的初始类型筛选 */
  defaultFilter?: NetworkFilterKey;
  onFilterChange?: (filter: NetworkFilterKey) => void;
  /** 顶部标题，提供时渲染标题栏 */
  title?: ReactNode;
  surface?: ToolCallsNetworkSurface;
  /** 提供时失败调用的详情抽屉渲染「重新发起」按钮，回调该调用 */
  onRetryCall?: (call: NetworkCall) => void;
  /** 覆盖耗时格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ToolCallsNetworkLabels>;
}

export type ToolCallsNetworkProps<TSource = ToolCallsNetworkData> = ToolCallsNetworkBaseProps &
  DataSourceProps<ToolCallsNetworkData, TSource>;
