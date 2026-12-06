"use client";

/**
 * TextOnWavePath：沿起伏波浪曲线持续流动的字符路径动画，输入任意文字并调节波幅与流速即可实时重绘。
 */
import { UxElement } from "../ux-element/index.js";
import { TEXT_ON_WAVE_PATH_SPEC } from "./text-on-wave-path.data.js";
import type { TextOnWavePathProps } from "./text-on-wave-path.types.js";

export const TextOnWavePath = (props: TextOnWavePathProps) => (
  <UxElement spec={TEXT_ON_WAVE_PATH_SPEC} {...props} />
);
