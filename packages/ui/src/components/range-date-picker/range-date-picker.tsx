"use client";

/**
 * RangeDatePicker：日期区间日历在选定起止日前使色带随光标延伸，锁定后同步更新顶部双框并在切月时横向滑动切换。
 */
import { UxElement } from "../ux-element/index.js";
import { RANGE_DATE_PICKER_SPEC } from "./range-date-picker.data.js";
import type { RangeDatePickerProps } from "./range-date-picker.types.js";

export const RangeDatePicker = (props: RangeDatePickerProps) => (
  <UxElement spec={RANGE_DATE_PICKER_SPEC} {...props} />
);
