"use client";

/**
 * CompareTray：勾选商品后从底部升起的商品对比托盘，集齐两件以上可展开对比表并自动标出最优参数。
 */
import { UxElement } from "../ux-element/index.js";
import { COMPARE_TRAY_SPEC } from "./compare-tray.data.js";
import type { CompareTrayProps } from "./compare-tray.types.js";

export const CompareTray = (props: CompareTrayProps) => (
  <UxElement spec={COMPARE_TRAY_SPEC} {...props} />
);
