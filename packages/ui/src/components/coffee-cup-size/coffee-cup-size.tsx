"use client";

/**
 * CoffeeCupSize：选定杯型时杯身弹性缩放并注入咖啡液面，加浓与奶泡选项实时改变色泽、泡沫与滚动价格。
 */
import { UxElement } from "../ux-element/index.js";
import { COFFEE_CUP_SIZE_SPEC } from "./coffee-cup-size.data.js";
import type { CoffeeCupSizeProps } from "./coffee-cup-size.types.js";

export const CoffeeCupSize = (props: CoffeeCupSizeProps) => (
  <UxElement spec={COFFEE_CUP_SIZE_SPEC} {...props} />
);
