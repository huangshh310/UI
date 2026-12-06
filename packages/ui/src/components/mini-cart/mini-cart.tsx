"use client";

/**
 * MiniCart：点击加购后商品图沿弧线飞入购物车图标，图标随之轻晃并弹出弹性递增的数量徽章。
 */
import { UxElement } from "../ux-element/index.js";
import { MINI_CART_SPEC } from "./mini-cart.data.js";
import type { MiniCartProps } from "./mini-cart.types.js";

export const MiniCart = (props: MiniCartProps) => <UxElement spec={MINI_CART_SPEC} {...props} />;
