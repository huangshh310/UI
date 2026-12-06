"use client";

/**
 * StarfieldWarp：从中心迎面飞驰而来的星空粒子画布，长按加速拉长星轨并偏蓝跃迁，移动指针可微调方向。
 */
import { UxElement } from "../ux-element/index.js";
import { STARFIELD_WARP_SPEC } from "./starfield-warp.data.js";
import type { StarfieldWarpProps } from "./starfield-warp.types.js";

export const StarfieldWarp = (props: StarfieldWarpProps) => (
  <UxElement spec={STARFIELD_WARP_SPEC} {...props} />
);
