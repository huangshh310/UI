"use client";

/**
 * ScrollDrawRoute：滚动绘制旅行航线特效随页面下滚逐步绘出路径并引导飞机转向飞行，到达站点时自动展开城市与日期卡。
 */
import { UxElement } from "../ux-element/index.js";
import { SCROLL_DRAW_ROUTE_SPEC } from "./scroll-draw-route.data.js";
import type { ScrollDrawRouteProps } from "./scroll-draw-route.types.js";

export const ScrollDrawRoute = (props: ScrollDrawRouteProps) => (
  <UxElement spec={SCROLL_DRAW_ROUTE_SPEC} {...props} />
);
