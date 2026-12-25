"use client";

import { DateRangePicker } from "@matt-ui/motion";
import { DEMO_TODAY } from "./data";

export default function DateRangePickerClassicDemo() {
  return (
    <div className="min-h-[470px] w-full max-w-[652px] pt-1">
      <DateRangePicker surface="classic" defaultOpen defaultCompare="previous" today={DEMO_TODAY} />
    </div>
  );
}
