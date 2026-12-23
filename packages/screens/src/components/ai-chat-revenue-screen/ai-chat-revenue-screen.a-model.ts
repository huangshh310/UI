/**
 * AiChatRevenueScreen 纯函数数据建模、SVG 几何计算与默认文案。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AiChatRevenueScreenBaseProps,
  AiChatRevenueScreenData,
  AiChatRevenueScreenLabels,
  RevenueForecastPoint,
  RevenueYoyPoint,
} from "./ai-chat-revenue-screen.types.js";

export const DEFAULT_REVENUE_SCREEN_LABELS: AiChatRevenueScreenLabels = {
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

export const REVENUE_CHART_W = 560;
export const REVENUE_CHART_H = 200;
const PAD_L = 44;
const PAD_R = 18;
const PAD_T = 16;
const PAD_B = 28;

export const isRevenueScreenDataEmpty = (data?: AiChatRevenueScreenData): boolean => {
  if (!data) return true;
  const hasMessages = data.messages.length > 0;
  const hasCharts =
    data.yoySeries.length > 0 || data.regions.length > 0 || data.forecastSeries.length > 0;
  return !hasMessages && !hasCharts;
};

export const defaultFormatRevenueValue = (value: number): string => {
  const abs = Math.abs(value);
  if (abs >= 10000) return `¥${(value / 10000).toFixed(1)}万`;
  return `¥${new Intl.NumberFormat().format(Math.round(value))}`;
};

export const computeYoyPercent = (current: number, previous: number): string => {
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

export interface YoyChartPointCoord {
  point: RevenueYoyPoint;
  x: number;
  currentY: number;
  previousY: number;
}

export const computeYoyChartGeometry = (series: readonly RevenueYoyPoint[]) => {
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

export interface ForecastPointCoord {
  point: RevenueForecastPoint;
  x: number;
  projectedY: number;
  actualY?: number;
  lowY: number;
  highY: number;
}

export const computeForecastChartGeometry = (
  series: readonly RevenueForecastPoint[],
  target?: number,
) => {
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

export const useRevenueControlledState = <T>(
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

export const stripRevenueControlProps = (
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
