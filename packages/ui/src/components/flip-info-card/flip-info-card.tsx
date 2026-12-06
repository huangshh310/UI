"use client";

/**
 * FlipInfoCard：支持 3D 拖拽翻转的会员卡，正面全息光泽随倾角流动，锁定后卡片转为灰度沉降状态。
 */
import { UxElement } from "../ux-element/index.js";
import { FLIP_INFO_CARD_SPEC } from "./flip-info-card.data.js";
import type { FlipInfoCardProps } from "./flip-info-card.types.js";

export const FlipInfoCard = (props: FlipInfoCardProps) => (
  <UxElement spec={FLIP_INFO_CARD_SPEC} {...props} />
);
