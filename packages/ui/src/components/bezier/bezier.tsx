"use client";

/**
 * Bezier：交互式贝塞尔缓动曲线编辑器，拖动控制点实时更新参数并对比小球与线性速度差异。
 */
import { UxElement } from "../ux-element/index.js";
import { BEZIER_SPEC } from "./bezier.data.js";
import type { BezierProps } from "./bezier.types.js";

export const Bezier = (props: BezierProps) => <UxElement spec={BEZIER_SPEC} {...props} />;
