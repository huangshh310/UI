"use client";

/**
 * MobileDrillMenu：移动端汉堡菜单展开后支持逐层钻取子菜单，左右滑动切换层级并同步更新顶部标题与返回按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { MOBILE_DRILL_MENU_SPEC } from "./mobile-drill-menu.data.js";
import type { MobileDrillMenuProps } from "./mobile-drill-menu.types.js";

export const MobileDrillMenu = (props: MobileDrillMenuProps) => (
  <UxElement spec={MOBILE_DRILL_MENU_SPEC} {...props} />
);
