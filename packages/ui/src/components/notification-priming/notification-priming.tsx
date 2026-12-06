"use client";

/**
 * NotificationPriming：在请求浏览器通知权限前先以友好卡片征询意愿，点击开启后弹出顶部气泡指引用户点击允许。
 */
import { UxElement } from "../ux-element/index.js";
import { NOTIFICATION_PRIMING_SPEC } from "./notification-priming.data.js";
import type { NotificationPrimingProps } from "./notification-priming.types.js";

export const NotificationPriming = (props: NotificationPrimingProps) => (
  <UxElement spec={NOTIFICATION_PRIMING_SPEC} {...props} />
);
