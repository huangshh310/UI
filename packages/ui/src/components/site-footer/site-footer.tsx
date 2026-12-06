"use client";

/**
 * SiteFooter：包含品牌标识、分组链接与社交图标的页脚，悬停时下划线展开且图标上浮变色。
 */
import { UxElement } from "../ux-element/index.js";
import { SITE_FOOTER_SPEC } from "./site-footer.data.js";
import type { SiteFooterProps } from "./site-footer.types.js";

export const SiteFooter = (props: SiteFooterProps) => (
  <UxElement spec={SITE_FOOTER_SPEC} {...props} />
);
