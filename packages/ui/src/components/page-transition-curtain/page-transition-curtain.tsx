"use client";

/**
 * PageTransitionCurtain：切换顶部导航页面时底部升起过渡幕布并短暂显示目标页名称，幕布收起后新页面内容按序浮现。
 */
import { UxElement } from "../ux-element/index.js";
import { PAGE_TRANSITION_CURTAIN_SPEC } from "./page-transition-curtain.data.js";
import type { PageTransitionCurtainProps } from "./page-transition-curtain.types.js";

export const PageTransitionCurtain = (props: PageTransitionCurtainProps) => (
  <UxElement spec={PAGE_TRANSITION_CURTAIN_SPEC} {...props} />
);
