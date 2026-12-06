"use client";

/**
 * SkeletonCards：内容加载期间以等位闪烁骨架屏占位，数据就绪后封面、标题与作者依次淡入呈现。
 */
import { UxElement } from "../ux-element/index.js";
import { SKELETON_CARDS_SPEC } from "./skeleton-cards.data.js";
import type { SkeletonCardsProps } from "./skeleton-cards.types.js";

export const SkeletonCards = (props: SkeletonCardsProps) => (
  <UxElement spec={SKELETON_CARDS_SPEC} {...props} />
);
