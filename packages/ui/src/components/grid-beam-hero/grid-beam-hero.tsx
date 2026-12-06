"use client";

/**
 * GridBeamHero：暗色首屏背景中光束沿网格线纵横穿梭拖尾，指针移动时会仅点亮周围的局部网格线条。
 */
import { UxElement } from "../ux-element/index.js";
import { GRID_BEAM_HERO_SPEC } from "./grid-beam-hero.data.js";
import type { GridBeamHeroProps } from "./grid-beam-hero.types.js";

export const GridBeamHero = (props: GridBeamHeroProps) => (
  <UxElement spec={GRID_BEAM_HERO_SPEC} {...props} />
);
