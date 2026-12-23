// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiChatRevenueScreen：以图表作答的营收分析对话台。
 * 在对话流中内嵌 KPI 指标卡与可切换分析视图（周度同比双折线图、按大区拆分横向占比条、
 * 营收预测趋势线与置信区间阴影带），支持时间范围筛选、追问提交与可选 AppShell 外壳包裹。
 */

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
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  ChevronDown,
  Download,
  LayoutGrid,
  LineChart,
  Mic,
  Plus,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const revenueScreenRootVariants = cva(
  "@container box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0",
        false: "h-[740px] min-h-[580px] rounded-2xl border border-border shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const revenueDeltaBadgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums",
  {
    variants: {
      trend: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { trend: "flat" },
  },
);

export const revenueHairlineCardClass =
  "rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)]";

export const revenueComposerCardClass =
  "rounded-2xl bg-card px-3.5 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const revenueScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto px-6 py-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const revenueTabButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]";

export const revenueRangeButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-md border-0 bg-transparent px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]";

export const revenueActionButtonClass =
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const revenueChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 py-1 text-[11.5px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const revenueInputClass =
  "box-border w-full min-w-0 border-0 bg-transparent py-1 text-[13px] text-foreground placeholder:text-muted-foreground outline-none";

export const revenuePrimaryButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
/** 可切换的营收分析视图 */
export type RevenueAnalysisView = "yoy" | "region" | "forecast";

/** 指标变化方向 */
export type RevenueTrendDirection = "up" | "down" | "flat";

/** 嵌入式 KPI 指标卡条目 */
export interface RevenueKpiMetric {
  id: string;
  label: string;
  value: number;
  formattedValue?: string;
  delta: string;
  trend: RevenueTrendDirection;
  note?: string;
}

/** 周度同比双折线图数据点 */
export interface RevenueYoyPoint {
  id: string;
  period: string;
  current: number;
  previous: number;
}

/** 按大区拆分横向占比条目 */
export interface RevenueRegionItem {
  id: string;
  name: string;
  revenue: number;
  share: number;
  growth: string;
  trend: RevenueTrendDirection;
  accounts?: number;
}

/** 营收预测趋势与置信区间数据点 */
export interface RevenueForecastPoint {
  id: string;
  period: string;
  actual?: number;
  projected: number;
  low: number;
  high: number;
}

/** 时间范围筛选选项 */
export interface RevenueTimeRangeOption {
  id: string;
  label: string;
}

/** 对话流消息条目 */
export interface RevenueChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  kpis?: readonly RevenueKpiMetric[];
  insights?: readonly string[];
  showAnalytics?: boolean;
  sourceNote?: string;
}

/** AiChatRevenueScreen 数据模型 */
export interface AiChatRevenueScreenData {
  title: string;
  subtitle?: string;
  datasetLabel?: string;
  ranges?: readonly RevenueTimeRangeOption[];
  messages: readonly RevenueChatMessage[];
  yoySeries: readonly RevenueYoyPoint[];
  regions: readonly RevenueRegionItem[];
  forecastSeries: readonly RevenueForecastPoint[];
  forecastTarget?: number;
  followUps?: readonly string[];
}

/** 组件全部可见文案与无障碍标签 */
export interface AiChatRevenueScreenLabels extends DataStateLabels {
  threadRegion: string;
  rangeGroup: string;
  viewTabsLabel: string;
  yoyTab: string;
  regionTab: string;
  forecastTab: string;
  currentSeries: string;
  previousSeries: string;
  actualSeries: string;
  projectedSeries: string;
  confidenceBand: string;
  targetLine: string;
  yoyChartLabel: string;
  regionChartLabel: string;
  forecastChartLabel: string;
  yoyDeltaLabel: string;
  selectedPointPrefix: string;
  regionAccountsSuffix: string;
  insightsHeading: string;
  exportAction: string;
  composerLabel: string;
  composerPlaceholder: string;
  sendAction: string;
  followUpHeading: string;
  userRole: string;
  analystRole: string;
  justNow: string;
}

export interface AiChatRevenueScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时不包裹外壳 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时透传给 AppShell 的导航数据 */
  shellData?: AppShellData;
  /** 受控当前分析视图 */
  activeView?: RevenueAnalysisView;
  /** 非受控初始分析视图 */
  defaultActiveView?: RevenueAnalysisView;
  /** 切换分析视图回调 */
  onViewChange?: (view: RevenueAnalysisView) => void;
  /** 受控时间范围 ID */
  range?: string;
  /** 非受控初始时间范围 ID */
  defaultRange?: string;
  /** 切换时间范围回调 */
  onRangeChange?: (rangeId: string) => void;
  /** 受控当前选中大区 ID */
  selectedRegionId?: string;
  /** 非受控初始选中大区 ID */
  defaultSelectedRegionId?: string;
  /** 点击大区行下钻回调 */
  onSelectRegion?: (region: RevenueRegionItem) => void;
  /** 点击同比折线图数据点回调 */
  onSelectPoint?: (point: RevenueYoyPoint) => void;
  /** 提交继续追问回调 */
  onSendPrompt?: (prompt: string, context: { range: string; view: RevenueAnalysisView }) => void;
  /** 导出当前分析视图回调 */
  onExport?: (view: RevenueAnalysisView, range: string) => void;
  /** 自定义数值格式化函数 */
  formatValue?: (v: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AiChatRevenueScreenLabels>;
}

export type AiChatRevenueScreenProps<TSource = AiChatRevenueScreenData> =
  AiChatRevenueScreenBaseProps & DataSourceProps<AiChatRevenueScreenData, TSource>;
const DEFAULT_REVENUE_SCREEN_LABELS: AiChatRevenueScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  threadRegion: "营收分析对话流",
  rangeGroup: "时间范围筛选",
  viewTabsLabel: "营收分析视角",
  yoyTab: "周度同比",
  regionTab: "按大区拆分",
  forecastTab: "营收预测",
  currentSeries: "本期营收",
  previousSeries: "去年同期",
  actualSeries: "实际营收",
  projectedSeries: "预测趋势",
  confidenceBand: "90% 置信区间",
  targetLine: "季度目标线",
  yoyChartLabel: "周度同比营收双折线图",
  regionChartLabel: "各大区营收占比横向条形图",
  forecastChartLabel: "营收预测趋势与置信区间图",
  yoyDeltaLabel: "同比增速",
  selectedPointPrefix: "聚焦周期",
  regionAccountsSuffix: "家活跃客户",
  insightsHeading: "关键归因结论",
  exportAction: "导出图表",
  composerLabel: "继续追问营收指标",
  composerPlaceholder: "继续追问：如“拆分华东大区续费流失原因”或“对比大客与中型客户毛利”",
  sendAction: "追问",
  followUpHeading: "建议追问",
  userRole: "你",
  analystRole: "营收分析师",
  justNow: "刚刚",
};

const REVENUE_CHART_W = 560;
const REVENUE_CHART_H = 200;
const PAD_L = 44;
const PAD_R = 18;
const PAD_T = 16;
const PAD_B = 28;

const isRevenueScreenDataEmpty = (data?: AiChatRevenueScreenData): boolean => {
  if (!data) return true;
  const hasMessages = data.messages.length > 0;
  const hasCharts =
    data.yoySeries.length > 0 || data.regions.length > 0 || data.forecastSeries.length > 0;
  return !hasMessages && !hasCharts;
};

const defaultFormatRevenueValue = (value: number): string => {
  const abs = Math.abs(value);
  if (abs >= 10000) return `¥${(value / 10000).toFixed(1)}万`;
  return `¥${new Intl.NumberFormat().format(Math.round(value))}`;
};

const computeYoyPercent = (current: number, previous: number): string => {
  if (previous <= 0) return "0.0%";
  const diff = ((current - previous) / previous) * 100;
  const sign = diff > 0 ? "+" : "";
  return `${sign}${diff.toFixed(1)}%`;
};

const toPolylinePath = (coords: readonly { x: number; y: number }[]): string =>
  coords
    .map((pt, index) => `${index === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

const buildScale = (values: readonly number[]) => {
  const maxRaw = values.length > 0 ? Math.max(...values) : 100;
  const minRaw = values.length > 0 ? Math.min(...values) : 0;
  const low = Math.max(0, Math.floor(minRaw * 0.82));
  const high = Math.max(low + 10, Math.ceil(maxRaw * 1.12));
  const span = high - low;
  const innerH = REVENUE_CHART_H - PAD_T - PAD_B;
  const toY = (val: number) => PAD_T + innerH - ((val - low) / span) * innerH;
  const ticks = [0, 0.5, 1].map((ratio) => {
    const value = low + span * ratio;
    return { value, y: toY(value) };
  });
  return { toY, ticks, baselineY: PAD_T + innerH };
};

const buildX = (index: number, total: number): number => {
  const innerW = REVENUE_CHART_W - PAD_L - PAD_R;
  if (total <= 1) return PAD_L + innerW / 2;
  return PAD_L + (index / (total - 1)) * innerW;
};

interface YoyChartPointCoord {
  point: RevenueYoyPoint;
  x: number;
  currentY: number;
  previousY: number;
}

const computeYoyChartGeometry = (series: readonly RevenueYoyPoint[]) => {
  const allValues = series.flatMap((item) => [item.current, item.previous]);
  const scale = buildScale(allValues);
  const points: YoyChartPointCoord[] = series.map((point, index) => ({
    point,
    x: buildX(index, series.length),
    currentY: scale.toY(point.current),
    previousY: scale.toY(point.previous),
  }));
  const currentCoords = points.map((item) => ({ x: item.x, y: item.currentY }));
  const previousCoords = points.map((item) => ({ x: item.x, y: item.previousY }));
  const first = points[0];
  const last = points[points.length - 1];
  const areaPath =
    first && last
      ? `${toPolylinePath(currentCoords)} L${last.x.toFixed(1)},${scale.baselineY.toFixed(1)} L${first.x.toFixed(1)},${scale.baselineY.toFixed(1)} Z`
      : "";
  return {
    points,
    ticks: scale.ticks,
    currentPath: toPolylinePath(currentCoords),
    previousPath: toPolylinePath(previousCoords),
    areaPath,
  };
};

interface ForecastPointCoord {
  point: RevenueForecastPoint;
  x: number;
  projectedY: number;
  actualY?: number;
  lowY: number;
  highY: number;
}

const computeForecastChartGeometry = (series: readonly RevenueForecastPoint[], target?: number) => {
  const allValues = series.flatMap((item) =>
    item.actual !== undefined
      ? [item.actual, item.projected, item.low, item.high]
      : [item.projected, item.low, item.high],
  );
  if (target !== undefined) allValues.push(target);
  const scale = buildScale(allValues);
  const points: ForecastPointCoord[] = series.map((point, index) => ({
    point,
    x: buildX(index, series.length),
    projectedY: scale.toY(point.projected),
    actualY: point.actual !== undefined ? scale.toY(point.actual) : undefined,
    lowY: scale.toY(point.low),
    highY: scale.toY(point.high),
  }));
  const actualCoords = points
    .filter((item): item is ForecastPointCoord & { actualY: number } => item.actualY !== undefined)
    .map((item) => ({ x: item.x, y: item.actualY }));
  const projectedCoords = points.map((item) => ({ x: item.x, y: item.projectedY }));
  const upperBand = points.map((item) => `${item.x.toFixed(1)},${item.highY.toFixed(1)}`);
  const lowerBand = points.map((_, idx) => {
    const item = points[points.length - 1 - idx]!;
    return `${item.x.toFixed(1)},${item.lowY.toFixed(1)}`;
  });
  return {
    points,
    ticks: scale.ticks,
    actualPath: toPolylinePath(actualCoords),
    projectedPath: toPolylinePath(projectedCoords),
    bandPolygon: [...upperBand, ...lowerBand].join(" "),
    targetY: target !== undefined ? scale.toY(target) : undefined,
  };
};

const useRevenueControlledState = <T,>(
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

const stripRevenueControlProps = (
  props: AiChatRevenueScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    shell: _shell,
    shellData: _shellData,
    activeView: _activeView,
    defaultActiveView: _defaultActiveView,
    onViewChange: _onViewChange,
    range: _range,
    defaultRange: _defaultRange,
    onRangeChange: _onRangeChange,
    selectedRegionId: _selectedRegionId,
    defaultSelectedRegionId: _defaultSelectedRegionId,
    onSelectRegion: _onSelectRegion,
    onSelectPoint: _onSelectPoint,
    onSendPrompt: _onSendPrompt,
    onExport: _onExport,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...domProps
  } = props;
  return domProps;
};
interface RevenueHeaderBarProps {
  title: string;
  subtitle?: string;
  datasetLabel?: string;
  ranges: readonly RevenueTimeRangeOption[];
  activeRange: string;
  labels: AiChatRevenueScreenLabels;
  onRangeChange: (rangeId: string) => void;
  onExport?: () => void;
}

const RevenueRangeFilter = ({
  ranges,
  activeRange,
  groupLabel,
  onRangeChange,
}: {
  ranges: readonly RevenueTimeRangeOption[];
  activeRange: string;
  groupLabel: string;
  onRangeChange: (rangeId: string) => void;
}) => (
  <fieldset className="m-0 inline-flex items-center gap-0.5 rounded-lg border-0 bg-secondary/80 p-0.5">
    <legend className="sr-only">{groupLabel}</legend>
    {ranges.map((item) => (
      <button
        key={item.id}
        type="button"
        aria-pressed={item.id === activeRange}
        onClick={() => onRangeChange(item.id)}
        className={revenueRangeButtonClass}
      >
        {item.label}
      </button>
    ))}
  </fieldset>
);

const RevenueHeaderBar = (p: RevenueHeaderBarProps) => (
  <header
    data-slot="revenue-screen-header"
    className="flex h-12 shrink-0 items-center justify-between gap-3 px-5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <h2 className="m-0 truncate text-[13px] font-medium text-foreground">{p.title}</h2>
      {p.datasetLabel && (
        <span className="rounded-md bg-secondary/80 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
          {p.datasetLabel}
        </span>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-2">
      {p.ranges.length > 0 && (
        <RevenueRangeFilter
          ranges={p.ranges}
          activeRange={p.activeRange}
          groupLabel={p.labels.rangeGroup}
          onRangeChange={p.onRangeChange}
        />
      )}
      {p.onExport && (
        <button type="button" onClick={p.onExport} className={revenueActionButtonClass}>
          <Download aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>{p.labels.exportAction}</span>
        </button>
      )}
    </div>
  </header>
);

const REGION_BAR_PALETTE = [
  "bg-palette-blue",
  "bg-palette-purple",
  "bg-palette-teal",
  "bg-palette-amber",
  "bg-palette-green",
] as const;

interface RevenueRegionRowProps {
  region: RevenueRegionItem;
  index: number;
  selected: boolean;
  accountsSuffix: string;
  formatValue: (v: number) => string;
  onSelect: () => void;
}

const RevenueRegionRow = (p: RevenueRegionRowProps) => {
  const pct = Math.min(100, Math.max(0, p.region.share));
  const barTone = REGION_BAR_PALETTE[p.index % REGION_BAR_PALETTE.length];
  return (
    <button
      type="button"
      aria-label={`${p.region.name} ${p.formatValue(p.region.revenue)} ${pct.toFixed(1)}%`}
      aria-pressed={p.selected}
      onClick={p.onSelect}
      className={cn(
        "box-border flex w-full cursor-pointer appearance-none flex-col gap-1.5 rounded-xl border-0 p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        p.selected
          ? "bg-secondary/75 shadow-[0_0_0_0.5px_var(--ui-signal)]"
          : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/40",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium text-foreground">{p.region.name}</span>
          {p.region.accounts !== undefined && (
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {p.region.accounts} {p.accountsSuffix}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 tabular-nums">
          <span className="text-[12px] font-semibold text-foreground">
            {p.formatValue(p.region.revenue)}
          </span>
          <span className="text-[11px] text-muted-foreground">{pct.toFixed(1)}%</span>
          <span className={revenueDeltaBadgeVariants({ trend: p.region.trend })}>
            {p.region.growth}
          </span>
        </div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-(--ui-duration-fast)",
            barTone,
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </button>
  );
};

interface RevenueRegionBreakdownProps {
  regions: readonly RevenueRegionItem[];
  selectedRegionId: string;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
  onSelectRegion: (region: RevenueRegionItem) => void;
}

const RevenueRegionBreakdown = ({
  regions,
  selectedRegionId,
  labels,
  formatValue,
  onSelectRegion,
}: RevenueRegionBreakdownProps) => (
  <section data-slot="revenue-region-breakdown" className="flex flex-col gap-2">
    {regions.map((region, index) => (
      <RevenueRegionRow
        key={region.id}
        region={region}
        index={index}
        selected={region.id === selectedRegionId}
        accountsSuffix={labels.regionAccountsSuffix}
        formatValue={formatValue}
        onSelect={() => onSelectRegion(region)}
      />
    ))}
  </section>
);
interface ForecastLegendProps {
  last?: RevenueForecastPoint;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
}

const ForecastLegendBar = ({ last, labels, formatValue }: ForecastLegendProps) => (
  <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-muted-foreground">
    <div className="flex flex-wrap items-center gap-3.5">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-signal" />
        {labels.actualSeries}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-0.5 w-3.5 border-t border-dashed border-signal" />
        {labels.projectedSeries}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-2.5 w-3 rounded-xs bg-signal/15" />
        {labels.confidenceBand}
      </span>
    </div>
    {last && (
      <span className="rounded-lg bg-secondary/70 px-2.5 py-1 text-[11.5px] font-medium text-foreground tabular-nums">
        {last.period}: {formatValue(last.low)} – {formatValue(last.high)}
      </span>
    )}
  </div>
);

const ForecastTicks = ({
  ticks,
  formatValue,
}: {
  ticks: readonly { value: number; y: number }[];
  formatValue: (v: number) => string;
}) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={44}
          x2={REVENUE_CHART_W - 18}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.65}
          strokeWidth={1}
        />
        <text
          x={38}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {formatValue(tick.value)}
        </text>
      </g>
    ))}
  </>
);

const ForecastPointNodes = ({ points }: { points: readonly ForecastPointCoord[] }) => (
  <>
    {points.map((coord) => (
      <g key={coord.point.id}>
        <circle
          cx={coord.x}
          cy={coord.actualY ?? coord.projectedY}
          r={3.2}
          fill={coord.actualY !== undefined ? "var(--ui-signal)" : "var(--ui-card)"}
          stroke="var(--ui-signal)"
          strokeWidth={2}
        />
        <text
          x={coord.x}
          y={REVENUE_CHART_H - 8}
          textAnchor="middle"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {coord.point.period}
        </text>
      </g>
    ))}
  </>
);

interface ForecastChartSvgProps {
  geo: ReturnType<typeof computeForecastChartGeometry>;
  ariaLabel: string;
  formatValue: (v: number) => string;
}

const ForecastChartSvg = ({ geo, ariaLabel, formatValue }: ForecastChartSvgProps) => (
  <figure aria-label={ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${REVENUE_CHART_W} ${REVENUE_CHART_H}`}
      className="h-44 w-full overflow-visible"
    >
      <ForecastTicks ticks={geo.ticks} formatValue={formatValue} />
      {geo.bandPolygon && (
        <polygon points={geo.bandPolygon} fill="var(--ui-signal)" fillOpacity={0.14} />
      )}
      {geo.targetY !== undefined && (
        <line
          x1={44}
          x2={REVENUE_CHART_W - 18}
          y1={geo.targetY}
          y2={geo.targetY}
          stroke="var(--ui-success)"
          strokeWidth={1.25}
          strokeDasharray="3 3"
        />
      )}
      <path
        d={geo.projectedPath}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      {geo.actualPath && (
        <path
          d={geo.actualPath}
          fill="none"
          stroke="var(--ui-signal)"
          strokeWidth={2.25}
          strokeLinecap="round"
        />
      )}
      <ForecastPointNodes points={geo.points} />
    </svg>
  </figure>
);

const RevenueForecastChart = ({
  series,
  target,
  labels,
  formatValue,
}: {
  series: readonly RevenueForecastPoint[];
  target?: number;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
}) => {
  const geo = useMemo(() => computeForecastChartGeometry(series, target), [series, target]);
  return (
    <div data-slot="revenue-forecast-chart" className="flex flex-col gap-3">
      <ForecastLegendBar
        last={series[series.length - 1]}
        labels={labels}
        formatValue={formatValue}
      />
      <ForecastChartSvg geo={geo} ariaLabel={labels.forecastChartLabel} formatValue={formatValue} />
      {target !== undefined && (
        <div className="flex items-center justify-end gap-1.5 text-[11px] text-success tabular-nums">
          <span aria-hidden="true" className="h-0.5 w-3 border-t border-dashed border-success" />
          <span>
            {labels.targetLine} {formatValue(target)}
          </span>
        </div>
      )}
    </div>
  );
};

interface ViewTabsProps {
  activeView: RevenueAnalysisView;
  labels: AiChatRevenueScreenLabels;
  onViewChange: (view: RevenueAnalysisView) => void;
}

const AnalyticsViewTabs = ({ activeView, labels, onViewChange }: ViewTabsProps) => (
  <div
    role="tablist"
    aria-label={labels.viewTabsLabel}
    className="inline-flex w-fit flex-wrap items-center gap-0.5 rounded-lg bg-secondary/80 p-0.5"
  >
    <button
      type="button"
      role="tab"
      aria-selected={activeView === "yoy"}
      onClick={() => onViewChange("yoy")}
      className={revenueTabButtonClass}
    >
      <LineChart aria-hidden="true" className="size-3.5" />
      <span>{labels.yoyTab}</span>
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeView === "region"}
      onClick={() => onViewChange("region")}
      className={revenueTabButtonClass}
    >
      <BarChart3 aria-hidden="true" className="size-3.5" />
      <span>{labels.regionTab}</span>
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeView === "forecast"}
      onClick={() => onViewChange("forecast")}
      className={revenueTabButtonClass}
    >
      <TrendingUp aria-hidden="true" className="size-3.5" />
      <span>{labels.forecastTab}</span>
    </button>
  </div>
);

interface RevenueAnalyticsCardProps {
  activeView: RevenueAnalysisView;
  yoySeries: readonly RevenueYoyPoint[];
  regions: readonly RevenueRegionItem[];
  forecastSeries: readonly RevenueForecastPoint[];
  forecastTarget?: number;
  selectedRegionId: string;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
  onViewChange: (view: RevenueAnalysisView) => void;
  onSelectRegion: (region: RevenueRegionItem) => void;
  onSelectPoint?: (point: RevenueYoyPoint) => void;
}

const RevenueAnalyticsCard = (p: RevenueAnalyticsCardProps) => (
  <div
    data-slot="revenue-analytics-card"
    className={`${revenueHairlineCardClass} flex flex-col gap-3.5 p-4`}
  >
    <AnalyticsViewTabs activeView={p.activeView} labels={p.labels} onViewChange={p.onViewChange} />
    {p.activeView === "yoy" && (
      <RevenueYoyChart
        series={p.yoySeries}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectPoint={p.onSelectPoint}
      />
    )}
    {p.activeView === "region" && (
      <RevenueRegionBreakdown
        regions={p.regions}
        selectedRegionId={p.selectedRegionId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectRegion={p.onSelectRegion}
      />
    )}
    {p.activeView === "forecast" && (
      <RevenueForecastChart
        series={p.forecastSeries}
        target={p.forecastTarget}
        labels={p.labels}
        formatValue={p.formatValue}
      />
    )}
  </div>
);
const YoyChartHeader = ({
  activePoint,
  labels,
  formatValue,
}: {
  activePoint: RevenueYoyPoint | null;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
    <div className="flex items-center gap-4 text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-signal" />
        {labels.currentSeries}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="h-0.5 w-3.5 border-t border-dashed border-muted-foreground/60"
        />
        {labels.previousSeries}
      </span>
    </div>
    {activePoint && (
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-secondary/65 px-2.5 py-1 text-[11.5px] tabular-nums">
        <span className="text-muted-foreground">
          {labels.selectedPointPrefix} {activePoint.period}
        </span>
        <span className="font-semibold text-foreground">{formatValue(activePoint.current)}</span>
        <span className="text-muted-foreground">/ {formatValue(activePoint.previous)}</span>
        <span className="font-medium text-success">
          {labels.yoyDeltaLabel} {computeYoyPercent(activePoint.current, activePoint.previous)}
        </span>
      </div>
    )}
  </div>
);

const YoyGridTicks = ({
  ticks,
  formatValue,
}: {
  ticks: readonly { value: number; y: number }[];
  formatValue: (v: number) => string;
}) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={44}
          x2={REVENUE_CHART_W - 18}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.65}
          strokeWidth={1}
        />
        <text
          x={38}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {formatValue(tick.value)}
        </text>
      </g>
    ))}
  </>
);

interface YoyChartSvgProps {
  geo: {
    points: readonly YoyChartPointCoord[];
    ticks: readonly { value: number; y: number }[];
    currentPath: string;
    previousPath: string;
    areaPath: string;
  };
  activeId?: string;
  ariaLabel: string;
  formatValue: (v: number) => string;
}

const YoyPointNodes = ({
  points,
  activeId,
}: {
  points: readonly YoyChartPointCoord[];
  activeId?: string;
}) => (
  <>
    {points.map((coord) => {
      const isFocused = activeId === coord.point.id;
      return (
        <g key={coord.point.id}>
          <circle
            cx={coord.x}
            cy={coord.currentY}
            r={isFocused ? 4.5 : 3}
            fill={isFocused ? "var(--ui-signal)" : "var(--ui-card)"}
            stroke="var(--ui-signal)"
            strokeWidth={2}
          />
          <text
            x={coord.x}
            y={REVENUE_CHART_H - 8}
            textAnchor="middle"
            fill="var(--ui-muted-foreground)"
            fontSize={10}
          >
            {coord.point.period}
          </text>
        </g>
      );
    })}
  </>
);

const YoyChartSvg = ({ geo, activeId, ariaLabel, formatValue }: YoyChartSvgProps) => (
  <figure aria-label={ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${REVENUE_CHART_W} ${REVENUE_CHART_H}`}
      className="h-44 w-full overflow-visible"
    >
      <YoyGridTicks ticks={geo.ticks} formatValue={formatValue} />
      {geo.areaPath && <path d={geo.areaPath} fill="var(--ui-signal)" fillOpacity={0.1} />}
      <path
        d={geo.previousPath}
        fill="none"
        stroke="var(--ui-muted-foreground)"
        strokeOpacity={0.65}
        strokeWidth={1.5}
        strokeDasharray="4 4"
      />
      <path
        d={geo.currentPath}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <YoyPointNodes points={geo.points} activeId={activeId} />
    </svg>
  </figure>
);

const YoyPeriodPills = ({
  series,
  activeId,
  onSelect,
}: {
  series: readonly RevenueYoyPoint[];
  activeId?: string;
  onSelect: (point: RevenueYoyPoint) => void;
}) => (
  <div className="flex flex-wrap gap-1.5">
    {series.map((point) => {
      const active = activeId === point.id;
      return (
        <button
          key={point.id}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(point)}
          className={cn(
            "box-border cursor-pointer appearance-none rounded-md border-0 px-2 py-0.5 text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
            active
              ? "bg-signal/12 text-signal shadow-[0_0_0_0.5px_var(--ui-signal)]"
              : "bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground",
          )}
        >
          {point.period}
        </button>
      );
    })}
  </div>
);

const RevenueYoyChart = ({
  series,
  labels,
  formatValue,
  onSelectPoint,
}: {
  series: readonly RevenueYoyPoint[];
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
  onSelectPoint?: (point: RevenueYoyPoint) => void;
}) => {
  const [focusedId, setFocusedId] = useState<string>(series[series.length - 1]?.id ?? "");
  const geo = useMemo(() => computeYoyChartGeometry(series), [series]);
  const activePoint =
    series.find((item) => item.id === focusedId) ?? series[series.length - 1] ?? null;

  const handleSelect = (point: RevenueYoyPoint) => {
    setFocusedId(point.id);
    onSelectPoint?.(point);
  };

  return (
    <div data-slot="revenue-yoy-chart" className="flex flex-col gap-3">
      <YoyChartHeader activePoint={activePoint} labels={labels} formatValue={formatValue} />
      <YoyChartSvg
        geo={geo}
        activeId={activePoint?.id}
        ariaLabel={labels.yoyChartLabel}
        formatValue={formatValue}
      />
      <YoyPeriodPills series={series} activeId={activePoint?.id} onSelect={handleSelect} />
    </div>
  );
};
const RevenueKpiGrid = ({
  kpis,
  formatValue,
}: {
  kpis: readonly RevenueKpiMetric[];
  formatValue: (v: number) => string;
}) => (
  <div data-slot="revenue-kpi-grid" className="grid grid-cols-2 gap-2.5 @[680px]:grid-cols-4">
    {kpis.map((item) => (
      <div key={item.id} className={`${revenueHairlineCardClass} flex flex-col gap-1 p-3`}>
        <span className="text-[11px] text-muted-foreground">{item.label}</span>
        <div className="flex items-baseline justify-between gap-1.5">
          <span className="text-[16px] font-semibold tracking-tight text-foreground tabular-nums">
            {item.formattedValue ?? formatValue(item.value)}
          </span>
          <span className={revenueDeltaBadgeVariants({ trend: item.trend })}>{item.delta}</span>
        </div>
        {item.note && (
          <span className="truncate text-[10.5px] text-muted-foreground">{item.note}</span>
        )}
      </div>
    ))}
  </div>
);

interface AssistantTurnProps {
  message: RevenueChatMessage;
  activeView: RevenueAnalysisView;
  yoySeries: readonly RevenueYoyPoint[];
  regions: readonly RevenueRegionItem[];
  forecastSeries: readonly RevenueForecastPoint[];
  forecastTarget?: number;
  selectedRegionId: string;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
  onViewChange: (view: RevenueAnalysisView) => void;
  onSelectRegion: (region: RevenueRegionItem) => void;
  onSelectPoint?: (point: RevenueYoyPoint) => void;
}

const RevenueAssistantTurn = (p: AssistantTurnProps) => (
  <article data-slot="revenue-assistant-turn" className="flex flex-col gap-3">
    <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
      <LayoutGrid aria-hidden="true" className="size-3.5 text-signal" />
      <span className="font-medium text-foreground">{p.labels.analystRole}</span>
      {p.message.timestamp && (
        <span className="text-[11px] tabular-nums">{p.message.timestamp}</span>
      )}
    </div>
    <p className="m-0 text-[13px] leading-[1.65] text-foreground">{p.message.content}</p>
    {p.message.kpis && p.message.kpis.length > 0 && (
      <RevenueKpiGrid kpis={p.message.kpis} formatValue={p.formatValue} />
    )}
    {p.message.showAnalytics && (
      <RevenueAnalyticsCard
        activeView={p.activeView}
        yoySeries={p.yoySeries}
        regions={p.regions}
        forecastSeries={p.forecastSeries}
        forecastTarget={p.forecastTarget}
        selectedRegionId={p.selectedRegionId}
        labels={p.labels}
        formatValue={p.formatValue}
        onViewChange={p.onViewChange}
        onSelectRegion={p.onSelectRegion}
        onSelectPoint={p.onSelectPoint}
      />
    )}
    {p.message.insights && p.message.insights.length > 0 && (
      <ul className="m-0 flex list-disc flex-col gap-1 pl-4 text-[12px] leading-relaxed text-muted-foreground">
        {p.message.insights.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    )}
    {p.message.sourceNote && (
      <div className="text-[11px] text-muted-foreground">{p.message.sourceNote}</div>
    )}
  </article>
);

interface RevenueMessageStreamProps {
  messages: readonly RevenueChatMessage[];
  activeView: RevenueAnalysisView;
  yoySeries: readonly RevenueYoyPoint[];
  regions: readonly RevenueRegionItem[];
  forecastSeries: readonly RevenueForecastPoint[];
  forecastTarget?: number;
  selectedRegionId: string;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
  onViewChange: (view: RevenueAnalysisView) => void;
  onSelectRegion: (region: RevenueRegionItem) => void;
  onSelectPoint?: (point: RevenueYoyPoint) => void;
}

const RevenueMessageStream = (p: RevenueMessageStreamProps) => (
  <div className="mx-auto flex w-full max-w-[700px] flex-col gap-5">
    {p.messages.map((message) =>
      message.role === "user" ? (
        <div key={message.id} data-slot="revenue-user-turn" className="flex justify-end">
          <div className="max-w-[76%] rounded-2xl bg-secondary px-3.5 py-2 text-[13px] leading-relaxed text-foreground">
            <p className="m-0">{message.content}</p>
          </div>
        </div>
      ) : (
        <RevenueAssistantTurn
          key={message.id}
          message={message}
          activeView={p.activeView}
          yoySeries={p.yoySeries}
          regions={p.regions}
          forecastSeries={p.forecastSeries}
          forecastTarget={p.forecastTarget}
          selectedRegionId={p.selectedRegionId}
          labels={p.labels}
          formatValue={p.formatValue}
          onViewChange={p.onViewChange}
          onSelectRegion={p.onSelectRegion}
          onSelectPoint={p.onSelectPoint}
        />
      ),
    )}
  </div>
);

const FollowUpChips = ({
  items,
  label,
  onPick,
}: {
  items: readonly string[];
  label: string;
  onPick: (question: string) => void;
}) => (
  <div className="flex flex-wrap items-center gap-1.5" aria-label={label}>
    {items.map((question) => (
      <button
        key={question}
        type="button"
        onClick={() => onPick(question)}
        className={revenueChipButtonClass}
      >
        <span>{question}</span>
        <ArrowUpRight aria-hidden="true" className="size-3 text-muted-foreground" />
      </button>
    ))}
  </div>
);

const RevenueComposerToolbar = ({
  canSubmit,
  sendLabel,
}: {
  canSubmit: boolean;
  sendLabel: string;
}) => (
  <div className="mt-1.5 flex items-center justify-between gap-2">
    <div className="flex items-center gap-1">
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Plus className="size-3.5" />
      </span>
      <span className="inline-flex h-7 items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        <span>请求审批</span>
      </span>
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Mic className="size-3.5" />
      </span>
      <button
        type="submit"
        disabled={!canSubmit}
        aria-label={sendLabel}
        className={revenuePrimaryButtonClass}
      >
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  </div>
);

const RevenuePromptComposer = ({
  followUps,
  labels,
  onSubmitPrompt,
}: {
  followUps: readonly string[];
  labels: AiChatRevenueScreenLabels;
  onSubmitPrompt: (prompt: string) => void;
}) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSubmitPrompt(cleaned);
    setDraft("");
  };

  return (
    <div data-slot="revenue-prompt-composer" className="shrink-0 bg-card px-6 pt-1 pb-4">
      <div className="mx-auto flex w-full max-w-[700px] flex-col gap-2">
        {followUps.length > 0 && (
          <FollowUpChips items={followUps} label={labels.followUpHeading} onPick={onSubmitPrompt} />
        )}
        <form onSubmit={handleSubmit} className={revenueComposerCardClass}>
          <input
            type="text"
            aria-label={labels.composerLabel}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={labels.composerPlaceholder}
            className={revenueInputClass}
          />
          <RevenueComposerToolbar canSubmit={Boolean(draft.trim())} sendLabel={labels.sendAction} />
        </form>
      </div>
    </div>
  );
};
const EMPTY_DATA: AiChatRevenueScreenData = {
  title: "",
  messages: [],
  yoySeries: [],
  regions: [],
  forecastSeries: [],
};

const useRevenueControls = (
  props: AiChatRevenueScreenBaseProps,
  model: AiChatRevenueScreenData,
) => {
  const [activeView, setActiveView] = useRevenueControlledState<RevenueAnalysisView>(
    props.activeView,
    props.defaultActiveView ?? "yoy",
    props.onViewChange,
  );
  const [activeRange, setActiveRange] = useRevenueControlledState<string>(
    props.range,
    props.defaultRange ?? model.ranges?.[0]?.id ?? "90d",
    props.onRangeChange,
  );
  const [selectedRegionId, setSelectedRegionId] = useRevenueControlledState<string>(
    props.selectedRegionId,
    props.defaultSelectedRegionId ?? model.regions[0]?.id ?? "",
    undefined,
  );
  return {
    activeView,
    setActiveView,
    activeRange,
    setActiveRange,
    selectedRegionId,
    setSelectedRegionId,
  };
};

const useRevenueScreenState = <TSource,>(props: AiChatRevenueScreenProps<TSource>) => {
  const adapted = useAdaptedData<AiChatRevenueScreenData, TSource>(props);
  const model = adapted ?? EMPTY_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_REVENUE_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedStatus = resolveDataStatus(props.status, isRevenueScreenDataEmpty(adapted));
  const controls = useRevenueControls(props, model);
  const [extraMessages, setExtraMessages] = useState<RevenueChatMessage[]>([]);
  const allMessages = useMemo(
    () => [...model.messages, ...extraMessages],
    [model.messages, extraMessages],
  );
  const handleSelectRegion = (region: RevenueRegionItem) => {
    controls.setSelectedRegionId(region.id);
    props.onSelectRegion?.(region);
  };
  const handleSubmitPrompt = (prompt: string) => {
    setExtraMessages((prev) => [
      ...prev,
      {
        id: `user-followup-${prev.length + 1}`,
        role: "user",
        content: prompt,
        timestamp: labels.justNow,
      },
    ]);
    props.onSendPrompt?.(prompt, { range: controls.activeRange, view: controls.activeView });
  };
  return {
    model,
    labels,
    resolvedStatus,
    allMessages,
    handleSelectRegion,
    handleSubmitPrompt,
    ...controls,
  };
};

type RevenueDerivedState = ReturnType<typeof useRevenueScreenState>;

interface RevenueSurfaceProps {
  props: AiChatRevenueScreenBaseProps;
  s: RevenueDerivedState;
  uid: string;
  inShell: boolean;
  formatValue: (v: number) => string;
}

const RevenueScrollThread = ({
  props,
  s,
  uid,
  formatValue,
}: Omit<RevenueSurfaceProps, "inShell">) => (
  <section
    aria-label={`${s.labels.threadRegion} (${uid})`}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={revenueScrollAreaClass}
  >
    <RevenueMessageStream
      messages={s.allMessages}
      activeView={s.activeView}
      yoySeries={s.model.yoySeries}
      regions={s.model.regions}
      forecastSeries={s.model.forecastSeries}
      forecastTarget={s.model.forecastTarget}
      selectedRegionId={s.selectedRegionId}
      labels={s.labels}
      formatValue={formatValue}
      onViewChange={s.setActiveView}
      onSelectRegion={s.handleSelectRegion}
      onSelectPoint={props.onSelectPoint}
    />
  </section>
);

const RevenueScreenSurface = ({ props, s, uid, inShell, formatValue }: RevenueSurfaceProps) => (
  <div
    data-slot="ai-chat-revenue-screen-body"
    data-view={s.activeView}
    data-range={s.activeRange}
    className={revenueScreenRootVariants({ inShell })}
  >
    <DataState
      status={s.resolvedStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={s.labels}
      className="flex min-h-0 flex-1 flex-col"
    >
      <RevenueHeaderBar
        title={s.model.title}
        subtitle={s.model.subtitle}
        datasetLabel={s.model.datasetLabel}
        ranges={s.model.ranges ?? []}
        activeRange={s.activeRange}
        labels={s.labels}
        onRangeChange={s.setActiveRange}
        onExport={props.onExport ? () => props.onExport?.(s.activeView, s.activeRange) : undefined}
      />
      <RevenueScrollThread props={props} s={s} uid={uid} formatValue={formatValue} />
      <RevenuePromptComposer
        followUps={s.model.followUps ?? []}
        labels={s.labels}
        onSubmitPrompt={s.handleSubmitPrompt}
      />
    </DataState>
  </div>
);

export const AiChatRevenueScreen = <TSource = AiChatRevenueScreenData,>(
  props: AiChatRevenueScreenProps<TSource>,
) => {
  const uid = useId();
  const inShell = Boolean(props.shell);
  const formatValue = props.formatValue ?? defaultFormatRevenueValue;
  const s = useRevenueScreenState(props);
  const body = (
    <RevenueScreenSurface
      props={props}
      s={s}
      uid={uid}
      inShell={inShell}
      formatValue={formatValue}
    />
  );

  return (
    <div
      {...stripRevenueControlProps(props)}
      data-slot="ai-chat-revenue-screen"
      data-status={s.resolvedStatus}
      data-shell={props.shell || "none"}
      aria-busy={s.resolvedStatus === "loading" || undefined}
      className={cn("w-full min-w-0", props.className)}
    >
      {props.shell ? (
        <AppShell
          frame={props.shell}
          data={props.shellData}
          defaultSidebarCollapsed
          showWorkspace={false}
          header={false}
        >
          {body}
        </AppShell>
      ) : (
        body
      )}
    </div>
  );
};
