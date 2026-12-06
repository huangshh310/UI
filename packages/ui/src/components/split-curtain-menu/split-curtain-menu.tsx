"use client";

/**
 * SplitCurtainMenu：悬停或聚焦菜单文字时字母上下幕布裂开，露出夹层说明且开口幅度随指针位置变化。
 */
import { UxElement } from "../ux-element/index.js";
import { SPLIT_CURTAIN_MENU_SPEC } from "./split-curtain-menu.data.js";
import type { SplitCurtainMenuProps } from "./split-curtain-menu.types.js";

export const SplitCurtainMenu = (props: SplitCurtainMenuProps) => (
  <UxElement spec={SPLIT_CURTAIN_MENU_SPEC} {...props} />
);
