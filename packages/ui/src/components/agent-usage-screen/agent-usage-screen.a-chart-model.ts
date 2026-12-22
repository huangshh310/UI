import type { AgentUsageDailyPoint } from "./agent-usage-screen.types.js";

export const AGENT_USAGE_CHART_W = 640;
export const AGENT_USAGE_CHART_H = 236;
export const AGENT_USAGE_PAD_L = 62;
export const AGENT_USAGE_PAD_R = 24;
const AGENT_USAGE_PAD_T = 22;
const AGENT_USAGE_PAD_B = 32;

export interface AgentUsageChartPointGeo {
  id: string;
  dateLabel: string;
  x: number;
  y: number;
  dailySpend: number;
  cumulativeSpend: number;
  isProjected: boolean;
}

export interface AgentUsageChartGeometry {
  points: readonly AgentUsageChartPointGeo[];
  actualLinePath: string;
  actualAreaPath: string;
  projectedLinePath: string;
  budgetY: number;
  baseY: number;
  ticks: readonly { value: number; y: number }[];
}

export const resolveUsageInitialFocus = (series: readonly AgentUsageDailyPoint[]): string => {
  const actuals = series.filter((item) => !item.isProjected);
  return actuals[actuals.length - 1]?.id ?? series[series.length - 1]?.id ?? "";
};

const buildUsagePath = (pts: readonly { x: number; y: number }[]): string =>
  pts.map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");

export const computeAgentUsageChart = (
  series: readonly AgentUsageDailyPoint[],
  budgetLimit: number,
): AgentUsageChartGeometry => {
  const values = series.map((item) => item.cumulativeSpend);
  const maxVal = Math.max(budgetLimit, ...(values.length > 0 ? values : [100]));
  const high = Math.max(100, Math.ceil(maxVal * 1.15));
  const innerW = AGENT_USAGE_CHART_W - AGENT_USAGE_PAD_L - AGENT_USAGE_PAD_R;
  const innerH = AGENT_USAGE_CHART_H - AGENT_USAGE_PAD_T - AGENT_USAGE_PAD_B;
  const baseY = AGENT_USAGE_PAD_T + innerH;
  const toY = (val: number) => baseY - (val / high) * innerH;
  const toX = (idx: number) =>
    series.length <= 1
      ? AGENT_USAGE_PAD_L + innerW / 2
      : AGENT_USAGE_PAD_L + (idx / (series.length - 1)) * innerW;

  const points: AgentUsageChartPointGeo[] = series.map((item, idx) => ({
    id: item.id,
    dateLabel: item.dateLabel,
    x: toX(idx),
    y: toY(item.cumulativeSpend),
    dailySpend: item.dailySpend,
    cumulativeSpend: item.cumulativeSpend,
    isProjected: Boolean(item.isProjected),
  }));

  const actualPts = points.filter((pt) => !pt.isProjected);
  const projectedPts = points.filter((pt) => pt.isProjected);
  const actualLinePath = buildUsagePath(actualPts);
  const lastActual = actualPts[actualPts.length - 1];
  const firstActual = actualPts[0];
  const actualAreaPath =
    actualPts.length >= 2 && firstActual && lastActual
      ? `${actualLinePath} L${lastActual.x.toFixed(1)},${baseY.toFixed(1)} L${firstActual.x.toFixed(1)},${baseY.toFixed(1)} Z`
      : "";
  const projectedChain = lastActual ? [lastActual, ...projectedPts] : projectedPts;
  const projectedLinePath = projectedPts.length > 0 ? buildUsagePath(projectedChain) : "";
  const ticks = [0, 0.5, 1].map((ratio) => {
    const value = high * ratio;
    return { value, y: toY(value) };
  });

  return {
    points,
    actualLinePath,
    actualAreaPath,
    projectedLinePath,
    budgetY: toY(budgetLimit),
    baseY,
    ticks,
  };
};
