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
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BarChart3,
  Calendar,
  Download,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const analyticsRootVariants = cva(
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

export const analyticsDeltaBadgeVariants = cva(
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

export const analyticsChannelBtnVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-lg border-0 p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/75 text-foreground shadow-[0_0_0_1px_var(--ui-ring)]",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/45",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const analyticsSegmentToneVariants = cva(
  "shrink-0 transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        primary: "bg-primary",
        success: "bg-success",
        warning: "bg-warning",
        muted: "bg-muted-foreground",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const analyticsProductRowVariants = cva(
  "border-b border-border/50 transition-colors duration-(--ui-duration-fast) last:border-b-0 motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/75",
        false: "bg-transparent even:bg-secondary/35 hover:bg-secondary/55",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const analyticsTrendPillVariants = cva(
  "box-border cursor-pointer appearance-none rounded-md border-0 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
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

export const analyticsHeaderClass =
  "sticky top-0 z-(--ui-z-sticky) box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const analyticsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-5";

export const analyticsCardClass =
  "box-border flex min-w-0 flex-col gap-3.5 rounded-xl bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const analyticsSelectClass =
  "box-border h-7 min-w-[116px] cursor-pointer rounded-md border-0 bg-card px-2 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const analyticsPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const analyticsGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export type AnalyticsBreakdownTone = "primary" | "success" | "warning" | "muted";
export type AnalyticsProductSortKey = "revenue" | "units" | "conversionRate" | "growthPercent";
export type AnalyticsSortDirection = "asc" | "desc";

export interface AnalyticsPeriodOption {
  id: string;
  label: string;
}

export interface AnalyticsKpiItem {
  id: string;
  label: string;
  value: number;
  formattedValue?: string;
  deltaPercent: number;
  comparisonLabel?: string;
  kind?: "currency" | "number" | "percent";
}

export interface AnalyticsChannelItem {
  id: string;
  name: string;
  revenue: number;
  sharePercent: number;
  deltaPercent: number;
  orders?: number;
}

export interface AnalyticsBreakdownSegment {
  id: string;
  label: string;
  value: number;
  sharePercent: number;
  deltaPercent?: number;
  tone?: AnalyticsBreakdownTone;
}

export interface AnalyticsProductItem {
  id: string;
  name: string;
  category: string;
  channelId?: string;
  revenue: number;
  units: number;
  conversionRate: number;
  growthPercent: number;
}

export interface AnalyticsWeeklyPoint {
  id: string;
  week: string;
  revenue: number;
  previousRevenue?: number;
}

export interface AnalyticsExportPayload {
  period: string;
  channelId: string | null;
}

export interface AnalyticsScreenData {
  title?: string;
  subtitle?: string;
  periods?: readonly AnalyticsPeriodOption[];
  defaultPeriod?: string;
  kpis: readonly AnalyticsKpiItem[];
  channels: readonly AnalyticsChannelItem[];
  breakdown: readonly AnalyticsBreakdownSegment[];
  products: readonly AnalyticsProductItem[];
  weeklyTrend: readonly AnalyticsWeeklyPoint[];
}

export interface AnalyticsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  periodFilterLabel: string;
  exportReportAction: string;
  kpiSectionLabel: string;
  channelsHeading: string;
  channelsSubtitle: string;
  allChannelsAction: string;
  ordersSuffix: string;
  channelBarAriaLabel: (name: string, value: string, share: string) => string;
  breakdownHeading: string;
  breakdownSubtitle: string;
  breakdownBarAriaLabel: string;
  productsHeading: string;
  productsFilteredBadge: (channelName: string) => string;
  productsCountSummary: (count: string) => string;
  productsEmptyFilterHint: string;
  productColName: string;
  productColRevenue: string;
  productColUnits: string;
  productColConversion: string;
  productColGrowth: string;
  selectProductAriaLabel: (name: string) => string;
  trendHeading: string;
  trendSubtitle: string;
  trendChartAriaLabel: string;
  currentSeriesLabel: string;
  previousSeriesLabel: string;
  focusedWeekPrefix: string;
}

export interface AnalyticsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  period?: string;
  defaultPeriod?: string;
  selectedChannelId?: string | null;
  defaultSelectedChannelId?: string | null;
  selectedProductId?: string;
  defaultSelectedProductId?: string;
  sortKey?: AnalyticsProductSortKey;
  defaultSortKey?: AnalyticsProductSortKey;
  sortDirection?: AnalyticsSortDirection;
  defaultSortDirection?: AnalyticsSortDirection;
  onPeriodChange?: (periodId: string) => void;
  onExportReport?: (payload: AnalyticsExportPayload) => void;
  onSelectChannel?: (channel: AnalyticsChannelItem | null) => void;
  onSelectProduct?: (product: AnalyticsProductItem) => void;
  onSortChange?: (key: AnalyticsProductSortKey, direction: AnalyticsSortDirection) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AnalyticsScreenLabels>;
}

export type AnalyticsScreenProps<TSource = AnalyticsScreenData> = AnalyticsScreenBaseProps &
  DataSourceProps<AnalyticsScreenData, TSource>;
const ANALYTICS_TREND_W = 600;
const ANALYTICS_TREND_H = 210;
const PAD_L = 52;
const PAD_R = 20;
const PAD_T = 16;
const PAD_B = 30;

const DEFAULT_ANALYTICS_LABELS: AnalyticsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "营收与增长分析",
  defaultSubtitle: "聚合核心经营指标、渠道贡献、营收结构拆解、热销产品与周度趋势变化。",
  periodFilterLabel: "统计周期",
  exportReportAction: "导出报表",
  kpiSectionLabel: "核心经营指标",
  channelsHeading: "渠道营收拆分",
  channelsSubtitle: "点击渠道筛选下方热销产品排行榜",
  allChannelsAction: "全部渠道",
  ordersSuffix: "单",
  channelBarAriaLabel: (name, value, share) => `${name}，营收 ${value}，占比 ${share}`,
  breakdownHeading: "营收结构拆解",
  breakdownSubtitle: "按业务形态与订阅构成展示整体收入占比",
  breakdownBarAriaLabel: "营收结构堆叠占比条",
  productsHeading: "热销产品排行榜",
  productsFilteredBadge: (channelName) => `渠道筛选：${channelName}`,
  productsCountSummary: (count) => `共 ${count} 款产品`,
  productsEmptyFilterHint: "当前筛选渠道下暂无对应产品，可切换回全部渠道查看完整榜单。",
  productColName: "产品名称",
  productColRevenue: "营收",
  productColUnits: "销量",
  productColConversion: "转化率",
  productColGrowth: "环比",
  selectProductAriaLabel: (name) => `选择产品「${name}」`,
  trendHeading: "周度营收趋势",
  trendSubtitle: "点击周次聚焦查看当周营收与上期对比",
  trendChartAriaLabel: "周度营收趋势折线图",
  currentSeriesLabel: "本期营收",
  previousSeriesLabel: "上期对照",
  focusedWeekPrefix: "聚焦周期",
};

const isAnalyticsDataEmpty = (data?: AnalyticsScreenData): boolean => {
  if (!data) return true;
  return (
    data.kpis.length === 0 &&
    data.channels.length === 0 &&
    data.products.length === 0 &&
    data.weeklyTrend.length === 0
  );
};

const defaultFormatAnalyticsCurrency = (value: number): string => {
  const abs = Math.abs(value);
  if (abs >= 10000) return `¥${(value / 10000).toFixed(1)}万`;
  return `¥${new Intl.NumberFormat().format(Math.round(value))}`;
};

const formatAnalyticsCurrency = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : defaultFormatAnalyticsCurrency(value);

const formatAnalyticsKpiValue = (
  item: AnalyticsKpiItem,
  formatter?: (val: number) => string,
): string => {
  if (item.formattedValue) return item.formattedValue;
  if (item.kind === "percent") return `${item.value.toFixed(1)}%`;
  if (item.kind === "number") return new Intl.NumberFormat().format(item.value);
  return formatAnalyticsCurrency(item.value, formatter);
};

const formatAnalyticsDelta = (delta: number): string => {
  if (delta > 0) return `+${delta.toFixed(1)}%`;
  return `${delta.toFixed(1)}%`;
};

const resolveAnalyticsDirection = (delta: number): "up" | "down" | "flat" => {
  if (delta > 0) return "up";
  if (delta < 0) return "down";
  return "flat";
};

const filterAndSortAnalyticsProducts = (
  products: readonly AnalyticsProductItem[],
  channelId: string | null,
  sortKey: AnalyticsProductSortKey,
  sortDirection: AnalyticsSortDirection,
): readonly AnalyticsProductItem[] => {
  const scoped = channelId
    ? products.filter((item) => !item.channelId || item.channelId === channelId)
    : [...products];
  const factor = sortDirection === "asc" ? 1 : -1;
  const sorted = [...scoped];
  sorted.sort((a, b) => (a[sortKey] - b[sortKey]) * factor);
  return sorted;
};

interface AnalyticsTrendPointCoord {
  point: AnalyticsWeeklyPoint;
  x: number;
  y: number;
  previousY?: number;
}

const toAnalyticsSvgPath = (coords: readonly { x: number; y: number }[]): string =>
  coords
    .map((pt, index) => `${index === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

const computeAnalyticsTrendGeometry = (series: readonly AnalyticsWeeklyPoint[]) => {
  const values = series.flatMap((item) =>
    item.previousRevenue !== undefined ? [item.revenue, item.previousRevenue] : [item.revenue],
  );
  const maxRaw = values.length > 0 ? Math.max(...values) : 100;
  const minRaw = values.length > 0 ? Math.min(...values) : 0;
  const low = Math.max(0, Math.floor(minRaw * 0.8));
  const high = Math.max(low + 10, Math.ceil(maxRaw * 1.12));
  const span = high - low;
  const innerW = ANALYTICS_TREND_W - PAD_L - PAD_R;
  const innerH = ANALYTICS_TREND_H - PAD_T - PAD_B;
  const toY = (val: number) => PAD_T + innerH - ((val - low) / span) * innerH;
  const toX = (idx: number) =>
    series.length <= 1 ? PAD_L + innerW / 2 : PAD_L + (idx / (series.length - 1)) * innerW;

  const points: AnalyticsTrendPointCoord[] = series.map((point, index) => ({
    point,
    x: toX(index),
    y: toY(point.revenue),
    previousY: point.previousRevenue !== undefined ? toY(point.previousRevenue) : undefined,
  }));
  const currentPath = toAnalyticsSvgPath(points.map((pt) => ({ x: pt.x, y: pt.y })));
  const prevPoints = points
    .filter(
      (pt): pt is AnalyticsTrendPointCoord & { previousY: number } => pt.previousY !== undefined,
    )
    .map((pt) => ({ x: pt.x, y: pt.previousY }));
  const previousPath = toAnalyticsSvgPath(prevPoints);
  const first = points[0];
  const last = points[points.length - 1];
  const baselineY = PAD_T + innerH;
  const areaPath =
    first && last
      ? `${currentPath} L${last.x.toFixed(1)},${baselineY.toFixed(1)} L${first.x.toFixed(1)},${baselineY.toFixed(1)} Z`
      : "";
  const ticks = [0, 0.5, 1].map((ratio) => {
    const value = low + span * ratio;
    return { value, y: toY(value) };
  });

  return { points, ticks, currentPath, previousPath, areaPath };
};

const computeAnalyticsPointDelta = (current: number, previous?: number): number | null => {
  if (previous === undefined || previous <= 0) return null;
  return ((current - previous) / previous) * 100;
};

const useAnalyticsControlledState = <T,>(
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

const stripAnalyticsProps = (
  props: AnalyticsScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedChannelId: _sci,
    defaultSelectedChannelId: _dsci,
    selectedProductId: _spi,
    defaultSelectedProductId: _dspi,
    sortKey: _sk,
    defaultSortKey: _dsk,
    sortDirection: _sdn,
    defaultSortDirection: _dsdn,
    onPeriodChange: _opc,
    onExportReport: _oer,
    onSelectChannel: _osc,
    onSelectProduct: _osp,
    onSortChange: _osrt,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const AnalyticsPeriodSelect = ({
  periods,
  selectedPeriod,
  label,
  onPeriodChange,
}: {
  periods: readonly AnalyticsPeriodOption[];
  selectedPeriod: string;
  label: string;
  onPeriodChange: (periodId: string) => void;
}) => {
  const periodId = useId();
  if (periods.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5">
      <label
        htmlFor={periodId}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
      >
        <Calendar className="size-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </label>
      <select
        id={periodId}
        value={selectedPeriod}
        onChange={(event) => onPeriodChange(event.target.value)}
        className={analyticsSelectClass}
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

const AnalyticsKpiCard = ({
  item,
  formatValue,
}: {
  item: AnalyticsKpiItem;
  formatValue?: (val: number) => string;
}) => {
  const direction = resolveAnalyticsDirection(item.deltaPercent);
  return (
    <article
      data-slot="analytics-kpi-card"
      className="box-border flex min-w-0 flex-col gap-2 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11.5px] font-medium text-muted-foreground">
          {item.label}
        </span>
        <span className={analyticsDeltaBadgeVariants({ direction })}>
          {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
          {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
          {formatAnalyticsDelta(item.deltaPercent)}
        </span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {formatAnalyticsKpiValue(item, formatValue)}
        </span>
        {item.comparisonLabel && (
          <span className="truncate font-mono text-[10.5px] text-muted-foreground tabular-nums">
            {item.comparisonLabel}
          </span>
        )}
      </div>
    </article>
  );
};

interface AnalyticsKpiGridProps {
  kpis: readonly AnalyticsKpiItem[];
  sectionLabel: string;
  formatValue?: (val: number) => string;
}

const AnalyticsKpiGrid = ({ kpis, sectionLabel, formatValue }: AnalyticsKpiGridProps) => {
  if (kpis.length === 0) return null;
  return (
    <section
      aria-label={sectionLabel}
      data-slot="analytics-kpi-grid"
      className="grid grid-cols-1 gap-3 @[560px]:grid-cols-2 @[960px]:grid-cols-4"
    >
      {kpis.map((item) => (
        <AnalyticsKpiCard key={item.id} item={item} formatValue={formatValue} />
      ))}
    </section>
  );
};

interface AnalyticsHeaderProps {
  title?: string;
  subtitle?: string;
  periods: readonly AnalyticsPeriodOption[];
  selectedPeriod: string;
  labels: AnalyticsScreenLabels;
  onPeriodChange: (periodId: string) => void;
  onExportReport: () => void;
}

const AnalyticsHeader = (props: AnalyticsHeaderProps) => (
  <header data-slot="analytics-header" className={analyticsHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <BarChart3 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
          {props.title ?? props.labels.defaultTitle}
        </h2>
      </div>
      <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[920px]:inline">
        {props.subtitle ?? props.labels.defaultSubtitle}
      </p>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <AnalyticsPeriodSelect
        periods={props.periods}
        selectedPeriod={props.selectedPeriod}
        label={props.labels.periodFilterLabel}
        onPeriodChange={props.onPeriodChange}
      />
      <button
        type="button"
        data-slot="analytics-export-btn"
        onClick={props.onExportReport}
        className={analyticsPrimaryBtnClass}
      >
        <Download className="size-3.5" aria-hidden="true" />
        {props.labels.exportReportAction}
      </button>
    </div>
  </header>
);
const BREAKDOWN_TONES: readonly AnalyticsBreakdownTone[] = [
  "primary",
  "success",
  "warning",
  "muted",
];

const AnalyticsChannelRowMetrics = ({
  formattedRevenue,
  shareText,
  deltaPercent,
}: {
  formattedRevenue: string;
  shareText: string;
  deltaPercent: number;
}) => {
  const direction = resolveAnalyticsDirection(deltaPercent);
  return (
    <div className="flex items-center gap-2 font-mono tabular-nums">
      <span className="text-xs font-semibold text-foreground">{formattedRevenue}</span>
      <span className="text-[11px] text-muted-foreground">{shareText}</span>
      <span className={analyticsDeltaBadgeVariants({ direction })}>
        {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
        {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
        {formatAnalyticsDelta(deltaPercent)}
      </span>
    </div>
  );
};

interface AnalyticsChannelRowProps {
  channel: AnalyticsChannelItem;
  maxRevenue: number;
  selected: boolean;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: () => void;
}

const AnalyticsChannelRow = (props: AnalyticsChannelRowProps) => {
  const formattedRevenue = formatAnalyticsCurrency(props.channel.revenue, props.formatValue);
  const shareText = `${props.channel.sharePercent.toFixed(1)}%`;
  const widthPct = Math.max(
    8,
    Math.min(100, Math.round((props.channel.revenue / props.maxRevenue) * 100)),
  );

  return (
    <button
      type="button"
      aria-pressed={props.selected}
      aria-label={props.labels.channelBarAriaLabel(props.channel.name, formattedRevenue, shareText)}
      data-slot="analytics-channel-item"
      onClick={props.onSelect}
      className={analyticsChannelBtnVariants({ selected: props.selected })}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">{props.channel.name}</span>
          {props.channel.orders !== undefined && (
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {new Intl.NumberFormat().format(props.channel.orders)} {props.labels.ordersSuffix}
            </span>
          )}
        </div>
        <AnalyticsChannelRowMetrics
          formattedRevenue={formattedRevenue}
          shareText={shareText}
          deltaPercent={props.channel.deltaPercent}
        />
      </div>
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          style={{ width: `${widthPct}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none"
        />
      </div>
    </button>
  );
};

const AnalyticsChannelPanel = (props: {
  channels: readonly AnalyticsChannelItem[];
  selectedChannelId: string | null;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onToggleChannel: (channel: AnalyticsChannelItem) => void;
  onClearChannel: () => void;
}) => {
  const maxRevenue = Math.max(1, ...props.channels.map((item) => item.revenue));
  return (
    <section data-slot="analytics-channels-panel" className={analyticsCardClass}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-[13px] font-semibold text-foreground">
            {props.labels.channelsHeading}
          </h2>
          <p className="m-0 text-[11px] text-muted-foreground">{props.labels.channelsSubtitle}</p>
        </div>
        {props.selectedChannelId && (
          <button type="button" onClick={props.onClearChannel} className={analyticsGhostBtnClass}>
            {props.labels.allChannelsAction}
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {props.channels.map((channel) => (
          <AnalyticsChannelRow
            key={channel.id}
            channel={channel}
            maxRevenue={maxRevenue}
            selected={channel.id === props.selectedChannelId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={() => props.onToggleChannel(channel)}
          />
        ))}
      </div>
    </section>
  );
};

const AnalyticsBreakdownRow = ({
  segment,
  tone,
  formatValue,
}: {
  segment: AnalyticsBreakdownSegment;
  tone: AnalyticsBreakdownTone;
  formatValue?: (val: number) => string;
}) => {
  const direction =
    segment.deltaPercent !== undefined ? resolveAnalyticsDirection(segment.deltaPercent) : null;
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 px-2.5 py-2 even:bg-secondary/35 last:border-b-0">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn("size-2 rounded-full", analyticsSegmentToneVariants({ tone }))}
        />
        <span className="text-xs font-medium text-foreground">{segment.label}</span>
      </div>
      <div className="flex items-center gap-2.5 font-mono text-xs tabular-nums">
        <span className="font-semibold text-foreground">
          {formatAnalyticsCurrency(segment.value, formatValue)}
        </span>
        <span className="text-muted-foreground">{segment.sharePercent.toFixed(1)}%</span>
        {segment.deltaPercent !== undefined && direction && (
          <span className={analyticsDeltaBadgeVariants({ direction })}>
            {formatAnalyticsDelta(segment.deltaPercent)}
          </span>
        )}
      </div>
    </li>
  );
};

const AnalyticsBreakdownPanel = ({
  breakdown,
  labels,
  formatValue,
}: {
  breakdown: readonly AnalyticsBreakdownSegment[];
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <section data-slot="analytics-breakdown-panel" className={analyticsCardClass}>
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.breakdownHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{labels.breakdownSubtitle}</p>
    </div>
    <figure
      aria-label={labels.breakdownBarAriaLabel}
      className="m-0 flex h-2.5 w-full overflow-hidden rounded-full bg-secondary"
    >
      {breakdown.map((segment, index) => {
        const tone = segment.tone ?? BREAKDOWN_TONES[index % BREAKDOWN_TONES.length] ?? "primary";
        return (
          <div
            key={segment.id}
            style={{ width: `${Math.max(2, segment.sharePercent)}%` }}
            className={cn(
              "h-full border-r border-card last:border-r-0",
              analyticsSegmentToneVariants({ tone }),
            )}
          />
        );
      })}
    </figure>
    <ul className="m-0 flex list-none flex-col overflow-hidden rounded-lg p-0 shadow-[0_0_0_0.5px_var(--ui-border)]">
      {breakdown.map((segment, index) => (
        <AnalyticsBreakdownRow
          key={segment.id}
          segment={segment}
          tone={segment.tone ?? BREAKDOWN_TONES[index % BREAKDOWN_TONES.length] ?? "primary"}
          formatValue={formatValue}
        />
      ))}
    </ul>
  </section>
);

interface AnalyticsChannelsBreakdownProps {
  channels: readonly AnalyticsChannelItem[];
  breakdown: readonly AnalyticsBreakdownSegment[];
  selectedChannelId: string | null;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onToggleChannel: (channel: AnalyticsChannelItem) => void;
  onClearChannel: () => void;
}

const AnalyticsChannelsBreakdown = (props: AnalyticsChannelsBreakdownProps) => (
  <div className="grid grid-cols-1 gap-4 @[880px]:grid-cols-2">
    <AnalyticsChannelPanel
      channels={props.channels}
      selectedChannelId={props.selectedChannelId}
      labels={props.labels}
      formatValue={props.formatValue}
      onToggleChannel={props.onToggleChannel}
      onClearChannel={props.onClearChannel}
    />
    <AnalyticsBreakdownPanel
      breakdown={props.breakdown}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </div>
);
const AnalyticsSortHeader = ({
  colKey,
  label,
  activeKey,
  direction,
  onSort,
}: {
  colKey: AnalyticsProductSortKey;
  label: string;
  activeKey: AnalyticsProductSortKey;
  direction: AnalyticsSortDirection;
  onSort: (key: AnalyticsProductSortKey) => void;
}) => {
  const isActive = activeKey === colKey;
  const ariaSort = isActive ? (direction === "asc" ? "ascending" : "descending") : "none";
  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className="px-2.5 py-2 text-right text-[11px] font-medium text-muted-foreground"
    >
      <button
        type="button"
        onClick={() => onSort(colKey)}
        className="box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent p-0 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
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

const AnalyticsProductNameCell = ({
  product,
  rank,
  selected,
  ariaLabel,
  onSelect,
}: {
  product: AnalyticsProductItem;
  rank: number;
  selected: boolean;
  ariaLabel: string;
  onSelect: (product: AnalyticsProductItem) => void;
}) => (
  <td className="px-2.5 py-2">
    <button
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={() => onSelect(product)}
      className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-secondary font-mono text-[10.5px] font-semibold text-muted-foreground tabular-nums">
        {rank}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-xs font-medium text-foreground">{product.name}</span>
        <span className="truncate text-[10.5px] text-muted-foreground">{product.category}</span>
      </span>
    </button>
  </td>
);

const AnalyticsProductRow = (props: {
  product: AnalyticsProductItem;
  rank: number;
  selected: boolean;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: (product: AnalyticsProductItem) => void;
}) => {
  const direction = resolveAnalyticsDirection(props.product.growthPercent);
  return (
    <tr
      data-slot="analytics-product-row"
      data-selected={props.selected ? "true" : undefined}
      className={analyticsProductRowVariants({ selected: props.selected })}
    >
      <AnalyticsProductNameCell
        product={props.product}
        rank={props.rank}
        selected={props.selected}
        ariaLabel={props.labels.selectProductAriaLabel(props.product.name)}
        onSelect={props.onSelect}
      />
      <td className="px-2.5 py-2 text-right font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatAnalyticsCurrency(props.product.revenue, props.formatValue)}
      </td>
      <td className="px-2.5 py-2 text-right font-mono text-xs text-foreground tabular-nums">
        {new Intl.NumberFormat().format(props.product.units)}
      </td>
      <td className="px-2.5 py-2 text-right font-mono text-xs text-muted-foreground tabular-nums">
        {props.product.conversionRate.toFixed(1)}%
      </td>
      <td className="px-2.5 py-2 text-right">
        <span className={analyticsDeltaBadgeVariants({ direction })}>
          {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
          {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
          {formatAnalyticsDelta(props.product.growthPercent)}
        </span>
      </td>
    </tr>
  );
};

const AnalyticsProductsTableHeader = ({
  activeChannelName,
  count,
  labels,
  onClearChannel,
}: {
  activeChannelName: string | null;
  count: number;
  labels: AnalyticsScreenLabels;
  onClearChannel: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.productsHeading}</h2>
      {activeChannelName && (
        <span className="inline-flex items-center rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium text-foreground">
          {labels.productsFilteredBadge(activeChannelName)}
        </span>
      )}
    </div>
    <div className="flex items-center gap-2">
      {activeChannelName && (
        <button type="button" onClick={onClearChannel} className={analyticsGhostBtnClass}>
          {labels.allChannelsAction}
        </button>
      )}
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {labels.productsCountSummary(String(count))}
      </span>
    </div>
  </div>
);

const AnalyticsProductsThead = ({
  sortKey,
  sortDirection,
  labels,
  onSort,
}: {
  sortKey: AnalyticsProductSortKey;
  sortDirection: AnalyticsSortDirection;
  labels: AnalyticsScreenLabels;
  onSort: (key: AnalyticsProductSortKey) => void;
}) => {
  const columns: { key: AnalyticsProductSortKey; label: string }[] = [
    { key: "revenue", label: labels.productColRevenue },
    { key: "units", label: labels.productColUnits },
    { key: "conversionRate", label: labels.productColConversion },
    { key: "growthPercent", label: labels.productColGrowth },
  ];
  return (
    <thead>
      <tr className="border-b border-border/60 bg-card">
        <th scope="col" className="px-2.5 py-2 text-[11px] font-medium text-muted-foreground">
          {labels.productColName}
        </th>
        {columns.map((col) => (
          <AnalyticsSortHeader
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

const AnalyticsProductsGrid = (props: {
  products: readonly AnalyticsProductItem[];
  selectedProductId: string;
  sortKey: AnalyticsProductSortKey;
  sortDirection: AnalyticsSortDirection;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSort: (key: AnalyticsProductSortKey) => void;
  onSelectProduct: (product: AnalyticsProductItem) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="min-w-0 flex-1 overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <table className="w-full border-collapse text-left">
      <AnalyticsProductsThead
        sortKey={props.sortKey}
        sortDirection={props.sortDirection}
        labels={props.labels}
        onSort={props.onSort}
      />
      <tbody>
        {props.products.map((product, index) => (
          <AnalyticsProductRow
            key={product.id}
            product={product}
            rank={index + 1}
            selected={product.id === props.selectedProductId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={props.onSelectProduct}
          />
        ))}
      </tbody>
    </table>
  </div>
);

interface AnalyticsProductsTableProps {
  products: readonly AnalyticsProductItem[];
  activeChannelName: string | null;
  selectedProductId: string;
  sortKey: AnalyticsProductSortKey;
  sortDirection: AnalyticsSortDirection;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSort: (key: AnalyticsProductSortKey) => void;
  onSelectProduct: (product: AnalyticsProductItem) => void;
  onClearChannel: () => void;
}

const AnalyticsProductsTable = (props: AnalyticsProductsTableProps) => (
  <section data-slot="analytics-products-table" className={analyticsCardClass}>
    <AnalyticsProductsTableHeader
      activeChannelName={props.activeChannelName}
      count={props.products.length}
      labels={props.labels}
      onClearChannel={props.onClearChannel}
    />
    {props.products.length === 0 ? (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-secondary/35 p-3.5">
        <p className="m-0 text-xs text-muted-foreground">{props.labels.productsEmptyFilterHint}</p>
        {props.activeChannelName && (
          <button type="button" onClick={props.onClearChannel} className={analyticsGhostBtnClass}>
            {props.labels.allChannelsAction}
          </button>
        )}
      </div>
    ) : (
      <AnalyticsProductsGrid
        products={props.products}
        selectedProductId={props.selectedProductId}
        sortKey={props.sortKey}
        sortDirection={props.sortDirection}
        labels={props.labels}
        formatValue={props.formatValue}
        onSort={props.onSort}
        onSelectProduct={props.onSelectProduct}
      />
    )}
  </section>
);
const AnalyticsTrendTicks = ({
  ticks,
  formatValue,
}: {
  ticks: readonly { value: number; y: number }[];
  formatValue?: (val: number) => string;
}) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={52}
          x2={ANALYTICS_TREND_W - 20}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.65}
          strokeWidth={1}
        />
        <text
          x={46}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {formatAnalyticsCurrency(tick.value, formatValue)}
        </text>
      </g>
    ))}
  </>
);

const AnalyticsTrendNodes = ({
  points,
  activeId,
}: {
  points: readonly AnalyticsTrendPointCoord[];
  activeId?: string;
}) => (
  <>
    {points.map((coord) => {
      const focused = coord.point.id === activeId;
      return (
        <g key={coord.point.id}>
          <circle
            cx={coord.x}
            cy={coord.y}
            r={focused ? 4.5 : 3}
            fill={focused ? "var(--ui-primary)" : "var(--ui-card)"}
            stroke="var(--ui-primary)"
            strokeWidth={2}
          />
          <text
            x={coord.x}
            y={ANALYTICS_TREND_H - 8}
            textAnchor="middle"
            fill="var(--ui-muted-foreground)"
            fontSize={10}
          >
            {coord.point.week}
          </text>
        </g>
      );
    })}
  </>
);

const AnalyticsTrendSvg = ({
  geo,
  activeId,
  ariaLabel,
  formatValue,
}: {
  geo: {
    points: readonly AnalyticsTrendPointCoord[];
    ticks: readonly { value: number; y: number }[];
    currentPath: string;
    previousPath: string;
    areaPath: string;
  };
  activeId?: string;
  ariaLabel: string;
  formatValue?: (val: number) => string;
}) => (
  <figure aria-label={ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${ANALYTICS_TREND_W} ${ANALYTICS_TREND_H}`}
      className="h-52 w-full overflow-visible"
    >
      <AnalyticsTrendTicks ticks={geo.ticks} formatValue={formatValue} />
      {geo.areaPath && <path d={geo.areaPath} fill="var(--ui-primary)" fillOpacity={0.07} />}
      {geo.previousPath && (
        <path
          d={geo.previousPath}
          fill="none"
          stroke="var(--ui-muted-foreground)"
          strokeOpacity={0.7}
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
      )}
      {geo.currentPath && (
        <path
          d={geo.currentPath}
          fill="none"
          stroke="var(--ui-primary)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <AnalyticsTrendNodes points={geo.points} activeId={activeId} />
    </svg>
  </figure>
);

const AnalyticsTrendFocusBadge = ({
  activePoint,
  labels,
  formatValue,
}: {
  activePoint: AnalyticsWeeklyPoint;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const delta = computeAnalyticsPointDelta(activePoint.revenue, activePoint.previousRevenue);
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md bg-secondary/55 px-2 py-1 font-mono text-[11px] tabular-nums">
      <span className="font-sans text-muted-foreground">
        {labels.focusedWeekPrefix} {activePoint.week}
      </span>
      <span className="font-semibold text-foreground">
        {formatAnalyticsCurrency(activePoint.revenue, formatValue)}
      </span>
      {activePoint.previousRevenue !== undefined && (
        <span className="text-muted-foreground">
          / {formatAnalyticsCurrency(activePoint.previousRevenue, formatValue)}
        </span>
      )}
      {delta !== null && (
        <span
          className={analyticsDeltaBadgeVariants({ direction: resolveAnalyticsDirection(delta) })}
        >
          {formatAnalyticsDelta(delta)}
        </span>
      )}
    </div>
  );
};

const AnalyticsTrendSummaryBar = ({
  activePoint,
  hasPrevious,
  labels,
  formatValue,
}: {
  activePoint: AnalyticsWeeklyPoint | null;
  hasPrevious: boolean;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
    <div className="flex items-center gap-3.5 text-[11.5px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-primary" />
        {labels.currentSeriesLabel}
      </span>
      {hasPrevious && (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-0.5 w-3.5 border-t border-dashed border-border" />
          {labels.previousSeriesLabel}
        </span>
      )}
    </div>
    {activePoint && (
      <AnalyticsTrendFocusBadge
        activePoint={activePoint}
        labels={labels}
        formatValue={formatValue}
      />
    )}
  </div>
);

interface AnalyticsWeeklyTrendChartProps {
  series: readonly AnalyticsWeeklyPoint[];
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}

const AnalyticsWeeklyTrendChart = ({
  series,
  labels,
  formatValue,
}: AnalyticsWeeklyTrendChartProps) => {
  const [focusedId, setFocusedId] = useState<string>(series[series.length - 1]?.id ?? "");
  const geo = useMemo(() => computeAnalyticsTrendGeometry(series), [series]);
  const activePoint =
    series.find((item) => item.id === focusedId) ?? series[series.length - 1] ?? null;
  const hasPrevious = series.some((item) => item.previousRevenue !== undefined);

  return (
    <section data-slot="analytics-weekly-trend" className={analyticsCardClass}>
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.trendHeading}</h2>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.trendSubtitle}</p>
      </div>
      <AnalyticsTrendSummaryBar
        activePoint={activePoint}
        hasPrevious={hasPrevious}
        labels={labels}
        formatValue={formatValue}
      />
      <AnalyticsTrendSvg
        geo={geo}
        activeId={activePoint?.id}
        ariaLabel={labels.trendChartAriaLabel}
        formatValue={formatValue}
      />
      <div className="flex flex-wrap gap-1.5">
        {series.map((point) => (
          <button
            key={point.id}
            type="button"
            aria-pressed={activePoint?.id === point.id}
            onClick={() => setFocusedId(point.id)}
            className={analyticsTrendPillVariants({ active: activePoint?.id === point.id })}
          >
            {point.week}
          </button>
        ))}
      </div>
    </section>
  );
};
const EMPTY_ANALYTICS_DATA: AnalyticsScreenData = {
  kpis: [],
  channels: [],
  breakdown: [],
  products: [],
  weeklyTrend: [],
};

const useAnalyticsSortState = <TSource,>(props: AnalyticsScreenProps<TSource>) => {
  const [sortKey, setSortKey] = useAnalyticsControlledState<AnalyticsProductSortKey>(
    props.sortKey,
    props.defaultSortKey ?? "revenue",
  );
  const [sortDirection, setSortDirection] = useAnalyticsControlledState<AnalyticsSortDirection>(
    props.sortDirection,
    props.defaultSortDirection ?? "desc",
  );
  const handleSort = useCallback(
    (nextKey: AnalyticsProductSortKey) => {
      const nextDir: AnalyticsSortDirection =
        sortKey === nextKey && sortDirection === "desc" ? "asc" : "desc";
      setSortKey(nextKey);
      setSortDirection(nextDir);
      props.onSortChange?.(nextKey, nextDir);
    },
    [props, setSortDirection, setSortKey, sortDirection, sortKey],
  );
  return { sortKey, sortDirection, handleSort };
};

const useAnalyticsSelections = <TSource,>(
  props: AnalyticsScreenProps<TSource>,
  model: AnalyticsScreenData,
) => {
  const periods = useMemo(() => model.periods ?? [], [model.periods]);
  const [selectedPeriod, setSelectedPeriod] = useAnalyticsControlledState<string>(
    props.period,
    props.defaultPeriod ?? model.defaultPeriod ?? periods[0]?.id ?? "30d",
    props.onPeriodChange,
  );
  const [selectedChannelId, setSelectedChannelId] = useAnalyticsControlledState<string | null>(
    props.selectedChannelId,
    props.defaultSelectedChannelId ?? null,
  );
  const [selectedProductId, setSelectedProductId] = useAnalyticsControlledState<string>(
    props.selectedProductId,
    props.defaultSelectedProductId ?? "",
  );
  const handleToggleChannel = useCallback(
    (channel: AnalyticsChannelItem) => {
      const nextChannel = selectedChannelId === channel.id ? null : channel;
      setSelectedChannelId(nextChannel ? nextChannel.id : null);
      props.onSelectChannel?.(nextChannel);
    },
    [props, selectedChannelId, setSelectedChannelId],
  );
  const handleClearChannel = useCallback(() => {
    setSelectedChannelId(null);
    props.onSelectChannel?.(null);
  }, [props, setSelectedChannelId]);
  const handleSelectProduct = useCallback(
    (product: AnalyticsProductItem) => {
      setSelectedProductId(product.id);
      props.onSelectProduct?.(product);
    },
    [props, setSelectedProductId],
  );

  return {
    periods,
    selectedPeriod,
    setSelectedPeriod,
    selectedChannelId,
    selectedProductId,
    handleToggleChannel,
    handleClearChannel,
    handleSelectProduct,
  };
};

const useAnalyticsState = <TSource,>(props: AnalyticsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AnalyticsScreenData, TSource>(props);
  const model = useMemo<AnalyticsScreenData>(() => adapted ?? EMPTY_ANALYTICS_DATA, [adapted]);
  const labels = useMemo<AnalyticsScreenLabels>(
    () => ({ ...DEFAULT_ANALYTICS_LABELS, ...props.labels }),
    [props.labels],
  );
  const selections = useAnalyticsSelections(props, model);
  const sort = useAnalyticsSortState(props);
  const handleExportReport = useCallback(() => {
    props.onExportReport?.({
      period: selections.selectedPeriod,
      channelId: selections.selectedChannelId,
    });
  }, [props, selections.selectedChannelId, selections.selectedPeriod]);
  const visibleProducts = useMemo(
    () =>
      filterAndSortAnalyticsProducts(
        model.products,
        selections.selectedChannelId,
        sort.sortKey,
        sort.sortDirection,
      ),
    [model.products, selections.selectedChannelId, sort.sortDirection, sort.sortKey],
  );
  const activeChannelName = useMemo(
    () => model.channels.find((item) => item.id === selections.selectedChannelId)?.name ?? null,
    [model.channels, selections.selectedChannelId],
  );

  return {
    model,
    labels,
    ...selections,
    ...sort,
    activeChannelName,
    visibleProducts,
    handleExportReport,
    resolvedStatus: resolveDataStatus(props.status, isAnalyticsDataEmpty(adapted)),
  };
};

const AnalyticsPrimaryRow = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAnalyticsState<TSource>>;
  formatValue?: (val: number) => string;
}) => {
  const hasTrend = state.model.weeklyTrend.length > 0;
  return (
    <div
      className={
        hasTrend
          ? "grid grid-cols-1 gap-4 @[960px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
          : "grid grid-cols-1 gap-4"
      }
    >
      {hasTrend && (
        <AnalyticsWeeklyTrendChart
          series={state.model.weeklyTrend}
          labels={state.labels}
          formatValue={formatValue}
        />
      )}
      <AnalyticsProductsTable
        products={state.visibleProducts}
        activeChannelName={state.activeChannelName}
        selectedProductId={state.selectedProductId}
        sortKey={state.sortKey}
        sortDirection={state.sortDirection}
        labels={state.labels}
        formatValue={formatValue}
        onSort={state.handleSort}
        onSelectProduct={state.handleSelectProduct}
        onClearChannel={state.handleClearChannel}
      />
    </div>
  );
};

const AnalyticsContentSections = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAnalyticsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={analyticsScrollClass}
  >
    <AnalyticsKpiGrid
      kpis={state.model.kpis}
      sectionLabel={state.labels.kpiSectionLabel}
      formatValue={formatValue}
    />
    <AnalyticsPrimaryRow state={state} formatValue={formatValue} />
    <AnalyticsChannelsBreakdown
      channels={state.model.channels}
      breakdown={state.model.breakdown}
      selectedChannelId={state.selectedChannelId}
      labels={state.labels}
      formatValue={formatValue}
      onToggleChannel={state.handleToggleChannel}
      onClearChannel={state.handleClearChannel}
    />
  </div>
);

const AnalyticsBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAnalyticsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <AnalyticsHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      periods={state.periods}
      selectedPeriod={state.selectedPeriod}
      labels={state.labels}
      onPeriodChange={state.setSelectedPeriod}
      onExportReport={state.handleExportReport}
    />
    <AnalyticsContentSections state={state} formatValue={formatValue} />
  </div>
);

export const AnalyticsScreen = <TSource = AnalyticsScreenData,>(
  props: AnalyticsScreenProps<TSource>,
) => {
  const state = useAnalyticsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAnalyticsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="analytics-screen"
      className={cn(analyticsRootVariants({ inShell }), !inShell && props.className)}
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
        <AnalyticsBody state={state} formatValue={props.formatValue} />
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
