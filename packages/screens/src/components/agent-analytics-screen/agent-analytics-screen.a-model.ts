import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentAnalyticsModelItem,
  AgentAnalyticsModelSortKey,
  AgentAnalyticsScreenBaseProps,
  AgentAnalyticsScreenData,
  AgentAnalyticsScreenLabels,
  AgentAnalyticsSeriesTone,
  AgentAnalyticsSortDirection,
  AgentAnalyticsTrendBucket,
} from "./agent-analytics-screen.types.js";

export const AGENT_ANALYTICS_CHART_W = 640;
export const AGENT_ANALYTICS_CHART_H = 224;
export const AGENT_ANALYTICS_PAD_L = 56;
export const AGENT_ANALYTICS_PAD_R = 20;
const AGENT_ANALYTICS_PAD_T = 18;
const AGENT_ANALYTICS_PAD_B = 32;

const ANALYTICS_TONE_CYCLE: readonly AgentAnalyticsSeriesTone[] = [
  "primary",
  "success",
  "warning",
  "info",
  "destructive",
];

export const DEFAULT_AGENT_ANALYTICS_LABELS: AgentAnalyticsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "模型用量与成本分析",
  defaultSubtitle: "追踪各智能体模型的调用规模、Token 消耗趋势、成功率与周期费用构成。",
  periodFilterLabel: "统计周期",
  kpiSectionLabel: "模型用量核心指标",
  totalRunsLabel: "总运行次数",
  successRateLabel: "平均成功率",
  totalTokensLabel: "Token 总消耗",
  estimatedCostLabel: "估算总成本",
  trendHeading: "多模型 Token 消耗趋势",
  trendSubtitle: "点击模型图例高亮曲线并筛选下方明细表，再次点击恢复全部模型",
  trendChartAriaLabel: "多模型 Token 消耗趋势多折线图",
  allModelsAction: "全部模型",
  focusedBucketPrefix: "当前时段",
  legendAriaLabel: "模型曲线筛选图例",
  tableHeading: "模型用量明细",
  tableFilteredBadge: (modelName) => `已筛选：${modelName}`,
  tableCountSummary: (count) => `共 ${count} 个模型`,
  tableEmptyHint: "暂无模型用量记录。",
  colModel: "模型名称",
  colShare: "调用占比",
  colTokens: "Token 数",
  colCost: "估算费用",
  colLastRun: "最近运行时间",
  callsCountLabel: (count) => `${count} 次调用`,
  selectModelAriaLabel: (name) => `选中模型「${name}」`,
  toggleSeriesAriaLabel: (name) => `高亮或筛选模型「${name}」曲线`,
};

export const isAgentAnalyticsDataEmpty = (data?: AgentAnalyticsScreenData): boolean => {
  if (!data) return true;
  return (
    data.models.length === 0 &&
    data.trend.length === 0 &&
    data.summary.totalRuns === 0 &&
    data.summary.totalTokens === 0
  );
};

export const resolveAgentAnalyticsTone = (
  tone: AgentAnalyticsSeriesTone | undefined,
  index: number,
): AgentAnalyticsSeriesTone =>
  tone ?? ANALYTICS_TONE_CYCLE[index % ANALYTICS_TONE_CYCLE.length] ?? "primary";

export const resolveAgentAnalyticsStrokeVar = (tone: AgentAnalyticsSeriesTone): string => {
  const vars: Record<AgentAnalyticsSeriesTone, string> = {
    primary: "var(--ui-primary)",
    success: "var(--ui-success)",
    warning: "var(--ui-warning)",
    destructive: "var(--ui-destructive)",
    info: "var(--ui-info)",
  };
  return vars[tone];
};

export const formatAgentAnalyticsTokens = (
  value: number,
  formatter?: (val: number) => string,
): string => {
  if (formatter) return formatter(value);
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return new Intl.NumberFormat().format(Math.round(value));
};

export const formatAgentAnalyticsCount = (
  value: number,
  formatter?: (val: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value)));

export const formatAgentAnalyticsCost = (costUsd: number): string => `$${costUsd.toFixed(2)}`;

export const formatAgentAnalyticsDelta = (delta: number): string =>
  delta > 0 ? `+${delta.toFixed(1)}%` : `${delta.toFixed(1)}%`;

export const resolveAgentAnalyticsDirection = (delta: number): "up" | "down" | "flat" => {
  if (delta > 0) return "up";
  if (delta < 0) return "down";
  return "flat";
};

export const readBucketModelTokens = (
  bucket: AgentAnalyticsTrendBucket,
  modelId: string,
): number => {
  if (!Object.hasOwn(bucket.tokensByModel, modelId)) return 0;
  return bucket.tokensByModel[modelId] ?? 0;
};

export const filterAndSortAgentModels = (
  models: readonly AgentAnalyticsModelItem[],
  activeModelId: string | null,
  sortKey: AgentAnalyticsModelSortKey,
  sortDirection: AgentAnalyticsSortDirection,
): readonly AgentAnalyticsModelItem[] => {
  const scoped = activeModelId ? models.filter((item) => item.id === activeModelId) : [...models];
  const factor = sortDirection === "asc" ? 1 : -1;
  const sorted = [...scoped];
  sorted.sort((a, b) => {
    if (sortKey === "lastRunAt") return a.lastRunAt.localeCompare(b.lastRunAt) * factor;
    return (a[sortKey] - b[sortKey]) * factor;
  });
  return sorted;
};

export interface AgentAnalyticsSeriesGeometry {
  modelId: string;
  modelName: string;
  tone: AgentAnalyticsSeriesTone;
  stroke: string;
  path: string;
  points: readonly { bucketId: string; x: number; y: number; tokens: number }[];
}

export interface AgentAnalyticsChartGeometry {
  series: readonly AgentAnalyticsSeriesGeometry[];
  ticks: readonly { value: number; y: number }[];
  xLabels: readonly { id: string; label: string; x: number }[];
}

const buildAgentAnalyticsLinePath = (points: readonly { x: number; y: number }[]): string =>
  points
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

export const computeAgentAnalyticsChart = (
  buckets: readonly AgentAnalyticsTrendBucket[],
  models: readonly AgentAnalyticsModelItem[],
): AgentAnalyticsChartGeometry => {
  const allValues: number[] = [];
  for (const bucket of buckets) {
    for (const model of models) {
      allValues.push(readBucketModelTokens(bucket, model.id));
    }
  }
  const maxVal = allValues.length > 0 ? Math.max(...allValues) : 1000;
  const high = Math.max(100, Math.ceil(maxVal * 1.15));
  const innerW = AGENT_ANALYTICS_CHART_W - AGENT_ANALYTICS_PAD_L - AGENT_ANALYTICS_PAD_R;
  const innerH = AGENT_ANALYTICS_CHART_H - AGENT_ANALYTICS_PAD_T - AGENT_ANALYTICS_PAD_B;
  const toY = (val: number) => AGENT_ANALYTICS_PAD_T + innerH - (val / high) * innerH;
  const toX = (idx: number) =>
    buckets.length <= 1
      ? AGENT_ANALYTICS_PAD_L + innerW / 2
      : AGENT_ANALYTICS_PAD_L + (idx / (buckets.length - 1)) * innerW;

  const series: AgentAnalyticsSeriesGeometry[] = models.map((model, index) => {
    const tone = resolveAgentAnalyticsTone(model.tone, index);
    const points = buckets.map((bucket, idx) => {
      const tokens = readBucketModelTokens(bucket, model.id);
      return { bucketId: bucket.id, x: toX(idx), y: toY(tokens), tokens };
    });
    return {
      modelId: model.id,
      modelName: model.name,
      tone,
      stroke: resolveAgentAnalyticsStrokeVar(tone),
      path: buildAgentAnalyticsLinePath(points),
      points,
    };
  });

  const ticks = [0, 0.5, 1].map((ratio) => {
    const value = high * ratio;
    return { value, y: toY(value) };
  });
  const xLabels = buckets.map((bucket, idx) => ({
    id: bucket.id,
    label: bucket.label,
    x: toX(idx),
  }));

  return { series, ticks, xLabels };
};

export const useAgentAnalyticsControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripAgentAnalyticsProps = (
  props: AgentAnalyticsScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    period: _pd,
    defaultPeriod: _dpd,
    activeModelId: _ami,
    defaultActiveModelId: _dami,
    selectedModelId: _smi,
    defaultSelectedModelId: _dsmi,
    sortKey: _sk,
    defaultSortKey: _dsk,
    sortDirection: _sdir,
    defaultSortDirection: _dsdir,
    onPeriodChange: _opc,
    onToggleModelFilter: _otmf,
    onSelectModel: _osm,
    onSortChange: _osc,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
