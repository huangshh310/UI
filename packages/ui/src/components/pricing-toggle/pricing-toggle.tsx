"use client";

/**
 * PricingToggle：多方案月年定价切换面板，切换周期时仅变动数字向下滚动更新，选定方案后高亮边框与文案同步切换。
 */
import { UxElement } from "../ux-element/index.js";
import { PRICING_TOGGLE_SPEC } from "./pricing-toggle.data.js";
import type { PricingToggleProps } from "./pricing-toggle.types.js";

export const PricingToggle = (props: PricingToggleProps) => (
  <UxElement spec={PRICING_TOGGLE_SPEC} {...props} />
);
