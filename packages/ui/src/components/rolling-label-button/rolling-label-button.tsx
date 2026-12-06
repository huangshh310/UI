"use client";

/**
 * RollingLabelButton：字符滚动动效按钮在悬停时字母依次上翻且箭头滑出再入，点击后底部色彩升起填充为持久选中状态。
 */
import { UxElement } from "../ux-element/index.js";
import { ROLLING_LABEL_BUTTON_SPEC } from "./rolling-label-button.data.js";
import type { RollingLabelButtonProps } from "./rolling-label-button.types.js";

export const RollingLabelButton = (props: RollingLabelButtonProps) => (
  <UxElement spec={ROLLING_LABEL_BUTTON_SPEC} {...props} />
);
