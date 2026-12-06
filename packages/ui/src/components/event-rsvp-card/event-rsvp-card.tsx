"use client";

/**
 * EventRsvpCard：活动出席确认卡片，选择参加后头像插入参与者前列并伴随礼花与日历添加按钮展开。
 */
import { UxElement } from "../ux-element/index.js";
import { EVENT_RSVP_CARD_SPEC } from "./event-rsvp-card.data.js";
import type { EventRsvpCardProps } from "./event-rsvp-card.types.js";

export const EventRsvpCard = (props: EventRsvpCardProps) => (
  <UxElement spec={EVENT_RSVP_CARD_SPEC} {...props} />
);
