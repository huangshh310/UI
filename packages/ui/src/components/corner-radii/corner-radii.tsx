"use client";

/**
 * CornerRadii：同步调节矩形四角圆润度的交互编辑器，拖拽左上角手柄即可让四个圆角联动并实时更新数值。
 */
import { UxElement } from "../ux-element/index.js";
import { CORNER_RADII_SPEC } from "./corner-radii.data.js";
import type { CornerRadiiProps } from "./corner-radii.types.js";

export const CornerRadii = (props: CornerRadiiProps) => (
  <UxElement spec={CORNER_RADII_SPEC} {...props} />
);
