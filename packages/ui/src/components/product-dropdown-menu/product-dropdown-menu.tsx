"use client";

/**
 * ProductDropdownMenu：悬停触发的产品下拉菜单从按钮下方弹性展开并翻转箭头，移动光标时菜单项柔和背景随之丝滑跟随。
 */
import { UxElement } from "../ux-element/index.js";
import { PRODUCT_DROPDOWN_MENU_SPEC } from "./product-dropdown-menu.data.js";
import type { ProductDropdownMenuProps } from "./product-dropdown-menu.types.js";

export const ProductDropdownMenu = (props: ProductDropdownMenuProps) => (
  <UxElement spec={PRODUCT_DROPDOWN_MENU_SPEC} {...props} />
);
