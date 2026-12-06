"use client";

/**
 * SankeyRoute：访客转化路径桑基图呈现各渠道流经兴趣至购买的分布，点击渠道名称即可单独保留并高亮其转化路径。
 */
import { UxElement } from "../ux-element/index.js";
import { SANKEY_ROUTE_SPEC } from "./sankey-route.data.js";
import type { SankeyRouteProps } from "./sankey-route.types.js";

export const SankeyRoute = (props: SankeyRouteProps) => (
  <UxElement spec={SANKEY_ROUTE_SPEC} {...props} />
);
