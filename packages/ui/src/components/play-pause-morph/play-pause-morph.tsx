"use client";

/**
 * PlayPauseMorph：播放暂停变形按钮将三角裂变为双竖线，播放时外环与声波同步填充推进，支持点击波形直接跳转。
 */
import { UxElement } from "../ux-element/index.js";
import { PLAY_PAUSE_MORPH_SPEC } from "./play-pause-morph.data.js";
import type { PlayPauseMorphProps } from "./play-pause-morph.types.js";

export const PlayPauseMorph = (props: PlayPauseMorphProps) => (
  <UxElement spec={PLAY_PAUSE_MORPH_SPEC} {...props} />
);
