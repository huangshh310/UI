"use client";

/**
 * SlotBooking：选中日期后依次浮现可选时段，点击时段按钮自动拆分出确认按钮以完成预约。
 */
import { UxElement } from "../ux-element/index.js";
import { SLOT_BOOKING_SPEC } from "./slot-booking.data.js";
import type { SlotBookingProps } from "./slot-booking.types.js";

export const SlotBooking = (props: SlotBookingProps) => (
  <UxElement spec={SLOT_BOOKING_SPEC} {...props} />
);
