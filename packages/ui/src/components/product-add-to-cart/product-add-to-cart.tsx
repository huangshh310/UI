"use client";

/**
 * ProductAddToCart：商品加购卡片在切换配色时瓶身自上而下重新填色，点击加购后小瓶沿弧线飞入右上角晃动的购物车。
 */
import { UxElement } from "../ux-element/index.js";
import { PRODUCT_ADD_TO_CART_SPEC } from "./product-add-to-cart.data.js";
import type { ProductAddToCartProps } from "./product-add-to-cart.types.js";

export const ProductAddToCart = (props: ProductAddToCartProps) => (
  <UxElement spec={PRODUCT_ADD_TO_CART_SPEC} {...props} />
);
