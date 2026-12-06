"use client";

/**
 * CheckinTicket：模拟现场扫码入场的电子票核验界面，点击票面完成核验标记并支持再次点击签发新票。
 */
import { UxElement } from "../ux-element/index.js";
import { CHECKIN_TICKET_SPEC } from "./checkin-ticket.data.js";
import type { CheckinTicketProps } from "./checkin-ticket.types.js";

export const CheckinTicket = (props: CheckinTicketProps) => (
  <UxElement spec={CHECKIN_TICKET_SPEC} {...props} />
);
