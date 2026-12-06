"use client";

/**
 * BookmarkRibbon：点击时色彩从顶部倾泻填满书签并伴随彩屑弹跳，收藏数量与状态标签同步滚动切换。
 */
import { UxElement } from "../ux-element/index.js";
import { BOOKMARK_RIBBON_SPEC } from "./bookmark-ribbon.data.js";
import type { BookmarkRibbonProps } from "./bookmark-ribbon.types.js";

export const BookmarkRibbon = (props: BookmarkRibbonProps) => (
  <UxElement spec={BOOKMARK_RIBBON_SPEC} {...props} />
);
