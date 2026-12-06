"use client";

/**
 * WindRose：按方位扇形呈现风向频率的风玫瑰图，点选任意方位查看计数占比或开启仅看强风模式重绘图表。
 */
import { UxElement } from "../ux-element/index.js";
import { WIND_ROSE_SPEC } from "./wind-rose.data.js";
import type { WindRoseProps } from "./wind-rose.types.js";

export const WindRose = (props: WindRoseProps) => <UxElement spec={WIND_ROSE_SPEC} {...props} />;
