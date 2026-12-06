"use client";

/**
 * AnnouncementBar：胶囊形态的多条公告轮播组件，支持悬停暂停与关闭后折叠为可再次展开的图标按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { ANNOUNCEMENT_BAR_SPEC } from "./announcement-bar.data.js";
import type { AnnouncementBarProps } from "./announcement-bar.types.js";

export const AnnouncementBar = (props: AnnouncementBarProps) => (
  <UxElement spec={ANNOUNCEMENT_BAR_SPEC} {...props} />
);
