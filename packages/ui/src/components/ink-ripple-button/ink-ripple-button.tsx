"use client";

/**
 * InkRippleButton：水墨涟漪订阅按钮从点击落点扩散染色切换状态，同时铃铛轻摇且订阅人数向上滚动加一。
 */
import { UxElement } from "../ux-element/index.js";
import { INK_RIPPLE_BUTTON_SPEC } from "./ink-ripple-button.data.js";
import type { InkRippleButtonProps } from "./ink-ripple-button.types.js";

export const InkRippleButton = (props: InkRippleButtonProps) => (
  <UxElement spec={INK_RIPPLE_BUTTON_SPEC} {...props} />
);
