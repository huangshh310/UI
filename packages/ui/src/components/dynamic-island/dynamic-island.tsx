"use client";

/**
 * DynamicIsland：黑色药丸灵动岛容器，点击弹性展开并支持左右滑动切换倒计时、音乐与来电状态。
 */
import { UxElement } from "../ux-element/index.js";
import { DYNAMIC_ISLAND_SPEC } from "./dynamic-island.data.js";
import type { DynamicIslandProps } from "./dynamic-island.types.js";

export const DynamicIsland = (props: DynamicIslandProps) => (
  <UxElement spec={DYNAMIC_ISLAND_SPEC} {...props} />
);
