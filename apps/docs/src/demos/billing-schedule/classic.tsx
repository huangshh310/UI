"use client";

import { BillingSchedule } from "@matt-ui/motion";
import { CLASSIC_SCHEDULE, ENTERPRISE_CATALOG, formatZhDate } from "./data";

export default function BillingScheduleClassic() {
  return (
    <div className="mx-auto flex w-full max-w-[38rem] justify-center">
      <BillingSchedule
        catalog={ENTERPRISE_CATALOG}
        currency="$"
        defaultValue={CLASSIC_SCHEDULE}
        formatDate={formatZhDate}
        surface="classic"
        title="创建计费排期"
      />
    </div>
  );
}
