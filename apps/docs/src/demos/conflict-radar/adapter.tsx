"use client";

import { ConflictRadar } from "@matt-ui/ui";
import { useState } from "react";
import { toConflictRadarData, WORKSPACE_RUN_RESPONSE } from "./data";

export default function ConflictRadarAdapterDemo() {
  const [merged, setMerged] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[560px]">
      <ConflictRadar
        title="并行分支合并检查"
        data={WORKSPACE_RUN_RESPONSE}
        adapter={toConflictRadarData}
        merged={merged}
        onMerge={() => setMerged(true)}
        labels={{
          table: "智能体文件矩阵",
          legendChanged: "已改动",
          legendConflict: "冲突",
          legendKept: "已保留",
          cellChanged: "已改动",
          cellConflict: "冲突",
          cellKept: "已保留",
          cellLeftOut: "未采用",
          agentRunning: "运行中",
          agentDone: "已完成",
          statFile: () => "文件",
          statConflict: () => "冲突",
          statKept: "保留",
          lines: (from, to) => (from === to ? `第 ${from} 行` : `第 ${from}–${to} 行`),
          pickPrompt: "选择保留方案",
          pickSettled: "已选定方案",
          mergeMerged: "已合并",
          mergeUnresolved: (count) => `还有 ${count} 处冲突待定`,
          mergeWaiting: (count) => `等待 ${count} 个智能体完成`,
          mergeReady: (branches) => `合并 ${branches} 个分支`,
        }}
      />
    </div>
  );
}
