"use client";

/**
 * OrderbookDepth：买卖盘深度阶梯图实时展示各价位挂单规模，移动价格滑块即可追踪查看对应区间的累计委托量。
 */
import { UxElement } from "../ux-element/index.js";
import { ORDERBOOK_DEPTH_SPEC } from "./orderbook-depth.data.js";
import type { OrderbookDepthProps } from "./orderbook-depth.types.js";

export const OrderbookDepth = (props: OrderbookDepthProps) => (
  <UxElement spec={ORDERBOOK_DEPTH_SPEC} {...props} />
);
