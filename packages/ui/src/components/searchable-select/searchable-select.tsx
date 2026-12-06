"use client";

/**
 * SearchableSelect：可搜索负责人下拉选择器在点击后弹性展开成员列表，输入姓名即时过滤并在选定后弹出对勾更新按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { SEARCHABLE_SELECT_SPEC } from "./searchable-select.data.js";
import type { SearchableSelectProps } from "./searchable-select.types.js";

export const SearchableSelect = (props: SearchableSelectProps) => (
  <UxElement spec={SEARCHABLE_SELECT_SPEC} {...props} />
);
