"use client";

/**
 * WaveLetters：随指针靠近而独立弹性起伏并变色缩放阴影的字母标志，点击按钮可从左至右发送一次整波涟漪。
 */
import { UxElement } from "../ux-element/index.js";
import { WAVE_LETTERS_SPEC } from "./wave-letters.data.js";
import type { WaveLettersProps } from "./wave-letters.types.js";

export const WaveLetters = (props: WaveLettersProps) => (
  <UxElement spec={WAVE_LETTERS_SPEC} {...props} />
);
