"use client";

/**
 * SearchAutocomplete：带快捷键提示的搜索自动补全框，键入关键词即弹出匹配字母加粗的联想列表，支持键盘上下选定与回车。
 */
import { UxElement } from "../ux-element/index.js";
import { SEARCH_AUTOCOMPLETE_SPEC } from "./search-autocomplete.data.js";
import type { SearchAutocompleteProps } from "./search-autocomplete.types.js";

export const SearchAutocomplete = (props: SearchAutocompleteProps) => (
  <UxElement spec={SEARCH_AUTOCOMPLETE_SPEC} {...props} />
);
