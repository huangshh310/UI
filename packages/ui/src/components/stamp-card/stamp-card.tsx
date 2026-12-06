"use client";

/**
 * StampCard：十格咖啡集点卡，每次点击模拟印章落下盖印，集满十枚后卡片翻转揭晓免单奖励。
 */
import { UxElement } from "../ux-element/index.js";
import { STAMP_CARD_SPEC } from "./stamp-card.data.js";
import type { StampCardProps } from "./stamp-card.types.js";

export const StampCard = (props: StampCardProps) => <UxElement spec={STAMP_CARD_SPEC} {...props} />;
