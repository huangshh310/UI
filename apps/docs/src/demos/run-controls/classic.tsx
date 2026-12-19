"use client";

import { RunControls, type RunQueueItem, type RunStatus } from "@matt-ui/motion";
import { useState } from "react";

const SAMPLE_TEXT =
  "已定位订单查询慢的根因：列表接口缺少 (tenant_id, status, created_at DESC) 联合覆盖索引，导致全表排序耗时 1.4s。";

export function RunControlsClassic() {
  const [status, setStatus] = useState<RunStatus>("stopped");
  const [queue, setQueue] = useState<RunQueueItem[]>([
    { id: "c1", text: "生成线上无锁建索引迁移脚本" },
  ]);
  return (
    <RunControls
      surface="classic"
      agent={{ id: "sql-agent", name: "SQL 诊断代理" }}
      prompt="分析订单列表接口 P99 升高的原因并给出索引方案"
      answer={status === "idle" ? "" : SAMPLE_TEXT}
      status={status}
      defaultPermission="edits"
      context={0.84}
      took={6}
      queue={queue}
      onResume={() => setStatus("done")}
      onRetry={() => setStatus("done")}
      onDismiss={() => setStatus("idle")}
      onStop={() => setStatus("stopped")}
      onSend={() => setStatus("done")}
      onQueue={(text) => setQueue((prev) => [...prev, { id: `${Date.now()}`, text }])}
      onUnqueue={(id) => setQueue((prev) => prev.filter((item) => item.id !== id))}
    />
  );
}
