"use client";

/**
 * HideOnScrollHeader：随滚动显隐的智能页头，向下滚动时收起腾出阅读空间，稍向上滚即带毛玻璃背景与阅读进度条滑回。
 */
import { UxElement } from "../ux-element/index.js";
import { HIDE_ON_SCROLL_HEADER_SPEC } from "./hide-on-scroll-header.data.js";
import type { HideOnScrollHeaderProps } from "./hide-on-scroll-header.types.js";

export const HideOnScrollHeader = (props: HideOnScrollHeaderProps) => (
  <UxElement spec={HIDE_ON_SCROLL_HEADER_SPEC} {...props} />
);
