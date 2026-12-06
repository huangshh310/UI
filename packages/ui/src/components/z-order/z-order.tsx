"use client";

/**
 * ZOrder：用于调整三个重叠图层堆叠顺序的控制面板，点击下方图层即可将其置顶并向读屏器播报最新层级。
 */
import { UxElement } from "../ux-element/index.js";
import { Z_ORDER_SPEC } from "./z-order.data.js";
import type { ZOrderProps } from "./z-order.types.js";

export const ZOrder = (props: ZOrderProps) => <UxElement spec={Z_ORDER_SPEC} {...props} />;
