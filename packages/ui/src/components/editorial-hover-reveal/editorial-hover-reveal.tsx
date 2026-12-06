"use client";

/**
 * EditorialHoverReveal：具备多层景深视差的编辑推荐卡片，悬停时标题上移并展开内容摘要与阅读按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { EDITORIAL_HOVER_REVEAL_SPEC } from "./editorial-hover-reveal.data.js";
import type { EditorialHoverRevealProps } from "./editorial-hover-reveal.types.js";

export const EditorialHoverReveal = (props: EditorialHoverRevealProps) => (
  <UxElement spec={EDITORIAL_HOVER_REVEAL_SPEC} {...props} />
);
