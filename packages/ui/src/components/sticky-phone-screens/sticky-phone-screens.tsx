"use client";

/**
 * StickyPhoneScreens：左侧手机模型固定居中，随右侧功能文案滚动平滑推入对应界面并伴随轻微倾斜回正。
 */
import { UxElement } from "../ux-element/index.js";
import { STICKY_PHONE_SCREENS_SPEC } from "./sticky-phone-screens.data.js";
import type { StickyPhoneScreensProps } from "./sticky-phone-screens.types.js";

export const StickyPhoneScreens = (props: StickyPhoneScreensProps) => (
  <UxElement spec={STICKY_PHONE_SCREENS_SPEC} {...props} />
);
