"use client";

/**
 * NormalizedComparison：将重量、续航、价格等不同量纲指标排布于独立轨道，一键归一化为百分制得分以便直观对比。
 */
import { UxElement } from "../ux-element/index.js";
import { NORMALIZED_COMPARISON_SPEC } from "./normalized-comparison.data.js";
import type { NormalizedComparisonProps } from "./normalized-comparison.types.js";

export const NormalizedComparison = (props: NormalizedComparisonProps) => (
  <UxElement spec={NORMALIZED_COMPARISON_SPEC} {...props} />
);
