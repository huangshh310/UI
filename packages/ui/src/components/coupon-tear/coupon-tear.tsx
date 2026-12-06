"use client";

/**
 * CouponTear：带秒级过期倒计时的可撕式折扣券，拖拽或点击右侧副券沿虚线撕开即可显露优惠码与复制按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { COUPON_TEAR_SPEC } from "./coupon-tear.data.js";
import type { CouponTearProps } from "./coupon-tear.types.js";

export const CouponTear = (props: CouponTearProps) => (
  <UxElement spec={COUPON_TEAR_SPEC} {...props} />
);
