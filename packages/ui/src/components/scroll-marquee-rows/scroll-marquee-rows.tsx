"use client";

/**
 * ScrollMarqueeRows：滚动驱动三行大字跑马灯默认反方向缓行，快速滚动时字行随之加速倾斜，向上滚动则反转当前漂移方向。
 */
import { UxElement } from "../ux-element/index.js";
import { SCROLL_MARQUEE_ROWS_SPEC } from "./scroll-marquee-rows.data.js";
import type { ScrollMarqueeRowsProps } from "./scroll-marquee-rows.types.js";

export const ScrollMarqueeRows = (props: ScrollMarqueeRowsProps) => (
  <UxElement spec={SCROLL_MARQUEE_ROWS_SPEC} {...props} />
);
