"use client";

/**
 * NotificationBell：通知铃铛下拉面板在新消息到达时摇晃并弹出计数，支持单条标记已读及逐项清除全部未读圆点。
 */
import { UxElement } from "../ux-element/index.js";
import { NOTIFICATION_BELL_SPEC } from "./notification-bell.data.js";
import type { NotificationBellProps } from "./notification-bell.types.js";

export const NotificationBell = (props: NotificationBellProps) => (
  <UxElement spec={NOTIFICATION_BELL_SPEC} {...props} />
);
