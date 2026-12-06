"use client";

/**
 * MagneticLetterButton：磁性视差箭头按钮，按钮与文字按不同深度向指针吸附，悬停时右侧圆点漫满按钮且点击箭矢穿出。
 */
import { UxElement } from "../ux-element/index.js";
import { MAGNETIC_LETTER_BUTTON_SPEC } from "./magnetic-letter-button.data.js";
import type { MagneticLetterButtonProps } from "./magnetic-letter-button.types.js";

export const MagneticLetterButton = (props: MagneticLetterButtonProps) => (
  <UxElement spec={MAGNETIC_LETTER_BUTTON_SPEC} {...props} />
);
