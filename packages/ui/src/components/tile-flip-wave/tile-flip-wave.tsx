"use client";

/**
 * TileFlipWave：六十四块拼接画格随点击波纹依次朝波动方向翻转切换背面画面，指针掠过时瓦片微微迎向抬起。
 */
import { UxElement } from "../ux-element/index.js";
import { TILE_FLIP_WAVE_SPEC } from "./tile-flip-wave.data.js";
import type { TileFlipWaveProps } from "./tile-flip-wave.types.js";

export const TileFlipWave = (props: TileFlipWaveProps) => (
  <UxElement spec={TILE_FLIP_WAVE_SPEC} {...props} />
);
