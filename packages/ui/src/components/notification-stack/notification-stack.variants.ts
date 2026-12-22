/**
 * NotificationStack 的卡片叠放与语义色调样式。
 */
import type { NotificationStackTone } from "./notification-stack.types.js";

/** 徽章小胶囊按色调着色 */
export const NOTIFICATION_TONE_BADGE_CLASS: Record<NotificationStackTone, string> = {
  default: "bg-muted text-muted-foreground",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-destructive-soft text-destructive",
};

/** 叠放深度对应的下移与缩放；第一张保持原样，后排以底部为轴心露出上下边缘 */
export const NOTIFICATION_DEPTH_STYLE = [
  { transform: "translateY(0) scale(1)", opacity: 1 },
  { transform: "translateY(10px) scale(0.95)", opacity: 0.7 },
  { transform: "translateY(20px) scale(0.9)", opacity: 0.4 },
  { transform: "translateY(28px) scale(0.86)", opacity: 0 },
] as const;

/** 关闭时的滑出姿态：向上轻移并向右滑出、淡出 */
export const NOTIFICATION_EXIT_STYLE = {
  transform: "translate(48px,-18px) scale(0.96)",
  opacity: 0,
} as const;

export const NOTIFICATION_STACK_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
