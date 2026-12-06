"use client";

/**
 * ScratchCard：仿真刮刮乐卡片在光标擦拭银色涂层时伴随碎屑飞溅，刮开过半后自动揭开底图并在中奖时绽放彩带礼花。
 */
import { UxElement } from "../ux-element/index.js";
import { SCRATCH_CARD_SPEC } from "./scratch-card.data.js";
import type { ScratchCardProps } from "./scratch-card.types.js";

export const ScratchCard = (props: ScratchCardProps) => (
  <UxElement spec={SCRATCH_CARD_SPEC} {...props} />
);
