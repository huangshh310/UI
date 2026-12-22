"use client";

import { AgentSchedulesScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_SCHEDULES_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentSchedulesScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentSchedulesScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_SCHEDULES_SAMPLE_DATA}
        onToggleSchedule={(schedule, enabled) =>
          setLastEvent(`已${enabled ? "启用" : "暂停"}调度任务：${schedule.name}`)
        }
        onRunNow={(schedule) => setLastEvent(`已手动触发执行：${schedule.name}`)}
        onCreateSchedule={(draft) =>
          setLastEvent(`已新建定时任务：${draft.name}（${draft.cadenceLabel}）`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
