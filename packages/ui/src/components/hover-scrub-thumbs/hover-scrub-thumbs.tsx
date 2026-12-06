"use client";

/**
 * HoverScrubThumbs：指针在视频缩略图上左右滑动即可无点击预览关键帧画面，下方同步显示进度条与悬浮时间戳。
 */
import { UxElement } from "../ux-element/index.js";
import { HOVER_SCRUB_THUMBS_SPEC } from "./hover-scrub-thumbs.data.js";
import type { HoverScrubThumbsProps } from "./hover-scrub-thumbs.types.js";

export const HoverScrubThumbs = (props: HoverScrubThumbsProps) => (
  <UxElement spec={HOVER_SCRUB_THUMBS_SPEC} {...props} />
);
