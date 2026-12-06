"use client";

/**
 * MegaMenuMorph：顶部菜单悬停切换时，下拉面板平滑变形并滑移至对应菜单下方，内部内容随移动方向横移。
 */
import { UxElement } from "../ux-element/index.js";
import { MEGA_MENU_MORPH_SPEC } from "./mega-menu-morph.data.js";
import type { MegaMenuMorphProps } from "./mega-menu-morph.types.js";

export const MegaMenuMorph = (props: MegaMenuMorphProps) => (
  <UxElement spec={MEGA_MENU_MORPH_SPEC} {...props} />
);
