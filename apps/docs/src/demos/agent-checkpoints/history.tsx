"use client";

import { AgentCheckpoints } from "@matt-ui/ui";
import { TRAFFIC_CHECKPOINTS } from "./data";

export default function CheckpointHistoryDemo() {
  return (
    <AgentCheckpoints
      className="max-w-[480px]"
      title="运行记录"
      task="流量分析"
      data={TRAFFIC_CHECKPOINTS}
      formatValue={(amount) => `¥${amount.toFixed(2)}`}
      formatDate={(ms) => `${ms / 1000} 秒`}
    />
  );
}
