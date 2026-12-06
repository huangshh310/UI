"use client";

/**
 * FeatureGrid：四宫格功能特性展示卡片，悬停或聚焦卡片时轻微上浮并触发对应图标的专属微动效。
 */
import { UxElement } from "../ux-element/index.js";
import { FEATURE_GRID_SPEC } from "./feature-grid.data.js";
import type { FeatureGridProps } from "./feature-grid.types.js";

export const FeatureGrid = (props: FeatureGridProps) => (
  <UxElement spec={FEATURE_GRID_SPEC} {...props} />
);
