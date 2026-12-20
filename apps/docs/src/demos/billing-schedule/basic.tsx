"use client";

import { BillingSchedule } from "@matt-ui/motion";

export function BillingScheduleBasic() {
  return (
    <div className="mx-auto flex min-h-[26rem] w-full max-w-[38rem] items-start justify-center">
      <BillingSchedule
        currency="$"
        defaultDuration="milestone"
        defaultStart="2026-01-01"
        phase="实施部署阶段"
        title="创建计费排期"
      />
    </div>
  );
}
