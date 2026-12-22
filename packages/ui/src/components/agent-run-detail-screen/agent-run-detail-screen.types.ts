/**
 * AgentRunDetailScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 单次智能体运行整体状态 */
export type AgentRunDetailStatus = "running" | "succeeded" | "partial_failed" | "failed";

/** 步进时间轴上的步骤语义类型 */
export type AgentRunSpanKind = "thinking" | "tool_call" | "sub_agent" | "failure";

/** 时间轴类型筛选值 */
export type AgentRunSpanFilter = "all" | AgentRunSpanKind;

/** 单个步骤横条（Span）记录 */
export interface AgentRunSpan {
  id: string;
  name: string;
  kind: AgentRunSpanKind;
  startMs: number;
  durationMs: number;
  depth?: number;
  actorName?: string;
  tokens?: number;
  costUsd?: number;
  inputPayload: string;
  outputPayload: string;
  errorMessage?: string;
}

/** 顶部指标汇总数据 */
export interface AgentRunDetailSummary {
  totalDurationMs: number;
  totalCostUsd: number;
  totalTokens: number;
  inputTokens?: number;
  outputTokens?: number;
  status: AgentRunDetailStatus;
}

/** AgentRunDetailScreen 数据模型 */
export interface AgentRunDetailData {
  runId: string;
  title: string;
  subtitle?: string;
  agentName?: string;
  modelName?: string;
  startedAtLabel?: string;
  summary: AgentRunDetailSummary;
  spans: readonly AgentRunSpan[];
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentRunDetailLabels extends DataStateLabels {
  defaultTitle: string;
  summaryRegionLabel: string;
  waterfallRegionLabel: string;
  inspectorRegionLabel: string;
  totalDurationLabel: string;
  totalCostLabel: string;
  totalTokensLabel: string;
  runStatusLabel: string;
  tokensBreakdown: (input: string, output: string) => string;
  statusRunning: string;
  statusSucceeded: string;
  statusPartialFailed: string;
  statusFailed: string;
  filterLegend: string;
  filterAll: string;
  kindThinking: string;
  kindToolCall: string;
  kindSubAgent: string;
  kindFailure: string;
  timelineHeaderSpan: string;
  timelineHeaderTrack: string;
  timelineHeaderDuration: string;
  emptySpansHint: string;
  inspectorHeading: string;
  inspectorEmptyHint: string;
  inspectorStartOffsetLabel: string;
  inspectorDurationLabel: string;
  inspectorTokensLabel: string;
  inspectorCostLabel: string;
  inspectorErrorHeading: string;
  inspectorInputHeading: string;
  inspectorOutputHeading: string;
  retrySpanAction: string;
  retriedSpanTag: string;
  distributionChartLabel: string;
}

export interface AgentRunDetailScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控步骤类型筛选 */
  kindFilter?: AgentRunSpanFilter;
  /** 非受控初始步骤类型筛选 */
  defaultKindFilter?: AgentRunSpanFilter;
  /** 切换步骤类型筛选时触发 */
  onKindFilterChange?: (filter: AgentRunSpanFilter) => void;
  /** 受控当前选中的步骤 ID */
  selectedSpanId?: string;
  /** 非受控初始选中的步骤 ID */
  defaultSelectedSpanId?: string;
  /** 点击任意步骤横条选中查看检查器时触发 */
  onSelectSpan?: (span: AgentRunSpan) => void;
  /** 点击步骤检查器重试按钮时触发 */
  onRetrySpan?: (span: AgentRunSpan) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentRunDetailLabels>;
}

export type AgentRunDetailScreenProps<TSource = AgentRunDetailData> =
  AgentRunDetailScreenBaseProps & DataSourceProps<AgentRunDetailData, TSource>;
