"use client";

/**
 * ScrollUnderlineTabs：滑动联动下划线选项卡在横向划动卡片时将指示线跟手拉伸至下一标签，选中标签自动居中且两端渐隐提示。
 */
import { UxElement } from "../ux-element/index.js";
import { SCROLL_UNDERLINE_TABS_SPEC } from "./scroll-underline-tabs.data.js";
import type { ScrollUnderlineTabsProps } from "./scroll-underline-tabs.types.js";

export const ScrollUnderlineTabs = (props: ScrollUnderlineTabsProps) => (
  <UxElement spec={SCROLL_UNDERLINE_TABS_SPEC} {...props} />
);
