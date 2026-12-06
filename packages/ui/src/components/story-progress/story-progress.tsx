"use client";

/**
 * StoryProgress：顶部进度条自动推进的多页动态故事播放器，支持左右点按切换、长按暂停及立方体翻页。
 */
import { UxElement } from "../ux-element/index.js";
import { STORY_PROGRESS_SPEC } from "./story-progress.data.js";
import type { StoryProgressProps } from "./story-progress.types.js";

export const StoryProgress = (props: StoryProgressProps) => (
  <UxElement spec={STORY_PROGRESS_SPEC} {...props} />
);
