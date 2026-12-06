"use client";

/**
 * ProductCard：电商商品卡片支持点击色块微弹切换水杯配色，心形收藏按钮弹性填充并在点击加购后瞬时化为对勾。
 */
import { UxElement } from "../ux-element/index.js";
import { PRODUCT_CARD_SPEC } from "./product-card.data.js";
import type { ProductCardProps } from "./product-card.types.js";

export const ProductCard = (props: ProductCardProps) => (
  <UxElement spec={PRODUCT_CARD_SPEC} {...props} />
);
