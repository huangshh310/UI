"use client";

import { BillingSchedule } from "@matt-ui/motion";
import { BASIC_SCHEDULE, ENTERPRISE_CATALOG, formatZhDate } from "./data";

export default function BillingScheduleBasic() {
  return (
    <div className="mx-auto flex min-h-[26rem] w-full max-w-[38rem] items-start justify-center">
      <BillingSchedule
        catalog={ENTERPRISE_CATALOG}
        currency="$"
        defaultValue={BASIC_SCHEDULE}
        formatDate={formatZhDate}
        title="创建计费排期"
      />
    </div>
  );
}
