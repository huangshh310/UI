"use client";

/**
 * CookieBanner：顶部趴着晃动曲奇的隐私弹窗，点击允许后曲奇被咬下一口掉渣并化作感谢胶囊飘然收起。
 */
import { UxElement } from "../ux-element/index.js";
import { COOKIE_BANNER_SPEC } from "./cookie-banner.data.js";
import type { CookieBannerProps } from "./cookie-banner.types.js";

export const CookieBanner = (props: CookieBannerProps) => (
  <UxElement spec={COOKIE_BANNER_SPEC} {...props} />
);
