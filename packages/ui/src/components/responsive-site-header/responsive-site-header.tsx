"use client";

/**
 * ResponsiveSiteHeader：手机端顶部导航栏点击汉堡图标时双线交叉为关闭符，栏体向下伸展依次落入导航链接与行动按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { RESPONSIVE_SITE_HEADER_SPEC } from "./responsive-site-header.data.js";
import type { ResponsiveSiteHeaderProps } from "./responsive-site-header.types.js";

export const ResponsiveSiteHeader = (props: ResponsiveSiteHeaderProps) => (
  <UxElement spec={RESPONSIVE_SITE_HEADER_SPEC} {...props} />
);
