"use client";

/**
 * CouponApply：输入优惠码后在券面重重盖上已应用印章、划掉原价并向下滚动显示折后价的优惠券输入框。
 */
import { UxElement } from "../ux-element/index.js";
import { COUPON_APPLY_SPEC } from "./coupon-apply.data.js";
import type { CouponApplyProps } from "./coupon-apply.types.js";

export const CouponApply = (props: CouponApplyProps) => (
  <UxElement spec={COUPON_APPLY_SPEC} {...props} />
);
