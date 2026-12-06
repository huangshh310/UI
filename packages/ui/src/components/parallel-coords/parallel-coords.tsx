"use client";

/**
 * ParallelCoords：平行坐标多维图表跨五轴绘制四十二款笔记本曲线，支持在轴上框选区间叠加筛选并高亮图例。
 */
import { UxElement } from "../ux-element/index.js";
import { PARALLEL_COORDS_SPEC } from "./parallel-coords.data.js";
import type { ParallelCoordsProps } from "./parallel-coords.types.js";

export const ParallelCoords = (props: ParallelCoordsProps) => (
  <UxElement spec={PARALLEL_COORDS_SPEC} {...props} />
);
