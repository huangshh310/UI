"use client";

/**
 * HamburgerFullscreen：汉堡按钮三线折叠为叉号的同时菜单背景从按钮处圆形扩散全屏，大字导航条目逐行升起。
 */
import { UxElement } from "../ux-element/index.js";
import { HAMBURGER_FULLSCREEN_SPEC } from "./hamburger-fullscreen.data.js";
import type { HamburgerFullscreenProps } from "./hamburger-fullscreen.types.js";

export const HamburgerFullscreen = (props: HamburgerFullscreenProps) => (
  <UxElement spec={HAMBURGER_FULLSCREEN_SPEC} {...props} />
);
