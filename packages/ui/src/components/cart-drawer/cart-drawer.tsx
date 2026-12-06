"use client";

/**
 * CartDrawer：带免邮进度条的右侧滑入购物车抽屉，加购触发闪烁高亮并随数量增减实时滚动汇总金额。
 */
import { UxElement } from "../ux-element/index.js";
import { CART_DRAWER_SPEC } from "./cart-drawer.data.js";
import type { CartDrawerProps } from "./cart-drawer.types.js";

export const CartDrawer = (props: CartDrawerProps) => (
  <UxElement spec={CART_DRAWER_SPEC} {...props} />
);
