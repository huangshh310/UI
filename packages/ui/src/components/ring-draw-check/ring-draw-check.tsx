"use client";

/**
 * RingDrawCheck：支付进度圆环动效，点击支付后按钮收缩并绘制圆环依次点亮步骤，满环转绿打勾后从下方滑出电子收据。
 */
import { UxElement } from "../ux-element/index.js";
import { RING_DRAW_CHECK_SPEC } from "./ring-draw-check.data.js";
import type { RingDrawCheckProps } from "./ring-draw-check.types.js";

export const RingDrawCheck = (props: RingDrawCheckProps) => (
  <UxElement spec={RING_DRAW_CHECK_SPEC} {...props} />
);
