"use client";

import { ScheduledRuns } from "@matt-ui/motion";
import { CLASSIC_SCHEDULED_TASKS, SCHEDULE_DAYS, SCHEDULE_SESSIONS } from "./data";

export default function ScheduledRunsClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ScheduledRuns
        defaultMode="manual"
        limit={100}
        now={{ day: 0, session: 0 }}
        surface="classic"
        data={CLASSIC_SCHEDULED_TASKS}
        days={SCHEDULE_DAYS}
        sessions={SCHEDULE_SESSIONS}
        title="周度排程托盘"
      />
    </div>
  );
}
