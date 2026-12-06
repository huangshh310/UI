"use client";

/**
 * VideoChapters：将视频按时间章节拆分的轨道播放器，点击下方任意章节即可同步跳转预览画面与播放进度时间。
 */
import { UxElement } from "../ux-element/index.js";
import { VIDEO_CHAPTERS_SPEC } from "./video-chapters.data.js";
import type { VideoChaptersProps } from "./video-chapters.types.js";

export const VideoChapters = (props: VideoChaptersProps) => (
  <UxElement spec={VIDEO_CHAPTERS_SPEC} {...props} />
);
