"use client";

/**
 * StickyStackCards：滚动时卡片依次吸顶停留，后续卡片滑盖上来时底层卡片逐步缩放变暗并退入阶梯层叠。
 */
import { UxElement } from "../ux-element/index.js";
import { STICKY_STACK_CARDS_SPEC } from "./sticky-stack-cards.data.js";
import type { StickyStackCardsProps } from "./sticky-stack-cards.types.js";

export const StickyStackCards = (props: StickyStackCardsProps) => (
  <UxElement spec={STICKY_STACK_CARDS_SPEC} {...props} />
);
