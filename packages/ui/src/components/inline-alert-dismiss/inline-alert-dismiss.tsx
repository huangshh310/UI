"use client";

/**
 * InlineAlertDismiss：可折叠关闭的内联告警列表，移除条目时下方告警平滑补位，错误行支持展开日志并在清空后恢复。
 */
import { UxElement } from "../ux-element/index.js";
import { INLINE_ALERT_DISMISS_SPEC } from "./inline-alert-dismiss.data.js";
import type { InlineAlertDismissProps } from "./inline-alert-dismiss.types.js";

export const InlineAlertDismiss = (props: InlineAlertDismissProps) => (
  <UxElement spec={INLINE_ALERT_DISMISS_SPEC} {...props} />
);
