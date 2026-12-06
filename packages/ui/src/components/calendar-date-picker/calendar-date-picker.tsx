"use client";

/**
 * CalendarDatePicker：单月日历选择器，选中圆圈弹性跳跃至目标日期，切换月份左右滑动且自动禁用过去日期。
 */
import { UxElement } from "../ux-element/index.js";
import { CALENDAR_DATE_PICKER_SPEC } from "./calendar-date-picker.data.js";
import type { CalendarDatePickerProps } from "./calendar-date-picker.types.js";

export const CalendarDatePicker = (props: CalendarDatePickerProps) => (
  <UxElement spec={CALENDAR_DATE_PICKER_SPEC} {...props} />
);
