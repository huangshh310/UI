import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { StatsOverviewBlockLabels } from "./stats-overview-block.types.js";

const SPARK_WIDTH = 120;
const SPARK_HEIGHT = 32;
const SPARK_PAD_Y = 4;

export const DEFAULT_STATS_OVERVIEW_LABELS: StatsOverviewBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无指标数据",
  defaultTitle: "数据概览",
  periodGroup: "统计周期",
  defaultCompare: "较上期",
};

export function clampGoalPct(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function pointsToSmoothPath(coords: readonly { x: number; y: number }[]): string {
  const first = coords[0];
  if (!first) return "";
  const segs = [`M${first.x.toFixed(1)} ${first.y.toFixed(1)}`];
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1]!;
    const curr = coords[i]!;
    const midX = ((prev.x + curr.x) / 2).toFixed(1);
    segs.push(
      `C${midX} ${prev.y.toFixed(1)}, ${midX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`,
    );
  }
  return segs.join(" ");
}

/** 将数值序列转换为适配 viewBox="0 0 120 32" 的平滑贝塞尔路径 */
export function buildSparklinePath(sparkline: readonly number[] | string | undefined): string {
  if (!sparkline) return "";
  if (typeof sparkline === "string") return sparkline.trim();
  const valid = sparkline.filter((n) => Number.isFinite(n));
  if (valid.length === 0) return "";
  if (valid.length === 1) return `M0 ${SPARK_HEIGHT / 2} L${SPARK_WIDTH} ${SPARK_HEIGHT / 2}`;

  const min = Math.min(...valid);
  const max = Math.max(...valid);
  const range = max - min || 1;
  const usableH = SPARK_HEIGHT - SPARK_PAD_Y * 2;
  const stepX = SPARK_WIDTH / (valid.length - 1);

  const coords = valid.map((val, idx) => ({
    x: idx * stepX,
    y: SPARK_PAD_Y + (1 - (val - min) / range) * usableH,
  }));
  return pointsToSmoothPath(coords);
}
