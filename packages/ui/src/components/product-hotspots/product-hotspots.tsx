"use client";

/**
 * ProductHotspots：耳机产品热点导览图在悬停脉冲圆点时绘出虚线连接说明卡并高亮对应部件，同时支持切换多种机身配色。
 */
import { UxElement } from "../ux-element/index.js";
import { PRODUCT_HOTSPOTS_SPEC } from "./product-hotspots.data.js";
import type { ProductHotspotsProps } from "./product-hotspots.types.js";

export const ProductHotspots = (props: ProductHotspotsProps) => (
  <UxElement spec={PRODUCT_HOTSPOTS_SPEC} {...props} />
);
