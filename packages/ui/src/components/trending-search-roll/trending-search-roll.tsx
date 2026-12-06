"use client";

/**
 * TrendingSearchRoll：搜索框下方滚动播放实时热搜词条与排名标记，点击展开前十榜单并在更新时动态换位且支持填入。
 */
import { UxElement } from "../ux-element/index.js";
import { TRENDING_SEARCH_ROLL_SPEC } from "./trending-search-roll.data.js";
import type { TrendingSearchRollProps } from "./trending-search-roll.types.js";

export const TrendingSearchRoll = (props: TrendingSearchRollProps) => (
  <UxElement spec={TRENDING_SEARCH_ROLL_SPEC} {...props} />
);
