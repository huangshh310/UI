"use client";

/**
 * RadioCardGroup：方案单选卡片组在切换时选框平滑滑移且圆点弹出，仅当前选中卡片的价格以完整对比度清晰高亮呈现。
 */
import { UxElement } from "../ux-element/index.js";
import { RADIO_CARD_GROUP_SPEC } from "./radio-card-group.data.js";
import type { RadioCardGroupProps } from "./radio-card-group.types.js";

export const RadioCardGroup = (props: RadioCardGroupProps) => (
  <UxElement spec={RADIO_CARD_GROUP_SPEC} {...props} />
);
