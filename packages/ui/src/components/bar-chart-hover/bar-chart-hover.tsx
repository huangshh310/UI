"use client";

/**
 * BarChartHover：支持周月年维度平滑变形过渡的柱状图，悬停或点击柱体时高亮单柱并更新汇总数值。
 */
import { UxElement } from "../ux-element/index.js";
import { BAR_CHART_HOVER_SPEC } from "./bar-chart-hover.data.js";
import type { BarChartHoverProps } from "./bar-chart-hover.types.js";

export const BarChartHover = (props: BarChartHoverProps) => (
  <UxElement spec={BAR_CHART_HOVER_SPEC} {...props} />
);
