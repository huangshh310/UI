"use client";

/**
 * DotGridWave：指针掠过点阵时触发局部色彩波纹扩散，点击画布则释放全场叠加扩散的脉冲波。
 */
import { UxElement } from "../ux-element/index.js";
import { DOT_GRID_WAVE_SPEC } from "./dot-grid-wave.data.js";
import type { DotGridWaveProps } from "./dot-grid-wave.types.js";

export const DotGridWave = (props: DotGridWaveProps) => (
  <UxElement spec={DOT_GRID_WAVE_SPEC} {...props} />
);
