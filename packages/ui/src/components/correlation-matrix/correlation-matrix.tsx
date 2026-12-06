"use client";

/**
 * CorrelationMatrix：以色彩深浅反映四组变量相关强度的矩阵热图，点击任意格即可查看对应变量组合与相关系数。
 */
import { UxElement } from "../ux-element/index.js";
import { CORRELATION_MATRIX_SPEC } from "./correlation-matrix.data.js";
import type { CorrelationMatrixProps } from "./correlation-matrix.types.js";

export const CorrelationMatrix = (props: CorrelationMatrixProps) => (
  <UxElement spec={CORRELATION_MATRIX_SPEC} {...props} />
);
