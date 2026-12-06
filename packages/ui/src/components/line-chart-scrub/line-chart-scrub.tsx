"use client";

/**
 * LineChartScrub：可擦洗分段股价折线图，指针左侧彩色展示而右侧置灰，跌破基准转红且切换周期时线条平滑变形。
 */
import { UxElement } from "../ux-element/index.js";
import { LINE_CHART_SCRUB_SPEC } from "./line-chart-scrub.data.js";
import type { LineChartScrubProps } from "./line-chart-scrub.types.js";

export const LineChartScrub = (props: LineChartScrubProps) => (
  <UxElement spec={LINE_CHART_SCRUB_SPEC} {...props} />
);
