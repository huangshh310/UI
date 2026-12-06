"use client";

/**
 * ProductLoupe：腕表微距放大镜特效让圆形镜面紧随光标清晰放大表盘细节与走动秒针，点击可在两档倍率间切换。
 */
import { UxElement } from "../ux-element/index.js";
import { PRODUCT_LOUPE_SPEC } from "./product-loupe.data.js";
import type { ProductLoupeProps } from "./product-loupe.types.js";

export const ProductLoupe = (props: ProductLoupeProps) => (
  <UxElement spec={PRODUCT_LOUPE_SPEC} {...props} />
);
