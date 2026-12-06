"use client";

/**
 * KineticCaptions：随语音节拍逐词弹入的动态字幕播放器，重点词汇放大高亮，句末整行折叠切换并伴随声波起伏。
 */
import { UxElement } from "../ux-element/index.js";
import { KINETIC_CAPTIONS_SPEC } from "./kinetic-captions.data.js";
import type { KineticCaptionsProps } from "./kinetic-captions.types.js";

export const KineticCaptions = (props: KineticCaptionsProps) => (
  <UxElement spec={KINETIC_CAPTIONS_SPEC} {...props} />
);
