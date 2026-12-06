"use client";

/**
 * PricingThreeTier：月付年付单卡切换器，切至年付时开关滑块平滑移动，价格数字如里程表般滚动并弹出优惠月份徽章。
 */
import { UxElement } from "../ux-element/index.js";
import { PRICING_THREE_TIER_SPEC } from "./pricing-three-tier.data.js";
import type { PricingThreeTierProps } from "./pricing-three-tier.types.js";

export const PricingThreeTier = (props: PricingThreeTierProps) => (
  <UxElement spec={PRICING_THREE_TIER_SPEC} {...props} />
);
