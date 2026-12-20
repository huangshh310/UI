"use client";

import { FanoutGrid } from "@matt-ui/ui";
import { useState } from "react";
import { BATCH_QUEUE_RESPONSE, toFanoutGridData } from "./data";

export default function FanoutGridAdapterDemo() {
  const [notice, setNotice] = useState("");

  return (
    <div className="mx-auto flex w-full max-w-[792px] flex-col gap-2">
      <FanoutGrid
        title="知识库分片解析"
        job="48 篇内部文档"
        data={BATCH_QUEUE_RESPONSE}
        adapter={toFanoutGridData}
        workers={8}
        now={4800}
        formatValue={(amount) => `¥${amount.toFixed(2)}`}
        onRetryFailed={(ids) => setNotice(`已重新入队 ${ids.length} 个失败任务`)}
        labels={{
          showOnly: "按状态筛选",
          retryFailed: "重试失败任务",
          waitingForWorker: "等待空闲节点",
          etaLeft: (span) => `预计剩余 ${span}`,
          elapsedSoFar: (span) => `已耗时 ${span}`,
          allDone: "全部完成",
          finished: "已结束",
          statuses: {
            queued: "排队中",
            running: "运行中",
            retrying: "重试中",
            done: "已完成",
            failed: "已失败",
          },
          legendStatuses: {
            queued: "排队",
            running: "运行",
            retrying: "重试",
            done: "完成",
            failed: "失败",
          },
        }}
      />
      {notice && <output className="font-mono text-xs text-muted-foreground">{notice}</output>}
    </div>
  );
}
