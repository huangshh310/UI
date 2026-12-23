// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  Coins,
  Cpu,
  Gauge,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentAnalyticsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[680px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentAnalyticsDeltaVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none tabular-nums",
  {
    variants: {
      direction: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { direction: "flat" },
  },
);

export const agentAnalyticsLegendBtnVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      state: {
        active: "bg-secondary text-foreground shadow-[0_0_0_0.5px_var(--ui-ring)]",
        normal:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        dimmed:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { state: "normal" },
  },
);

export const agentAnalyticsToneDotVariants = cva("inline-block size-2 shrink-0 rounded-full", {
  variants: {
    tone: {
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
      info: "bg-info",
    },
  },
  defaultVariants: { tone: "primary" },
});

export const agentAnalyticsBarFillVariants = cva(
  "block h-full rounded-full transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        primary: "bg-primary",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
        info: "bg-info",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const agentAnalyticsRowVariants = cva(
  "border-b border-border/50 transition-colors duration-(--ui-duration-fast) last:border-b-0 motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/60",
        false: "bg-card hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentAnalyticsTickBtnVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center rounded-lg border-0 px-2.5 font-mono text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentAnalyticsHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const agentAnalyticsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentAnalyticsCardClass =
  "box-border flex min-w-0 flex-col gap-3 rounded-xl bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentAnalyticsSelectClass =
  "box-border h-7 min-w-[116px] cursor-pointer rounded-lg border-0 bg-card px-2 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentAnalyticsGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export type AgentAnalyticsSeriesTone = "primary" | "success" | "warning" | "destructive" | "info";
export type AgentAnalyticsModelSortKey =
  "sharePercent" | "calls" | "tokens" | "costUsd" | "lastRunAt";
export type AgentAnalyticsSortDirection = "asc" | "desc";

export interface AgentAnalyticsPeriodOption {
  id: string;
  label: string;
}

export interface AgentAnalyticsSummary {
  totalRuns: number;
  runsDeltaPercent?: number;
  successRate: number;
  successRateDeltaPercent?: number;
  totalTokens: number;
  tokensDeltaPercent?: number;
  estimatedCostUsd: number;
  costDeltaPercent?: number;
}

export interface AgentAnalyticsTrendBucket {
  id: string;
  label: string;
  tokensByModel: Readonly<Record<string, number>>;
}

export interface AgentAnalyticsModelItem {
  id: string;
  name: string;
  tier?: string;
  tone?: AgentAnalyticsSeriesTone;
  calls: number;
  sharePercent: number;
  tokens: number;
  inputTokens?: number;
  outputTokens?: number;
  costUsd: number;
  successRate?: number;
  lastRunAt: string;
}

export interface AgentAnalyticsScreenData {
  title?: string;
  subtitle?: string;
  projectName?: string;
  periods?: readonly AgentAnalyticsPeriodOption[];
  defaultPeriod?: string;
  summary: AgentAnalyticsSummary;
  trend: readonly AgentAnalyticsTrendBucket[];
  models: readonly AgentAnalyticsModelItem[];
}

export interface AgentAnalyticsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  periodFilterLabel: string;
  kpiSectionLabel: string;
  totalRunsLabel: string;
  successRateLabel: string;
  totalTokensLabel: string;
  estimatedCostLabel: string;
  trendHeading: string;
  trendSubtitle: string;
  trendChartAriaLabel: string;
  allModelsAction: string;
  focusedBucketPrefix: string;
  legendAriaLabel: string;
  tableHeading: string;
  tableFilteredBadge: (modelName: string) => string;
  tableCountSummary: (count: string) => string;
  tableEmptyHint: string;
  colModel: string;
  colShare: string;
  colTokens: string;
  colCost: string;
  colLastRun: string;
  callsCountLabel: (count: string) => string;
  selectModelAriaLabel: (name: string) => string;
  toggleSeriesAriaLabel: (name: string) => string;
}

export interface AgentAnalyticsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  period?: string;
  defaultPeriod?: string;
  activeModelId?: string | null;
  defaultActiveModelId?: string | null;
  selectedModelId?: string;
  defaultSelectedModelId?: string;
  sortKey?: AgentAnalyticsModelSortKey;
  defaultSortKey?: AgentAnalyticsModelSortKey;
  sortDirection?: AgentAnalyticsSortDirection;
  defaultSortDirection?: AgentAnalyticsSortDirection;
  onPeriodChange?: (periodId: string) => void;
  onToggleModelFilter?: (model: AgentAnalyticsModelItem | null) => void;
  onSelectModel?: (model: AgentAnalyticsModelItem) => void;
  onSortChange?: (key: AgentAnalyticsModelSortKey, direction: AgentAnalyticsSortDirection) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentAnalyticsScreenLabels>;
}

export type AgentAnalyticsScreenProps<TSource = AgentAnalyticsScreenData> =
  AgentAnalyticsScreenBaseProps & DataSourceProps<AgentAnalyticsScreenData, TSource>;
const AGENT_ANALYTICS_CHART_W = 640;
const AGENT_ANALYTICS_CHART_H = 224;
const AGENT_ANALYTICS_PAD_L = 56;
const AGENT_ANALYTICS_PAD_R = 20;
const AGENT_ANALYTICS_PAD_T = 18;
const AGENT_ANALYTICS_PAD_B = 32;

const ANALYTICS_TONE_CYCLE: readonly AgentAnalyticsSeriesTone[] = [
  "primary",
  "success",
  "warning",
  "info",
  "destructive",
];

const DEFAULT_AGENT_ANALYTICS_LABELS: AgentAnalyticsScreenLabels = {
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

const isAgentAnalyticsDataEmpty = (data?: AgentAnalyticsScreenData): boolean => {
  if (!data) return true;
  return (
    data.models.length === 0 &&
    data.trend.length === 0 &&
    data.summary.totalRuns === 0 &&
    data.summary.totalTokens === 0
  );
};

const resolveAgentAnalyticsTone = (
  tone: AgentAnalyticsSeriesTone | undefined,
  index: number,
): AgentAnalyticsSeriesTone =>
  tone ?? ANALYTICS_TONE_CYCLE[index % ANALYTICS_TONE_CYCLE.length] ?? "primary";

const resolveAgentAnalyticsStrokeVar = (tone: AgentAnalyticsSeriesTone): string => {
  const vars: Record<AgentAnalyticsSeriesTone, string> = {
    primary: "var(--ui-primary)",
    success: "var(--ui-success)",
    warning: "var(--ui-warning)",
    destructive: "var(--ui-destructive)",
    info: "var(--ui-info)",
  };
  return vars[tone];
};

const formatAgentAnalyticsTokens = (value: number, formatter?: (val: number) => string): string => {
  if (formatter) return formatter(value);
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return new Intl.NumberFormat().format(Math.round(value));
};

const formatAgentAnalyticsCount = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value));

const formatAgentAnalyticsCost = (costUsd: number): string => `$${costUsd.toFixed(2)}`;

const formatAgentAnalyticsDelta = (delta: number): string =>
  delta > 0 ? `+${delta.toFixed(1)}%` : `${delta.toFixed(1)}%`;

const resolveAgentAnalyticsDirection = (delta: number): "up" | "down" | "flat" => {
  if (delta > 0) return "up";
  if (delta < 0) return "down";
  return "flat";
};

const readBucketModelTokens = (bucket: AgentAnalyticsTrendBucket, modelId: string): number => {
  if (!Object.hasOwn(bucket.tokensByModel, modelId)) return 0;
  return bucket.tokensByModel[modelId] ?? 0;
};

const filterAndSortAgentModels = (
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

interface AgentAnalyticsSeriesGeometry {
  modelId: string;
  modelName: string;
  tone: AgentAnalyticsSeriesTone;
  stroke: string;
  path: string;
  points: readonly { bucketId: string; x: number; y: number; tokens: number }[];
}

interface AgentAnalyticsChartGeometry {
  series: readonly AgentAnalyticsSeriesGeometry[];
  ticks: readonly { value: number; y: number }[];
  xLabels: readonly { id: string; label: string; x: number }[];
}

const buildAgentAnalyticsLinePath = (points: readonly { x: number; y: number }[]): string =>
  points
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

const computeAgentAnalyticsChart = (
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

const useAgentAnalyticsControlledState = <T,>(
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

const stripAgentAnalyticsProps = (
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
const AgentAnalyticsPeriodPicker = ({
  periods,
  selectedPeriod,
  label,
  onPeriodChange,
}: {
  periods: readonly AgentAnalyticsPeriodOption[];
  selectedPeriod: string;
  label: string;
  onPeriodChange: (periodId: string) => void;
}) => {
  const selectId = useId();
  if (periods.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5">
      <label
        htmlFor={selectId}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
      >
        <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </label>
      <select
        id={selectId}
        value={selectedPeriod}
        onChange={(event) => onPeriodChange(event.target.value)}
        className={agentAnalyticsSelectClass}
      >
        {periods.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const AgentAnalyticsMetricCard = ({
  label,
  valueText,
  delta,
  icon,
}: {
  label: string;
  valueText: string;
  delta?: number;
  icon: ReactNode;
}) => {
  const direction = delta !== undefined ? resolveAgentAnalyticsDirection(delta) : null;
  return (
    <article
      data-slot="agent-analytics-kpi"
      className="box-border flex min-w-0 flex-col gap-2 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
          {icon}
          <span className="truncate">{label}</span>
        </span>
        {delta !== undefined && direction && (
          <span className={agentAnalyticsDeltaVariants({ direction })}>
            {direction === "up" && <TrendingUp className="size-3" aria-hidden="true" />}
            {direction === "down" && <TrendingDown className="size-3" aria-hidden="true" />}
            {formatAgentAnalyticsDelta(delta)}
          </span>
        )}
      </div>
      <span className="font-mono text-xl font-semibold tracking-tight text-foreground tabular-nums">
        {valueText}
      </span>
    </article>
  );
};

interface AgentAnalyticsHeaderProps {
  title?: string;
  subtitle?: string;
  projectName?: string;
  periods: readonly AgentAnalyticsPeriodOption[];
  selectedPeriod: string;
  labels: AgentAnalyticsScreenLabels;
  onPeriodChange: (periodId: string) => void;
}

const AgentAnalyticsKpiGrid = ({
  summary,
  labels,
  formatValue,
}: {
  summary: AgentAnalyticsSummary;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <section
    aria-label={labels.kpiSectionLabel}
    className="grid grid-cols-1 gap-3 @[580px]:grid-cols-2 @[960px]:grid-cols-4"
  >
    <AgentAnalyticsMetricCard
      label={labels.totalRunsLabel}
      valueText={formatAgentAnalyticsCount(summary.totalRuns, formatValue)}
      delta={summary.runsDeltaPercent}
      icon={<Activity className="size-3.5 shrink-0 text-info" aria-hidden="true" />}
    />
    <AgentAnalyticsMetricCard
      label={labels.successRateLabel}
      valueText={`${summary.successRate.toFixed(1)}%`}
      delta={summary.successRateDeltaPercent}
      icon={<Gauge className="size-3.5 shrink-0 text-success" aria-hidden="true" />}
    />
    <AgentAnalyticsMetricCard
      label={labels.totalTokensLabel}
      valueText={formatAgentAnalyticsTokens(summary.totalTokens, formatValue)}
      delta={summary.tokensDeltaPercent}
      icon={<Cpu className="size-3.5 shrink-0 text-warning" aria-hidden="true" />}
    />
    <AgentAnalyticsMetricCard
      label={labels.estimatedCostLabel}
      valueText={formatAgentAnalyticsCost(summary.estimatedCostUsd)}
      delta={summary.costDeltaPercent}
      icon={<Coins className="size-3.5 shrink-0 text-info" aria-hidden="true" />}
    />
  </section>
);

const AgentAnalyticsHeader = (props: AgentAnalyticsHeaderProps) => (
  <header data-slot="agent-analytics-header" className={agentAnalyticsHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">
        {props.title ?? props.labels.defaultTitle}
      </h2>
      {props.projectName && (
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none text-foreground">
          {props.projectName}
        </span>
      )}
      <span className="hidden truncate text-[11px] text-muted-foreground @[760px]:inline">
        {props.subtitle ?? props.labels.defaultSubtitle}
      </span>
    </div>
    <AgentAnalyticsPeriodPicker
      periods={props.periods}
      selectedPeriod={props.selectedPeriod}
      label={props.labels.periodFilterLabel}
      onPeriodChange={props.onPeriodChange}
    />
  </header>
);
const AgentAnalyticsChartGrid = ({
  ticks,
  xLabels,
  formatValue,
}: {
  ticks: AgentAnalyticsChartGeometry["ticks"];
  xLabels: AgentAnalyticsChartGeometry["xLabels"];
  formatValue?: (val: number) => string;
}) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={AGENT_ANALYTICS_PAD_L}
          x2={AGENT_ANALYTICS_CHART_W - AGENT_ANALYTICS_PAD_R}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.6}
          strokeWidth={1}
        />
        <text
          x={AGENT_ANALYTICS_PAD_L - 8}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {formatAgentAnalyticsTokens(tick.value, formatValue)}
        </text>
      </g>
    ))}
    {xLabels.map((item) => (
      <text
        key={item.id}
        x={item.x}
        y={AGENT_ANALYTICS_CHART_H - 8}
        textAnchor="middle"
        fill="var(--ui-muted-foreground)"
        fontSize={10}
      >
        {item.label}
      </text>
    ))}
  </>
);

const AgentAnalyticsSeriesPath = ({
  item,
  focusedBucketId,
  activeModelId,
}: {
  item: AgentAnalyticsSeriesGeometry;
  focusedBucketId?: string;
  activeModelId: string | null;
}) => {
  const isHighlighted = activeModelId === item.modelId;
  const isDimmed = activeModelId !== null && !isHighlighted;
  return (
    <g
      data-slot="agent-analytics-series"
      data-model-id={item.modelId}
      opacity={isDimmed ? 0.24 : 1}
    >
      {item.path && (
        <path
          d={item.path}
          fill="none"
          stroke={item.stroke}
          strokeWidth={isHighlighted ? 2.75 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {item.points.map((pt) => {
        const focused = pt.bucketId === focusedBucketId;
        return (
          <circle
            key={`${item.modelId}-${pt.bucketId}`}
            cx={pt.x}
            cy={pt.y}
            r={focused ? 4.5 : 3}
            fill={focused ? item.stroke : "var(--ui-card)"}
            stroke={item.stroke}
            strokeWidth={1.75}
          />
        );
      })}
    </g>
  );
};

const AgentAnalyticsLegendBar = (p: {
  models: readonly AgentAnalyticsModelItem[];
  activeModelId: string | null;
  labels: AgentAnalyticsScreenLabels;
  onToggleModel: (model: AgentAnalyticsModelItem) => void;
  onClearFilter: () => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-2 border-0 p-0">
    <legend className="sr-only">{p.labels.legendAriaLabel}</legend>
    {p.models.map((model, index) => {
      const isSelected = p.activeModelId === model.id;
      const state = isSelected ? "active" : p.activeModelId ? "dimmed" : "normal";
      const tone = resolveAgentAnalyticsTone(model.tone, index);
      return (
        <button
          key={model.id}
          type="button"
          aria-pressed={isSelected}
          aria-label={p.labels.toggleSeriesAriaLabel(model.name)}
          onClick={() => p.onToggleModel(model)}
          className={agentAnalyticsLegendBtnVariants({ state })}
        >
          <span aria-hidden="true" className={agentAnalyticsToneDotVariants({ tone })} />
          <span>{model.name}</span>
        </button>
      );
    })}
    {p.activeModelId && (
      <button type="button" onClick={p.onClearFilter} className={agentAnalyticsGhostBtnClass}>
        {p.labels.allModelsAction}
      </button>
    )}
  </fieldset>
);

const AgentAnalyticsBucketReadout = (p: {
  bucket: AgentAnalyticsTrendBucket;
  models: readonly AgentAnalyticsModelItem[];
  activeModelId: string | null;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const visible = p.activeModelId
    ? p.models.filter((item) => item.id === p.activeModelId)
    : p.models;
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg bg-secondary/45 px-2.5 py-1 text-[11.5px] shadow-[0_0_0_0.5px_var(--ui-border)] tabular-nums">
      <span className="font-medium text-muted-foreground">
        {p.labels.focusedBucketPrefix} {p.bucket.label}
      </span>
      {visible.map((model, index) => {
        const tone = resolveAgentAnalyticsTone(model.tone, index);
        const tokens = readBucketModelTokens(p.bucket, model.id);
        return (
          <span
            key={model.id}
            className="inline-flex items-center gap-1.5 font-mono text-foreground"
          >
            <span aria-hidden="true" className={agentAnalyticsToneDotVariants({ tone })} />
            <span>{model.name}</span>
            <span className="font-semibold">
              {formatAgentAnalyticsTokens(tokens, p.formatValue)}
            </span>
          </span>
        );
      })}
    </div>
  );
};

const AgentAnalyticsSvgFigure = (p: {
  geo: AgentAnalyticsChartGeometry;
  ariaLabel: string;
  focusedBucketId?: string;
  activeModelId: string | null;
  formatValue?: (val: number) => string;
}) => (
  <figure aria-label={p.ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${AGENT_ANALYTICS_CHART_W} ${AGENT_ANALYTICS_CHART_H}`}
      className="h-56 w-full overflow-visible"
    >
      <AgentAnalyticsChartGrid
        ticks={p.geo.ticks}
        xLabels={p.geo.xLabels}
        formatValue={p.formatValue}
      />
      {p.geo.series.map((item) => (
        <AgentAnalyticsSeriesPath
          key={item.modelId}
          item={item}
          focusedBucketId={p.focusedBucketId}
          activeModelId={p.activeModelId}
        />
      ))}
    </svg>
  </figure>
);

const AgentAnalyticsBucketPills = (p: {
  trend: readonly AgentAnalyticsTrendBucket[];
  activeBucketId?: string;
  onSelectBucket: (bucketId: string) => void;
}) => (
  <div className="flex flex-wrap gap-1.5">
    {p.trend.map((bucket) => (
      <button
        key={bucket.id}
        type="button"
        aria-pressed={p.activeBucketId === bucket.id}
        onClick={() => p.onSelectBucket(bucket.id)}
        className={agentAnalyticsTickBtnVariants({ active: p.activeBucketId === bucket.id })}
      >
        {bucket.label}
      </button>
    ))}
  </div>
);

interface AgentAnalyticsTrendChartProps {
  trend: readonly AgentAnalyticsTrendBucket[];
  models: readonly AgentAnalyticsModelItem[];
  activeModelId: string | null;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onToggleModel: (model: AgentAnalyticsModelItem) => void;
  onClearFilter: () => void;
}

const AgentAnalyticsTrendChart = (props: AgentAnalyticsTrendChartProps) => {
  const [focusedBucketId, setFocusedBucketId] = useState(
    props.trend[props.trend.length - 1]?.id ?? "",
  );
  const geo = useMemo(
    () => computeAgentAnalyticsChart(props.trend, props.models),
    [props.models, props.trend],
  );
  const activeBucket =
    props.trend.find((item) => item.id === focusedBucketId) ??
    props.trend[props.trend.length - 1] ??
    null;

  return (
    <section data-slot="agent-analytics-trend" className={agentAnalyticsCardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2.5">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-[13px] font-semibold text-foreground">
            {props.labels.trendHeading}
          </h2>
          <p className="m-0 text-[11px] text-muted-foreground">{props.labels.trendSubtitle}</p>
        </div>
        {activeBucket && <AgentAnalyticsBucketReadout bucket={activeBucket} {...props} />}
      </div>
      <AgentAnalyticsLegendBar {...props} />
      <AgentAnalyticsSvgFigure
        geo={geo}
        ariaLabel={props.labels.trendChartAriaLabel}
        focusedBucketId={activeBucket?.id}
        activeModelId={props.activeModelId}
        formatValue={props.formatValue}
      />
      <AgentAnalyticsBucketPills
        trend={props.trend}
        activeBucketId={activeBucket?.id}
        onSelectBucket={setFocusedBucketId}
      />
    </section>
  );
};
const AgentAnalyticsSortHeader = ({
  colKey,
  label,
  activeKey,
  direction,
  onSort,
}: {
  colKey: AgentAnalyticsModelSortKey;
  label: string;
  activeKey: AgentAnalyticsModelSortKey;
  direction: AgentAnalyticsSortDirection;
  onSort: (key: AgentAnalyticsModelSortKey) => void;
}) => {
  const isActive = activeKey === colKey;
  const ariaSort = isActive ? (direction === "asc" ? "ascending" : "descending") : "none";
  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className="px-3 py-2 text-right text-[11px] font-medium text-muted-foreground"
    >
      <button
        type="button"
        onClick={() => onSort(colKey)}
        className="box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent p-0 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{label}</span>
        {!isActive && <ArrowUpDown className="size-3" aria-hidden="true" />}
        {isActive && direction === "asc" && (
          <ArrowUp className="size-3 text-info" aria-hidden="true" />
        )}
        {isActive && direction === "desc" && (
          <ArrowDown className="size-3 text-info" aria-hidden="true" />
        )}
      </button>
    </th>
  );
};

const AgentAnalyticsModelNameCell = ({
  model,
  tone,
  selected,
  ariaLabel,
  onSelectModel,
}: {
  model: AgentAnalyticsModelItem;
  tone: ReturnType<typeof resolveAgentAnalyticsTone>;
  selected: boolean;
  ariaLabel: string;
  onSelectModel: (model: AgentAnalyticsModelItem) => void;
}) => (
  <td className="px-3 py-2.5">
    <button
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={() => onSelectModel(model)}
      className="box-border flex w-full cursor-pointer appearance-none items-center gap-2.5 rounded border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span aria-hidden="true" className={agentAnalyticsToneDotVariants({ tone })} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-mono text-xs font-semibold text-foreground">
          {model.name}
        </span>
        {model.tier && (
          <span className="truncate text-[11px] text-muted-foreground">{model.tier}</span>
        )}
      </span>
    </button>
  </td>
);

const AgentAnalyticsShareCell = ({
  callsLabel,
  sharePercent,
  tone,
}: {
  callsLabel: string;
  sharePercent: number;
  tone: ReturnType<typeof resolveAgentAnalyticsTone>;
}) => (
  <td aria-label={`${callsLabel} ${sharePercent.toFixed(1)}%`} className="px-3 py-2.5 text-right">
    <span className="ml-auto flex w-40 flex-col gap-1">
      <span className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
        <span className="text-muted-foreground">{callsLabel}</span>
        <span className="font-semibold text-foreground">{sharePercent.toFixed(1)}%</span>
      </span>
      <span className="block h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <span
          className={agentAnalyticsBarFillVariants({ tone })}
          style={{ width: `${sharePercent}%` }}
        />
      </span>
    </span>
  </td>
);

const AgentAnalyticsModelRow = ({
  model,
  toneIndex,
  selected,
  labels,
  formatValue,
  onSelectModel,
}: {
  model: AgentAnalyticsModelItem;
  toneIndex: number;
  selected: boolean;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectModel: (model: AgentAnalyticsModelItem) => void;
}) => {
  const tone = resolveAgentAnalyticsTone(model.tone, toneIndex);
  const clampedShare = Math.min(100, Math.max(0, model.sharePercent));
  return (
    <tr
      data-slot="agent-analytics-model-row"
      data-selected={selected ? "true" : undefined}
      className={agentAnalyticsRowVariants({ selected })}
    >
      <AgentAnalyticsModelNameCell
        model={model}
        tone={tone}
        selected={selected}
        ariaLabel={labels.selectModelAriaLabel(model.name)}
        onSelectModel={onSelectModel}
      />
      <AgentAnalyticsShareCell
        callsLabel={labels.callsCountLabel(formatAgentAnalyticsCount(model.calls, formatValue))}
        sharePercent={clampedShare}
        tone={tone}
      />
      <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatAgentAnalyticsTokens(model.tokens, formatValue)}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-xs text-foreground tabular-nums">
        {formatAgentAnalyticsCost(model.costUsd)}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-xs text-muted-foreground tabular-nums">
        {model.lastRunAt}
      </td>
    </tr>
  );
};

const AgentAnalyticsTableHeaderBar = ({
  activeModelName,
  count,
  labels,
  onClearFilter,
}: {
  activeModelName: string | null;
  count: number;
  labels: AgentAnalyticsScreenLabels;
  onClearFilter: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2.5">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.tableHeading}</h2>
      {activeModelName && (
        <span className="rounded-[5px] bg-secondary px-2 py-0.5 text-[11px] font-medium leading-none text-foreground">
          {labels.tableFilteredBadge(activeModelName)}
        </span>
      )}
    </div>
    <div className="flex items-center gap-2">
      {activeModelName && (
        <button type="button" onClick={onClearFilter} className={agentAnalyticsGhostBtnClass}>
          {labels.allModelsAction}
        </button>
      )}
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {labels.tableCountSummary(String(count))}
      </span>
    </div>
  </div>
);

const AgentAnalyticsTableHead = ({
  sortKey,
  sortDirection,
  labels,
  onSort,
}: {
  sortKey: AgentAnalyticsModelSortKey;
  sortDirection: AgentAnalyticsSortDirection;
  labels: AgentAnalyticsScreenLabels;
  onSort: (key: AgentAnalyticsModelSortKey) => void;
}) => {
  const columns: { key: AgentAnalyticsModelSortKey; label: string }[] = [
    { key: "sharePercent", label: labels.colShare },
    { key: "tokens", label: labels.colTokens },
    { key: "costUsd", label: labels.colCost },
    { key: "lastRunAt", label: labels.colLastRun },
  ];
  return (
    <thead>
      <tr className="border-b border-border/60 bg-secondary/35">
        <th scope="col" className="px-3 py-2 text-[11px] font-medium text-muted-foreground">
          {labels.colModel}
        </th>
        {columns.map((col) => (
          <AgentAnalyticsSortHeader
            key={col.key}
            colKey={col.key}
            label={col.label}
            activeKey={sortKey}
            direction={sortDirection}
            onSort={onSort}
          />
        ))}
      </tr>
    </thead>
  );
};

interface AgentAnalyticsModelsTableProps {
  models: readonly AgentAnalyticsModelItem[];
  toneIndexById: ReadonlyMap<string, number>;
  activeModelName: string | null;
  selectedModelId: string;
  sortKey: AgentAnalyticsModelSortKey;
  sortDirection: AgentAnalyticsSortDirection;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSort: (key: AgentAnalyticsModelSortKey) => void;
  onSelectModel: (model: AgentAnalyticsModelItem) => void;
  onClearFilter: () => void;
}

const AgentAnalyticsModelsTable = (props: AgentAnalyticsModelsTableProps) => (
  <section data-slot="agent-analytics-table" className={agentAnalyticsCardClass}>
    <AgentAnalyticsTableHeaderBar
      activeModelName={props.activeModelName}
      count={props.models.length}
      labels={props.labels}
      onClearFilter={props.onClearFilter}
    />
    {props.models.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/45 p-4 text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {props.labels.tableEmptyHint}
      </p>
    ) : (
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="overflow-x-auto rounded-lg bg-card shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <table className="w-full min-w-[600px] border-collapse text-left">
          <AgentAnalyticsTableHead
            sortKey={props.sortKey}
            sortDirection={props.sortDirection}
            labels={props.labels}
            onSort={props.onSort}
          />
          <tbody>
            {props.models.map((model, index) => (
              <AgentAnalyticsModelRow
                key={model.id}
                model={model}
                toneIndex={props.toneIndexById.get(model.id) ?? index}
                selected={model.id === props.selectedModelId}
                labels={props.labels}
                formatValue={props.formatValue}
                onSelectModel={props.onSelectModel}
              />
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
);
const EMPTY_AGENT_ANALYTICS_DATA: AgentAnalyticsScreenData = {
  summary: {
    totalRuns: 0,
    successRate: 0,
    totalTokens: 0,
    estimatedCostUsd: 0,
  },
  trend: [],
  models: [],
};

const useAgentAnalyticsSort = <TSource,>(props: AgentAnalyticsScreenProps<TSource>) => {
  const [sortKey, setSortKey] = useAgentAnalyticsControlledState<AgentAnalyticsModelSortKey>(
    props.sortKey,
    props.defaultSortKey ?? "tokens",
  );
  const [sortDirection, setSortDirection] =
    useAgentAnalyticsControlledState<AgentAnalyticsSortDirection>(
      props.sortDirection,
      props.defaultSortDirection ?? "desc",
    );
  const handleSort = useCallback(
    (nextKey: AgentAnalyticsModelSortKey) => {
      const nextDir: AgentAnalyticsSortDirection =
        sortKey === nextKey && sortDirection === "desc" ? "asc" : "desc";
      setSortKey(nextKey);
      setSortDirection(nextDir);
      props.onSortChange?.(nextKey, nextDir);
    },
    [props, setSortDirection, setSortKey, sortDirection, sortKey],
  );
  return { sortKey, sortDirection, handleSort };
};

const useAgentAnalyticsSelections = <TSource,>(
  props: AgentAnalyticsScreenProps<TSource>,
  model: AgentAnalyticsScreenData,
) => {
  const periods = useMemo(() => model.periods ?? [], [model.periods]);
  const [selectedPeriod, setSelectedPeriod] = useAgentAnalyticsControlledState<string>(
    props.period,
    props.defaultPeriod ?? model.defaultPeriod ?? periods[0]?.id ?? "7d",
    props.onPeriodChange,
  );
  const [activeModelId, setActiveModelId] = useAgentAnalyticsControlledState<string | null>(
    props.activeModelId,
    props.defaultActiveModelId ?? null,
  );
  const [selectedModelId, setSelectedModelId] = useAgentAnalyticsControlledState<string>(
    props.selectedModelId,
    props.defaultSelectedModelId ?? "",
  );

  const handleToggleModelFilter = useCallback(
    (item: AgentAnalyticsModelItem) => {
      const nextItem = activeModelId === item.id ? null : item;
      setActiveModelId(nextItem ? nextItem.id : null);
      props.onToggleModelFilter?.(nextItem);
    },
    [activeModelId, props, setActiveModelId],
  );
  const handleClearModelFilter = useCallback(() => {
    setActiveModelId(null);
    props.onToggleModelFilter?.(null);
  }, [props, setActiveModelId]);
  const handleSelectModel = useCallback(
    (item: AgentAnalyticsModelItem) => {
      setSelectedModelId(item.id);
      props.onSelectModel?.(item);
    },
    [props, setSelectedModelId],
  );

  return {
    periods,
    selectedPeriod,
    setSelectedPeriod,
    activeModelId,
    selectedModelId,
    handleToggleModelFilter,
    handleClearModelFilter,
    handleSelectModel,
  };
};

const useAgentAnalyticsState = <TSource,>(props: AgentAnalyticsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentAnalyticsScreenData, TSource>(props);
  const model = useMemo<AgentAnalyticsScreenData>(
    () => adapted ?? EMPTY_AGENT_ANALYTICS_DATA,
    [adapted],
  );
  const labels = useMemo<AgentAnalyticsScreenLabels>(
    () => ({ ...DEFAULT_AGENT_ANALYTICS_LABELS, ...props.labels }),
    [props.labels],
  );
  const selections = useAgentAnalyticsSelections(props, model);
  const sort = useAgentAnalyticsSort(props);
  const visibleModels = useMemo(
    () =>
      filterAndSortAgentModels(
        model.models,
        selections.activeModelId,
        sort.sortKey,
        sort.sortDirection,
      ),
    [model.models, selections.activeModelId, sort.sortDirection, sort.sortKey],
  );
  const toneIndexById = useMemo(
    () => new Map(model.models.map((item, idx) => [item.id, idx])),
    [model.models],
  );
  const activeModelName = useMemo(
    () => model.models.find((item) => item.id === selections.activeModelId)?.name ?? null,
    [model.models, selections.activeModelId],
  );

  return {
    model,
    labels,
    ...selections,
    ...sort,
    visibleModels,
    toneIndexById,
    activeModelName,
    resolvedStatus: resolveDataStatus(props.status, isAgentAnalyticsDataEmpty(adapted)),
  };
};

const AgentAnalyticsContent = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentAnalyticsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={agentAnalyticsScrollClass}
  >
    <AgentAnalyticsKpiGrid
      summary={state.model.summary}
      labels={state.labels}
      formatValue={formatValue}
    />
    {state.model.trend.length > 0 && state.model.models.length > 0 && (
      <AgentAnalyticsTrendChart
        trend={state.model.trend}
        models={state.model.models}
        activeModelId={state.activeModelId}
        labels={state.labels}
        formatValue={formatValue}
        onToggleModel={state.handleToggleModelFilter}
        onClearFilter={state.handleClearModelFilter}
      />
    )}
    <AgentAnalyticsModelsTable
      models={state.visibleModels}
      toneIndexById={state.toneIndexById}
      activeModelName={state.activeModelName}
      selectedModelId={state.selectedModelId}
      sortKey={state.sortKey}
      sortDirection={state.sortDirection}
      labels={state.labels}
      formatValue={formatValue}
      onSort={state.handleSort}
      onSelectModel={state.handleSelectModel}
      onClearFilter={state.handleClearModelFilter}
    />
  </div>
);

const AgentAnalyticsBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentAnalyticsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <AgentAnalyticsHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      projectName={state.model.projectName}
      periods={state.periods}
      selectedPeriod={state.selectedPeriod}
      labels={state.labels}
      onPeriodChange={state.setSelectedPeriod}
    />
    <AgentAnalyticsContent state={state} formatValue={formatValue} />
  </div>
);

export const AgentAnalyticsScreen = <TSource = AgentAnalyticsScreenData,>(
  props: AgentAnalyticsScreenProps<TSource>,
) => {
  const state = useAgentAnalyticsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentAnalyticsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-analytics-screen"
      className={cn(agentAnalyticsRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <AgentAnalyticsBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
