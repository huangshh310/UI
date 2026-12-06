"use client";

/**
 * SelectListbox：点击展开自定义下拉选项列表，支持方向键平滑移动高亮与首字母快速跳转。
 */
import { UxElement } from "../ux-element/index.js";
import { SELECT_LISTBOX_SPEC } from "./select-listbox.data.js";
import type { SelectListboxProps } from "./select-listbox.types.js";

export const SelectListbox = (props: SelectListboxProps) => (
  <UxElement spec={SELECT_LISTBOX_SPEC} {...props} />
);
