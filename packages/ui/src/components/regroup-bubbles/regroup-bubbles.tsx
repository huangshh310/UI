"use client";

/**
 * RegroupBubbles：项目预算气泡图将三十六个气泡按预算大小排列，切换分组维度后碰撞重组并汇总各组名称与总预算。
 */
import { UxElement } from "../ux-element/index.js";
import { REGROUP_BUBBLES_SPEC } from "./regroup-bubbles.data.js";
import type { RegroupBubblesProps } from "./regroup-bubbles.types.js";

export const RegroupBubbles = (props: RegroupBubblesProps) => (
  <UxElement spec={REGROUP_BUBBLES_SPEC} {...props} />
);
