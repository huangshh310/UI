import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AnalyticsKpiItem,
  AnalyticsProductItem,
  AnalyticsProductSortKey,
  AnalyticsScreenBaseProps,
  AnalyticsScreenData,
  AnalyticsScreenLabels,
  AnalyticsSortDirection,
  AnalyticsWeeklyPoint,
} from "./analytics-screen.types.js";

export const ANALYTICS_TREND_W = 600;
export const ANALYTICS_TREND_H = 210;
const PAD_L = 52;
const PAD_R = 20;
const PAD_T = 16;
const PAD_B = 30;

export const DEFAULT_ANALYTICS_LABELS: AnalyticsScreenLabels = {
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

export const isAnalyticsDataEmpty = (data?: AnalyticsScreenData): boolean => {
  if (!data) return true;
  return (
    data.kpis.length === 0 &&
    data.channels.length === 0 &&
    data.products.length === 0 &&
    data.weeklyTrend.length === 0
  );
};

export const defaultFormatAnalyticsCurrency = (value: number): string => {
  const abs = Math.abs(value);
  if (abs >= 10000) return `¥${(value / 10000).toFixed(1)}万`;
  return `¥${new Intl.NumberFormat().format(Math.round(value))}`;
};

export const formatAnalyticsCurrency = (
  value: number,
  formatter?: (val: number) => string,
): string => (formatter ? formatter(value) : defaultFormatAnalyticsCurrency(value));

export const formatAnalyticsKpiValue = (
  item: AnalyticsKpiItem,
  formatter?: (val: number) => string,
): string => {
  if (item.formattedValue) return item.formattedValue;
  if (item.kind === "percent") return `${item.value.toFixed(1)}%`;
  if (item.kind === "number") return new Intl.NumberFormat().format(item.value);
  return formatAnalyticsCurrency(item.value, formatter);
};

export const formatAnalyticsDelta = (delta: number): string => {
  if (delta > 0) return `+${delta.toFixed(1)}%`;
  return `${delta.toFixed(1)}%`;
};

export const resolveAnalyticsDirection = (delta: number): "up" | "down" | "flat" => {
  if (delta > 0) return "up";
  if (delta < 0) return "down";
  return "flat";
};

export const filterAndSortAnalyticsProducts = (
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

export interface AnalyticsTrendPointCoord {
  point: AnalyticsWeeklyPoint;
  x: number;
  y: number;
  previousY?: number;
}

const toAnalyticsSvgPath = (coords: readonly { x: number; y: number }[]): string =>
  coords
    .map((pt, index) => `${index === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

export const computeAnalyticsTrendGeometry = (series: readonly AnalyticsWeeklyPoint[]) => {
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

export const computeAnalyticsPointDelta = (current: number, previous?: number): number | null => {
  if (previous === undefined || previous <= 0) return null;
  return ((current - previous) / previous) * 100;
};

export const useAnalyticsControlledState = <T>(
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

export const stripAnalyticsProps = (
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
