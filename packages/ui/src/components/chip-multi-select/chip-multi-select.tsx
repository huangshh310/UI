"use client";

/**
 * ChipMultiSelect：最多可选五项的兴趣标签多选器，选中时对勾滑出填色，超出上限则轻微摇头并闪烁提示。
 */
import { UxElement } from "../ux-element/index.js";
import { CHIP_MULTI_SELECT_SPEC } from "./chip-multi-select.data.js";
import type { ChipMultiSelectProps } from "./chip-multi-select.types.js";

export const ChipMultiSelect = (props: ChipMultiSelectProps) => (
  <UxElement spec={CHIP_MULTI_SELECT_SPEC} {...props} />
);
