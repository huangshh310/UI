"use client";

/**
 * WaffleChart：用百格方阵展示出行方式分布的华夫图，切换年龄组时仅变动格子沿对角波浪翻转并支持图例聚焦。
 */
import { UxElement } from "../ux-element/index.js";
import { WAFFLE_CHART_SPEC } from "./waffle-chart.data.js";
import type { WaffleChartProps } from "./waffle-chart.types.js";

export const WaffleChart = (props: WaffleChartProps) => (
  <UxElement spec={WAFFLE_CHART_SPEC} {...props} />
);
