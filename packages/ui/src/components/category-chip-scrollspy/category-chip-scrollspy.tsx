"use client";

/**
 * CategoryChipScrollspy：随菜单滚动自动定位的吸顶分类标签栏，高亮下划线滑向当前分组并保持标签居中可见。
 */
import { UxElement } from "../ux-element/index.js";
import { CATEGORY_CHIP_SCROLLSPY_SPEC } from "./category-chip-scrollspy.data.js";
import type { CategoryChipScrollspyProps } from "./category-chip-scrollspy.types.js";

export const CategoryChipScrollspy = (props: CategoryChipScrollspyProps) => (
  <UxElement spec={CATEGORY_CHIP_SCROLLSPY_SPEC} {...props} />
);
