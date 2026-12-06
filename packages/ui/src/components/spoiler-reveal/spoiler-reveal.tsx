"use client";

/**
 * SpoilerReveal：将剧透文字遮盖在闪烁沙粒下方，点击后沙粒自触点向四周散开并渐显完整内容。
 */
import { UxElement } from "../ux-element/index.js";
import { SPOILER_REVEAL_SPEC } from "./spoiler-reveal.data.js";
import type { SpoilerRevealProps } from "./spoiler-reveal.types.js";

export const SpoilerReveal = (props: SpoilerRevealProps) => (
  <UxElement spec={SPOILER_REVEAL_SPEC} {...props} />
);
