"use client";

import { ScheduledRuns, type ScheduledTask } from "@matt-ui/motion";

const TASKS: readonly ScheduledTask[] = [
  { id: "c1", title: "账单对账任务", usage: 48, agent: "财务核验", at: { day: 0, session: 1 } },
  { id: "c2", title: "知识库增量切片", usage: 64, agent: "检索索引" },
  { id: "c3", title: "性能基线回放", usage: 40, agent: "压测代理" },
];

export function ScheduledRunsClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ScheduledRuns
        defaultMode="manual"
        limit={100}
        now={{ day: 0, session: 0 }}
        surface="classic"
        tasks={TASKS}
        title="周度排程托盘"
      />
    </div>
  );
}
