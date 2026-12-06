"use client";

/**
 * DropdownMenuStagger：点击底部账号胶囊向上展开工作区菜单，菜单项依次浮现且高亮条随指针流畅跟随。
 */
import { UxElement } from "../ux-element/index.js";
import { DROPDOWN_MENU_STAGGER_SPEC } from "./dropdown-menu-stagger.data.js";
import type { DropdownMenuStaggerProps } from "./dropdown-menu-stagger.types.js";

export const DropdownMenuStagger = (props: DropdownMenuStaggerProps) => (
  <UxElement spec={DROPDOWN_MENU_STAGGER_SPEC} {...props} />
);
