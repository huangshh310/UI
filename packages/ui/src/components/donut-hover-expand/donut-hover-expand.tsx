"use client";

/**
 * DonutHoverExpand：悬停环形图扇区可外移加粗并展示占比详情，点击扇区或图例可动态剔除并重组。
 */
import { UxElement } from "../ux-element/index.js";
import { DONUT_HOVER_EXPAND_SPEC } from "./donut-hover-expand.data.js";
import type { DonutHoverExpandProps } from "./donut-hover-expand.types.js";

export const DonutHoverExpand = (props: DonutHoverExpandProps) => (
  <UxElement spec={DONUT_HOVER_EXPAND_SPEC} {...props} />
);
