"use client";

/**
 * MorphPopover：新建胶囊按钮连续膨胀变形为功能菜单面板，选定操作后平滑回缩并短暂提示已完成状态。
 */
import { UxElement } from "../ux-element/index.js";
import { MORPH_POPOVER_SPEC } from "./morph-popover.data.js";
import type { MorphPopoverProps } from "./morph-popover.types.js";

export const MorphPopover = (props: MorphPopoverProps) => (
  <UxElement spec={MORPH_POPOVER_SPEC} {...props} />
);
