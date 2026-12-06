"use client";

/**
 * SeatPriceCalculator：按席位计价的计算器在拖动人数条时随档位自动升级方案并降低单价，支持数字滚动与年付优惠切换。
 */
import { UxElement } from "../ux-element/index.js";
import { SEAT_PRICE_CALCULATOR_SPEC } from "./seat-price-calculator.data.js";
import type { SeatPriceCalculatorProps } from "./seat-price-calculator.types.js";

export const SeatPriceCalculator = (props: SeatPriceCalculatorProps) => (
  <UxElement spec={SEAT_PRICE_CALCULATOR_SPEC} {...props} />
);
