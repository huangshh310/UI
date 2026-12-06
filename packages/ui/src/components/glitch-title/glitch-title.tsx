"use client";

/**
 * GlitchTitle：故障信号文字特效将标题切片错位并分离红青色差通道，支持开启持续不稳定抖动与强度调节。
 */
import { UxElement } from "../ux-element/index.js";
import { GLITCH_TITLE_SPEC } from "./glitch-title.data.js";
import type { GlitchTitleProps } from "./glitch-title.types.js";

export const GlitchTitle = (props: GlitchTitleProps) => (
  <UxElement spec={GLITCH_TITLE_SPEC} {...props} />
);
