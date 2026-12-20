"use client";

import { DiffTimeline } from "@matt-ui/ui";
import { AGENT_RUN_API_RESPONSE, toDiffTimelineData } from "./data";

export default function DiffTimelineAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[580px]">
      <DiffTimeline
        data={AGENT_RUN_API_RESPONSE}
        adapter={toDiffTimelineData}
        formatDuration={(seconds) => `${seconds}s`}
        labels={{
          added: "新增",
          removed: "删除",
          net: "净变更",
          filesLabel: "变更文件",
          changedLines: "变更行预览",
          acrossFiles: (count) => `共 ${count} 个文件`,
          doneSummary: (count, clock) => `完成 · ${count} 次编辑，耗时 ${clock}`,
        }}
      />
    </div>
  );
}
