"use client";

/**
 * TreemapDrilldown：按文件夹体积切分面积的矩形树图，点击任意分类区块可下钻查看内部构成并支持返回上一级。
 */
import { UxElement } from "../ux-element/index.js";
import { TREEMAP_DRILLDOWN_SPEC } from "./treemap-drilldown.data.js";
import type { TreemapDrilldownProps } from "./treemap-drilldown.types.js";

export const TreemapDrilldown = (props: TreemapDrilldownProps) => (
  <UxElement spec={TREEMAP_DRILLDOWN_SPEC} {...props} />
);
