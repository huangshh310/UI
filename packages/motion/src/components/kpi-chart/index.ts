export { KpiChart } from "./kpi-chart.js";
export {
  buildActiveRows,
  buildSeriesPaths,
  computeNiceMax,
  DEFAULT_KPI_CHART_LABELS,
  formatCompactNumber,
  formatDeltaValue,
  getIndexXPercent,
  KPI_CHART_PALETTE,
  resolveDeltaSentiment,
  resolveIndexFromPointer,
} from "./kpi-chart.a-math.js";
export type { KpiActiveRow, KpiSeriesPath } from "./kpi-chart.a-math.js";
export type {
  KpiChartBaseProps,
  KpiChartData,
  KpiChartLabels,
  KpiChartProps,
  KpiChartSurface,
  KpiDeltaSentiment,
  KpiSeries,
} from "./kpi-chart.types.js";
