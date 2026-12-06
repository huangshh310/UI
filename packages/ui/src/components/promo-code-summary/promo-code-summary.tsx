"use client";

/**
 * PromoCodeSummary：结账订单优惠码结算框支持输错晃动报错，应用有效码后折叠为标签并划掉原价实时重算省钱总额。
 */
import { UxElement } from "../ux-element/index.js";
import { PROMO_CODE_SUMMARY_SPEC } from "./promo-code-summary.data.js";
import type { PromoCodeSummaryProps } from "./promo-code-summary.types.js";

export const PromoCodeSummary = (props: PromoCodeSummaryProps) => (
  <UxElement spec={PROMO_CODE_SUMMARY_SPEC} {...props} />
);
