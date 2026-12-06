"use client";

/**
 * FontPairing：字体搭配与字阶比例调节器，切换方案时预览排版模糊锐化过渡并支持一键复制 CSS 变量。
 */
import { UxElement } from "../ux-element/index.js";
import { FONT_PAIRING_SPEC } from "./font-pairing.data.js";
import type { FontPairingProps } from "./font-pairing.types.js";

export const FontPairing = (props: FontPairingProps) => (
  <UxElement spec={FONT_PAIRING_SPEC} {...props} />
);
