"use client";

/**
 * PageFlipBooklet：仿真纸张翻页旅行手账，悬停翘起页角，拖拽或点击即可呈现随弧度变化的光影卷曲翻页效果。
 */
import { UxElement } from "../ux-element/index.js";
import { PAGE_FLIP_BOOKLET_SPEC } from "./page-flip-booklet.data.js";
import type { PageFlipBookletProps } from "./page-flip-booklet.types.js";

export const PageFlipBooklet = (props: PageFlipBookletProps) => (
  <UxElement spec={PAGE_FLIP_BOOKLET_SPEC} {...props} />
);
