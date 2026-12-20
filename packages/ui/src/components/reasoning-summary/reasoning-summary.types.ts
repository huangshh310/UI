import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";
import type { ComponentProps, ReactNode } from "react";

export type ReasoningSummarySurface = "clean" | "classic";
export type ReasonModelEffort = "low" | "medium" | "high" | "max";
export type ReasoningMetricMode = "time" | "tokens" | "cost";

export interface ReasonKindConfig {
  label: string;
  color: string;
  icon?: ReactNode;
}

export interface ReasonStep {
  id: string;
  kind: string;
  label?: string;
  ms?: number;
  running?: boolean;
  model?: string;
  detail?: string;
  tokens?: number;
  cost?: number;
  confidence?: number;
}

export interface ReasonModel {
  id: string;
  name: string;
  effort?: ReasonModelEffort;
  role?: string;
  provider?: string;
  icon?: ReactNode;
  tokens?: { input?: number; output?: number; cached?: number };
  cost?: number;
  note?: string;
}

export interface ReasonSource {
  id?: string;
  name: string;
  detail?: string;
  href?: string;
  icon?: ReactNode;
}

export interface ReasonAgent {
  id: string;
  color?: string;
}

/** 组件数据模型：一次回答的推理步骤、参与模型与引用来源 */
export interface ReasoningSummaryData {
  /** 推理步骤；为空时进入空态 */
  steps: readonly ReasonStep[];
  /** 参与推理的模型，提供时渲染模型手风琴 */
  models?: readonly ReasonModel[];
  /** 引用来源明细 */
  sources?: readonly ReasonSource[];
  /** 引用来源总数（可大于 sources 明细数） */
  sourceCount?: number;
}

/** formatValue 的数值类别 */
export type ReasoningValueKind = "duration" | "tokens" | "cost" | "count";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ReasoningSummaryLabels extends DataStateLabels {
  running: string;
  elapsed: string;
  metricGroup: string;
  metricTime: string;
  metricTokens: string;
  metricCost: string;
  /** Token 数值后缀（长格式） */
  tokensUnit: string;
  /** Token 数值后缀（短格式） */
  tokensShortUnit: string;
  copy: string;
  copied: string;
  /** 分段条无阶段数据时的无障碍名称 */
  barFallback: string;
  kindsGroup: string;
  stepsList: string;
  sourcesList: string;
  sourcesSummary: (count: string) => string;
  stepsSummary: (count: number) => string;
  expandSteps: string;
  moreSources: (count: number) => string;
  modelSteps: (count: number) => string;
  modelCached: (pct: number) => string;
  /** 模型未提供 role 时的角色名 */
  defaultRole: string;
  effort: (effort: ReasonModelEffort | undefined) => string;
  /** 推理完成时的读屏播报 */
  done: (duration: string, steps: number) => string;
  markdownTitle: (duration: string, steps: number) => string;
  markdownModels: string;
  markdownSteps: string;
  markdownSources: string;
}

export interface ReasoningSummaryBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  /** 是否仍在推理（流式中）；任一步骤 running 时同样视为推理中 */
  running?: boolean;
  /** 推理中预估总耗时（毫秒），用于分段条剩余占位 */
  estimate?: number;
  /** 覆盖或扩展阶段类型的名称、颜色与图标 */
  kinds?: Record<string, ReasonKindConfig>;
  agent?: ReasonAgent;
  /** 初始展开推理步骤面板 */
  defaultOpen?: boolean;
  surface?: ReasoningSummarySurface;
  showMetrics?: boolean;
  /** 可切换的度量维度；多于一项时渲染切换组 */
  metricModes?: readonly ReasoningMetricMode[];
  /** 受控的当前度量维度 */
  metricMode?: ReasoningMetricMode;
  /** 非受控的初始度量维度 */
  defaultMetricMode?: ReasoningMetricMode;
  onMetricModeChange?: (mode: ReasoningMetricMode) => void;
  /** 渲染复制按钮：把 Markdown 摘要写入剪贴板 */
  copyable?: boolean;
  /** 复制摘要时回传 Markdown */
  onCopySummary?: (markdown: string) => void;
  /** 覆盖时长、Token、费用与计数的展示格式 */
  formatValue?: (value: number, kind: ReasoningValueKind) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ReasoningSummaryLabels>;
}

export type ReasoningSummaryProps<TSource = ReasoningSummaryData> = ReasoningSummaryBaseProps &
  DataSourceProps<ReasoningSummaryData, TSource>;
