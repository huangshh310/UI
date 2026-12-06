"use client";

/**
 * PadlockToggle：挂锁开关点击时锁孔旋转且锁梁弹起解锁，开启共享后依次展示可见成员头像并联动切换颜色说明。
 */
import { UxElement } from "../ux-element/index.js";
import { PADLOCK_TOGGLE_SPEC } from "./padlock-toggle.data.js";
import type { PadlockToggleProps } from "./padlock-toggle.types.js";

export const PadlockToggle = (props: PadlockToggleProps) => (
  <UxElement spec={PADLOCK_TOGGLE_SPEC} {...props} />
);
