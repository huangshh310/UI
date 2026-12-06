"use client";

/**
 * ExplodedAssembly：手机各硬件层以爆炸图悬浮并附带标注，向下滚动页面时逐层锁合组装并点亮屏幕。
 */
import { UxElement } from "../ux-element/index.js";
import { EXPLODED_ASSEMBLY_SPEC } from "./exploded-assembly.data.js";
import type { ExplodedAssemblyProps } from "./exploded-assembly.types.js";

export const ExplodedAssembly = (props: ExplodedAssemblyProps) => (
  <UxElement spec={EXPLODED_ASSEMBLY_SPEC} {...props} />
);
