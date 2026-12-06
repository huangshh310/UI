"use client";

/**
 * SlideToConfirm：带扫光引导的滑动支付确认轨道，滑到底部自动压缩为绿色完成胶囊并绘出对勾。
 */
import { UxElement } from "../ux-element/index.js";
import { SLIDE_TO_CONFIRM_SPEC } from "./slide-to-confirm.data.js";
import type { SlideToConfirmProps } from "./slide-to-confirm.types.js";

export const SlideToConfirm = (props: SlideToConfirmProps) => (
  <UxElement spec={SLIDE_TO_CONFIRM_SPEC} {...props} />
);
