import type {
  MetricsDashboardLabels,
  MetricsKey,
  MetricsRange,
} from "./metrics-dashboard.types.js";

export const METRIC_KEYS: readonly MetricsKey[] = ["revenue", "orders", "aov", "refunds"];
export const RANGE_KEYS: readonly MetricsRange[] = ["7d", "30d", "90d"];

export const DEFAULT_METRICS_LABELS: MetricsDashboardLabels = {
  loading: "正在加载指标数据",
  empty: "暂无指标数据",
  error: "指标数据加载失败",
  retry: "重试",
  regionLabel: "业务指标概览",
  periodGroupLabel: "统计周期",
  range7d: "7 天",
  range30d: "30 天",
  range90d: "90 天",
  periodSubtitle7d: "近 7 天",
  periodSubtitle30d: "近 30 天",
  periodSubtitle90d: "近 90 天",
  exportAction: "导出",
  exportedAction: "已导出",
  metricRevenue: "营业额",
  metricOrders: "订单量",
  metricAov: "客单价",
  metricRefunds: "退款率",
  deltaUpSr: "上升",
  deltaDownSr: "下降",
  ptsUnit: "pts",
  chartTypeGroupLabel: "图表类型",
  chartTypeArea: "面积折线图",
  chartTypeBar: "柱状图",
  compareFullLabel: "对比上一周期",
  compareShortLabel: "对比",
  previousPeriodLabel: "上一周期",
  chartAriaLabel: (metricLabel, periodSubtitle) => `${metricLabel}趋势图（${periodSubtitle}）`,
  productsTitle: "热销商品",
  channelsTitle: "销售渠道",
  breakdownUnitLabel: "营业额",
  emptyListLabel: "暂无明细数据",
};

export const rangeSubtitle = (range: MetricsRange, labels: MetricsDashboardLabels): string =>
  range === "7d"
    ? labels.periodSubtitle7d
    : range === "90d"
      ? labels.periodSubtitle90d
      : labels.periodSubtitle30d;

export const rangeShortLabel = (range: MetricsRange, labels: MetricsDashboardLabels): string =>
  range === "7d" ? labels.range7d : range === "90d" ? labels.range90d : labels.range30d;

export const metricLabel = (metric: MetricsKey, labels: MetricsDashboardLabels): string =>
  metric === "orders"
    ? labels.metricOrders
    : metric === "aov"
      ? labels.metricAov
      : metric === "refunds"
        ? labels.metricRefunds
        : labels.metricRevenue;
