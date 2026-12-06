"use client";

/**
 * Minimap：大画板视口配全局缩略小地图，拖拽紫色视口框或按方向键即可同步平移主画布显示区域。
 */
import { UxElement } from "../ux-element/index.js";
import { MINIMAP_SPEC } from "./minimap.data.js";
import type { MinimapProps } from "./minimap.types.js";

export const Minimap = (props: MinimapProps) => <UxElement spec={MINIMAP_SPEC} {...props} />;
