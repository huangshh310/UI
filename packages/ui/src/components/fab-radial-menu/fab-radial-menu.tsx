"use client";

/**
 * FabRadialMenu：中心加号悬浮按钮旋转变为关闭图标，同时四个新建操作呈扇形依次弹出供快捷触发。
 */
import { UxElement } from "../ux-element/index.js";
import { FAB_RADIAL_MENU_SPEC } from "./fab-radial-menu.data.js";
import type { FabRadialMenuProps } from "./fab-radial-menu.types.js";

export const FabRadialMenu = (props: FabRadialMenuProps) => (
  <UxElement spec={FAB_RADIAL_MENU_SPEC} {...props} />
);
