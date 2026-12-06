"use client";

/**
 * AnnouncementPill：带扫光动效的胶囊公告条，悬停高亮并前推箭头，点击即可向下展开最新三条更新。
 */
import { UxElement } from "../ux-element/index.js";
import { ANNOUNCEMENT_PILL_SPEC } from "./announcement-pill.data.js";
import type { AnnouncementPillProps } from "./announcement-pill.types.js";

export const AnnouncementPill = (props: AnnouncementPillProps) => (
  <UxElement spec={ANNOUNCEMENT_PILL_SPEC} {...props} />
);
