"use client";

/**
 * ContributionHeatmap：按周排布的八十四天贡献度热力图，拖动下方日期滑块即可定位高亮当天格并展示具体提交数。
 */
import { UxElement } from "../ux-element/index.js";
import { CONTRIBUTION_HEATMAP_SPEC } from "./contribution-heatmap.data.js";
import type { ContributionHeatmapProps } from "./contribution-heatmap.types.js";

export const ContributionHeatmap = (props: ContributionHeatmapProps) => (
  <UxElement spec={CONTRIBUTION_HEATMAP_SPEC} {...props} />
);
