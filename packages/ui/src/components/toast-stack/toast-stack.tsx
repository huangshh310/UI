"use client";

/**
 * ToastStack：新消息自底部升至前排同时旧提示缩放退后叠放，悬停展开完整列表且支持状态平滑转化。
 */
import { UxElement } from "../ux-element/index.js";
import { TOAST_STACK_SPEC } from "./toast-stack.data.js";
import type { ToastStackProps } from "./toast-stack.types.js";

export const ToastStack = (props: ToastStackProps) => (
  <UxElement spec={TOAST_STACK_SPEC} {...props} />
);
