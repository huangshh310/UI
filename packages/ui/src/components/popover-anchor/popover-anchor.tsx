"use client";

/**
 * PopoverAnchor：锚点定位表情回应气泡从按钮处生长展开，选中表情后弹出计数标签并回缩收起，支持点击外部关闭。
 */
import { UxElement } from "../ux-element/index.js";
import { POPOVER_ANCHOR_SPEC } from "./popover-anchor.data.js";
import type { PopoverAnchorProps } from "./popover-anchor.types.js";

export const PopoverAnchor = (props: PopoverAnchorProps) => (
  <UxElement spec={POPOVER_ANCHOR_SPEC} {...props} />
);
