"use client";

/**
 * ExpandingSearch：点击顶部放大镜后菜单退让并展开搜索框，下方呈现最近搜索且实时高亮匹配关键词。
 */
import { UxElement } from "../ux-element/index.js";
import { EXPANDING_SEARCH_SPEC } from "./expanding-search.data.js";
import type { ExpandingSearchProps } from "./expanding-search.types.js";

export const ExpandingSearch = (props: ExpandingSearchProps) => (
  <UxElement spec={EXPANDING_SEARCH_SPEC} {...props} />
);
