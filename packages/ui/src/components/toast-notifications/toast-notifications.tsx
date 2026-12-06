"use client";

/**
 * ToastNotifications：带自绘对勾与倒计时进度条的堆叠轻提示，悬停可扇形展开并暂停计时，支持横划关闭或撤销。
 */
import { UxElement } from "../ux-element/index.js";
import { TOAST_NOTIFICATIONS_SPEC } from "./toast-notifications.data.js";
import type { ToastNotificationsProps } from "./toast-notifications.types.js";

export const ToastNotifications = (props: ToastNotificationsProps) => (
  <UxElement spec={TOAST_NOTIFICATIONS_SPEC} {...props} />
);
