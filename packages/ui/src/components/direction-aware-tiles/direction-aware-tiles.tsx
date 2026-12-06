"use client";

/**
 * DirectionAwareTiles：能感知指针切入与离开方向的项目瓷砖网格，说明遮罩总从进入一侧滑入并顺着离开一侧抽离。
 */
import { UxElement } from "../ux-element/index.js";
import { DIRECTION_AWARE_TILES_SPEC } from "./direction-aware-tiles.data.js";
import type { DirectionAwareTilesProps } from "./direction-aware-tiles.types.js";

export const DirectionAwareTiles = (props: DirectionAwareTilesProps) => (
  <UxElement spec={DIRECTION_AWARE_TILES_SPEC} {...props} />
);
