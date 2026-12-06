"use client";

/**
 * ScheduledOutbox：定时邮件发件箱卡片管理待发邮件，点击预约时段即可修改发送时间，或点击发送箭头跳过等待立即发出。
 */
import { UxElement } from "../ux-element/index.js";
import { SCHEDULED_OUTBOX_SPEC } from "./scheduled-outbox.data.js";
import type { ScheduledOutboxProps } from "./scheduled-outbox.types.js";

export const ScheduledOutbox = (props: ScheduledOutboxProps) => (
  <UxElement spec={SCHEDULED_OUTBOX_SPEC} {...props} />
);
