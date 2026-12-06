"use client";

/**
 * Floorplan：交互式工作室平面户型图，点击不同房间区块时高亮显示边界并同步更新房间名称与面积。
 */
import { UxElement } from "../ux-element/index.js";
import { FLOORPLAN_SPEC } from "./floorplan.data.js";
import type { FloorplanProps } from "./floorplan.types.js";

export const Floorplan = (props: FloorplanProps) => <UxElement spec={FLOORPLAN_SPEC} {...props} />;
