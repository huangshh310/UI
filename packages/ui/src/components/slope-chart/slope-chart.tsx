"use client";

/**
 * SlopeChart：对比多部门两年满意度变化的斜率图，支持在分数与排名视图间切换并高亮单条连线。
 */
import { UxElement } from "../ux-element/index.js";
import { SLOPE_CHART_SPEC } from "./slope-chart.data.js";
import type { SlopeChartProps } from "./slope-chart.types.js";

export const SlopeChart = (props: SlopeChartProps) => (
  <UxElement spec={SLOPE_CHART_SPEC} {...props} />
);
