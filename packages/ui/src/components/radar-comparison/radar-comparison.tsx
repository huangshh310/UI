"use client";

/**
 * RadarComparison：五维能力对比雷达图叠加呈现两位成员的数据轮廓，点击下方图例可切换置前成员并突显其最强能力项。
 */
import { UxElement } from "../ux-element/index.js";
import { RADAR_COMPARISON_SPEC } from "./radar-comparison.data.js";
import type { RadarComparisonProps } from "./radar-comparison.types.js";

export const RadarComparison = (props: RadarComparisonProps) => (
  <UxElement spec={RADAR_COMPARISON_SPEC} {...props} />
);
