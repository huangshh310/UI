"use client";

/**
 * LogoWallCycle：客户品牌标志轮播墙，各单元格错开时间由模糊转清晰替换上新，悬停单格时暂停并滑出案例链接。
 */
import { UxElement } from "../ux-element/index.js";
import { LOGO_WALL_CYCLE_SPEC } from "./logo-wall-cycle.data.js";
import type { LogoWallCycleProps } from "./logo-wall-cycle.types.js";

export const LogoWallCycle = (props: LogoWallCycleProps) => (
  <UxElement spec={LOGO_WALL_CYCLE_SPEC} {...props} />
);
