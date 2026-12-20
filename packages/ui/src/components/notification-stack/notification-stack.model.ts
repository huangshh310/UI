/**
 * NotificationStack 的默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { NotificationStackLabels } from "./notification-stack.types.js";

export const DEFAULT_NOTIFICATION_STACK_LABELS: NotificationStackLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "没有新通知",
  dismiss: (title) => `关闭通知：${title}`,
};
