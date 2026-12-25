"use client";

import { DateRangePicker } from "@matt-ui/motion";
import { DEMO_TODAY } from "./data";

export default function DateRangePickerBasicDemo() {
  return (
    <div className="min-h-[450px] w-full max-w-[652px] pt-1">
      <DateRangePicker defaultOpen today={DEMO_TODAY} surface="clean" />
    </div>
  );
}
