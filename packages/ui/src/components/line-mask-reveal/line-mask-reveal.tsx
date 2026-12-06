"use client";

/**
 * LineMaskReveal：逐行从隐形遮罩下升起的宣传标题，末行落定后手绘下划线紧随勾勒，切换文案时上下错峰交替。
 */
import { UxElement } from "../ux-element/index.js";
import { LINE_MASK_REVEAL_SPEC } from "./line-mask-reveal.data.js";
import type { LineMaskRevealProps } from "./line-mask-reveal.types.js";

export const LineMaskReveal = (props: LineMaskRevealProps) => (
  <UxElement spec={LINE_MASK_REVEAL_SPEC} {...props} />
);
