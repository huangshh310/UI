import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type FlameMetric = "time" | "tokens" | "cost";
/** 调用类型 */
export type FlameKind = "agent" | "llm" | "tool";
/** 调用状态 */
export type FlameStatus = "running" | "done" | "failed";
export interface FlameNode {
  id: string;
  name: string;
  kind: FlameKind;
  start: number;
  end?: number | undefined;
  status?: FlameStatus;
  tokens?: number;
  cost?: number;
  model?: string;
  tool?: string;
  detail?: string;
  error?: string;
  icon?: ReactNode;
  color?: string;
  children?: readonly FlameNode[];
}
/** 组件数据模型：调用树的根节点 */
export type AgentFlameGraphData = FlameNode;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentFlameGraphLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  /** 路径首段（根调用）名称 */
  root: string;
  metrics: Record<FlameMetric, string>;
  kinds: Record<FlameKind, string>;
  states: Record<FlameStatus, string>;
  /** 带单位的 Token 数 */
  tokens: (formatted: string) => string;
  live: string;
  metricGroup: string;
  path: string;
  search: string;
  searchPlaceholder: string;
  clearSearch: string;
  zoomHint: string;
  /** 搜索结果摘要 */
  matches: (count: number, metric: string, share: number) => string;
  callStack: string;
  noUsage: string;
  totalTime: string;
  selfTime: string;
  cost: string;
  retry: string;
  /** 重试按钮旁的快捷键提示前缀 */
  retryShortcut: string;
}

export interface AgentFlameGraphBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 标题；省略时使用 labels.title */
  title?: ReactNode;
  now?: number;
  startedAt?: number;
  metric?: FlameMetric;
  defaultMetric?: FlameMetric;
  onMetricChange?: (metric: FlameMetric) => void;
  zoomId?: string | null;
  defaultZoomId?: string | null;
  onZoomChange?: (id: string | null) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** 提供时失败调用显示重试按钮并响应 R 键 */
  onRetryNode?: (node: FlameNode) => void;
  /** 覆盖耗时、Token 与费用的展示格式 */
  formatValue?: (value: number, metric: FlameMetric) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentFlameGraphLabels>;
}

export type AgentFlameGraphProps<TSource = AgentFlameGraphData> = AgentFlameGraphBaseProps &
  DataSourceProps<AgentFlameGraphData, TSource>;
