"use client";

/**
 * GooeyFabMenu：融合黏连液体悬浮按钮，点击加号时液滴拉伸分裂出四个快捷操作，收起时则黏合吸回一体。
 */
import { UxElement } from "../ux-element/index.js";
import { GOOEY_FAB_MENU_SPEC } from "./gooey-fab-menu.data.js";
import type { GooeyFabMenuProps } from "./gooey-fab-menu.types.js";

export const GooeyFabMenu = (props: GooeyFabMenuProps) => (
  <UxElement spec={GOOEY_FAB_MENU_SPEC} {...props} />
);
