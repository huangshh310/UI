"use client";

/**
 * VideoTextTitle：将动态实景视频镂空嵌入超大标题文字内部的视觉标题，支持切换场景芯片、暂停播放与指针微视差。
 */
import { UxElement } from "../ux-element/index.js";
import { VIDEO_TEXT_TITLE_SPEC } from "./video-text-title.data.js";
import type { VideoTextTitleProps } from "./video-text-title.types.js";

export const VideoTextTitle = (props: VideoTextTitleProps) => (
  <UxElement spec={VIDEO_TEXT_TITLE_SPEC} {...props} />
);
