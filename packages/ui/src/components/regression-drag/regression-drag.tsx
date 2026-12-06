"use client";

/**
 * RegressionDrag：可拖拽重拟合回归散点图，拖动数据点时回归线与置信带弹性倾斜并重算公式，开启残差可示偏离程度。
 */
import { UxElement } from "../ux-element/index.js";
import { REGRESSION_DRAG_SPEC } from "./regression-drag.data.js";
import type { RegressionDragProps } from "./regression-drag.types.js";

export const RegressionDrag = (props: RegressionDragProps) => (
  <UxElement spec={REGRESSION_DRAG_SPEC} {...props} />
);
