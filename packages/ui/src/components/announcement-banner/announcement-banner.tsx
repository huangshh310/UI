"use client";

/**
 * AnnouncementBanner：页面顶部公告条自动向上轮播并带倒计时条，支持悬停暂停、关闭收起及铃铛重开。
 */
import { UxElement } from "../ux-element/index.js";
import { ANNOUNCEMENT_BANNER_SPEC } from "./announcement-banner.data.js";
import type { AnnouncementBannerProps } from "./announcement-banner.types.js";

export const AnnouncementBanner = (props: AnnouncementBannerProps) => (
  <UxElement spec={ANNOUNCEMENT_BANNER_SPEC} {...props} />
);
