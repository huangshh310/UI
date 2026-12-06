"use client";

/**
 * ScatterSelection：实验成本与准确率散点选择器支持开启上限开关淡出超支点，点击任意散点即可查看该次实验的详细数据。
 */
import { UxElement } from "../ux-element/index.js";
import { SCATTER_SELECTION_SPEC } from "./scatter-selection.data.js";
import type { ScatterSelectionProps } from "./scatter-selection.types.js";

export const ScatterSelection = (props: ScatterSelectionProps) => (
  <UxElement spec={SCATTER_SELECTION_SPEC} {...props} />
);
