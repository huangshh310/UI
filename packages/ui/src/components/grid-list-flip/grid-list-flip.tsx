"use client";

/**
 * GridListFlip：网格与列表视图平滑变形切换器，切换时图片无缝位移缩放，并在落位后淡入列表专属描述文案。
 */
import { UxElement } from "../ux-element/index.js";
import { GRID_LIST_FLIP_SPEC } from "./grid-list-flip.data.js";
import type { GridListFlipProps } from "./grid-list-flip.types.js";

export const GridListFlip = (props: GridListFlipProps) => (
  <UxElement spec={GRID_LIST_FLIP_SPEC} {...props} />
);
