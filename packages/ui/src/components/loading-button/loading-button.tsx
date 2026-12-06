"use client";

/**
 * LoadingButton：发布按钮在点击后挤压收缩为旋转加载圆环，完成后先在薄荷绿圆圈内绘出对勾再恢复原始宽度。
 */
import { UxElement } from "../ux-element/index.js";
import { LOADING_BUTTON_SPEC } from "./loading-button.data.js";
import type { LoadingButtonProps } from "./loading-button.types.js";

export const LoadingButton = (props: LoadingButtonProps) => (
  <UxElement spec={LOADING_BUTTON_SPEC} {...props} />
);
