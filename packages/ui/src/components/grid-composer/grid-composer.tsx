"use client";

/**
 * GridComposer：响应式网格布局编排器，滑动调整列数时四个内容区块会自动重排流动到对应的新网格位置。
 */
import { UxElement } from "../ux-element/index.js";
import { GRID_COMPOSER_SPEC } from "./grid-composer.data.js";
import type { GridComposerProps } from "./grid-composer.types.js";

export const GridComposer = (props: GridComposerProps) => (
  <UxElement spec={GRID_COMPOSER_SPEC} {...props} />
);
