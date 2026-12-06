"use client";

/**
 * AutoFeatureTabs：带进度条的自动轮播产品特性标签，切换时下方预览屏同步上演对应功能的交互场景。
 */
import { UxElement } from "../ux-element/index.js";
import { AUTO_FEATURE_TABS_SPEC } from "./auto-feature-tabs.data.js";
import type { AutoFeatureTabsProps } from "./auto-feature-tabs.types.js";

export const AutoFeatureTabs = (props: AutoFeatureTabsProps) => (
  <UxElement spec={AUTO_FEATURE_TABS_SPEC} {...props} />
);
