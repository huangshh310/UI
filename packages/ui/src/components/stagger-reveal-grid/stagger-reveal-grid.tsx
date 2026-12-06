"use client";

/**
 * StaggerRevealGrid：滚动进入视口时卡片自左向右错峰上浮入场，图标轻微弹性缩放且标题下划线同步绘出。
 */
import { UxElement } from "../ux-element/index.js";
import { STAGGER_REVEAL_GRID_SPEC } from "./stagger-reveal-grid.data.js";
import type { StaggerRevealGridProps } from "./stagger-reveal-grid.types.js";

export const StaggerRevealGrid = (props: StaggerRevealGridProps) => (
  <UxElement spec={STAGGER_REVEAL_GRID_SPEC} {...props} />
);
