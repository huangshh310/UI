/**
 * AgentStepInspectorScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 单步整体运行状态 */
export type AgentStepStatus = "running" | "completed" | "partial_failed" | "failed";

/** 逐条数据处理结果状态 */
export type AgentStepItemStatus = "passed" | "failed";

/** 逐条处理列表过滤条件 */
export type AgentStepItemFilter = "all" | "passed" | "failed";

/** 输入/输出结构化摘要键值项 */
export interface AgentStepFieldEntry {
  key: string;
  value: string;
}

/** 异常条目的「追问原因」诊断说明 */
export interface AgentStepWhyExplanation {
  summary: string;
  rootCause: string;
  evidence: readonly string[];
  suggestedFix: string;
}

/** 单步处理中的逐条数据转换记录 */
export interface AgentStepItem {
  id: string;
  label: string;
  status: AgentStepItemStatus;
  durationMs: number;
  inputPreview: string;
  transformedOutput: string;
  errorCode?: string;
  errorReason?: string;
  whyExplanation?: AgentStepWhyExplanation;
}

/** 输入数据或最终输出数据载荷 */
export interface AgentStepPayload {
  title: string;
  format: string;
  recordCount: number;
  tokens?: number;
  summaryFields: readonly AgentStepFieldEntry[];
  rawPreview: string;
}

/** AgentStepInspectorScreen 数据模型 */
export interface AgentStepInspectorData {
  runId?: string;
  stepId?: string;
  stepName: string;
  description?: string;
  model: string;
  status: AgentStepStatus;
  durationMs: number;
  successRate?: number;
  input: AgentStepPayload;
  items: readonly AgentStepItem[];
  output: AgentStepPayload;
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentStepInspectorLabels extends DataStateLabels {
  inputRegionLabel: string;
  itemsRegionLabel: string;
  outputRegionLabel: string;
  inputHeading: string;
  itemsHeading: string;
  outputHeading: string;
  modelMetricLabel: string;
  durationMetricLabel: string;
  successRateMetricLabel: string;
  recordsSummary: (passed: string, total: string) => string;
  durationLabel: (ms: string) => string;
  tokensLabel: (tokens: string) => string;
  recordCountLabel: (count: string) => string;
  statusRunning: string;
  statusCompleted: string;
  statusPartialFailed: string;
  statusFailed: string;
  itemPassed: string;
  itemFailed: string;
  itemRetried: string;
  filterLegend: string;
  filterAll: string;
  filterPassed: string;
  filterFailed: string;
  emptyItemsHint: string;
  inputSnippetLabel: string;
  transformedOutputLabel: string;
  errorReasonLabel: string;
  askWhyAction: string;
  hideWhyAction: string;
  rerunItemAction: string;
  rerunDoneLabel: string;
  whyPanelTitle: string;
  whyRootCauseLabel: string;
  whyEvidenceLabel: string;
  whySuggestedFixLabel: string;
  defaultWhySummary: string;
  defaultWhyFix: string;
  rawPreviewHeading: string;
}

export interface AgentStepInspectorScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控逐条处理过滤条件 */
  itemFilter?: AgentStepItemFilter;
  /** 非受控初始过滤条件 */
  defaultItemFilter?: AgentStepItemFilter;
  /** 切换过滤条件时触发 */
  onItemFilterChange?: (filter: AgentStepItemFilter) => void;
  /** 受控当前展开「追问原因」展板的条目 ID */
  activeWhyItemId?: string | null;
  /** 非受控初始展开「追问原因」展板的条目 ID */
  defaultActiveWhyItemId?: string | null;
  /** 展开或收起「追问原因」展板时触发 */
  onActiveWhyItemChange?: (itemId: string | null) => void;
  /** 点击异常条目「追问原因」按钮时触发 */
  onAskWhy?: (item: AgentStepItem) => void;
  /** 点击异常条目「单条重跑修复」按钮时触发 */
  onRerunItem?: (item: AgentStepItem) => void;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentStepInspectorLabels>;
}

export type AgentStepInspectorScreenProps<TSource = AgentStepInspectorData> =
  AgentStepInspectorScreenBaseProps & DataSourceProps<AgentStepInspectorData, TSource>;
