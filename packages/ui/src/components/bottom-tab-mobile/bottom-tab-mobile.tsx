"use client";

/**
 * BottomTabMobile：带动态凹槽的移动端底部标签栏，选中项圆形按钮上浮的同时顶边滑出贴合的弧形凹口。
 */
import { UxElement } from "../ux-element/index.js";
import { BOTTOM_TAB_MOBILE_SPEC } from "./bottom-tab-mobile.data.js";
import type { BottomTabMobileProps } from "./bottom-tab-mobile.types.js";

export const BottomTabMobile = (props: BottomTabMobileProps) => (
  <UxElement spec={BOTTOM_TAB_MOBILE_SPEC} {...props} />
);
