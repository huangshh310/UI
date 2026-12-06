"use client";

/**
 * SwipeCardStack：支持左右拖拽并伴随倾斜与状态印章的卡片堆叠，划出即可切换下一张并支持一键撤销。
 */
import { UxElement } from "../ux-element/index.js";
import { SWIPE_CARD_STACK_SPEC } from "./swipe-card-stack.data.js";
import type { SwipeCardStackProps } from "./swipe-card-stack.types.js";

export const SwipeCardStack = (props: SwipeCardStackProps) => (
  <UxElement spec={SWIPE_CARD_STACK_SPEC} {...props} />
);
