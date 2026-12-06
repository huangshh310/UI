"use client";

/**
 * ScrollExpandVideo：滚动吸顶扩屏视频在向下滚动时固定位置并向两侧拓宽，铺满画幅后自动切换为播放态并上升显示字幕条。
 */
import { UxElement } from "../ux-element/index.js";
import { SCROLL_EXPAND_VIDEO_SPEC } from "./scroll-expand-video.data.js";
import type { ScrollExpandVideoProps } from "./scroll-expand-video.types.js";

export const ScrollExpandVideo = (props: ScrollExpandVideoProps) => (
  <UxElement spec={SCROLL_EXPAND_VIDEO_SPEC} {...props} />
);
