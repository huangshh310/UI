"use client";

/**
 * PaletteGenerator：五色条配色生成器，锁定心仪色条后洗牌仅刷新其余颜色，点击色条可复制色值并在下方实时预览。
 */
import { UxElement } from "../ux-element/index.js";
import { PALETTE_GENERATOR_SPEC } from "./palette-generator.data.js";
import type { PaletteGeneratorProps } from "./palette-generator.types.js";

export const PaletteGenerator = (props: PaletteGeneratorProps) => (
  <UxElement spec={PALETTE_GENERATOR_SPEC} {...props} />
);
