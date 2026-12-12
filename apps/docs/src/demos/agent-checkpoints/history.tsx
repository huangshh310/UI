"use client";

import { AgentCheckpoints, type Checkpoint } from "@matt-ui/ui";

const checkpoints: Checkpoint[] = [
  { id: "read", title: "读取访问日志", at: 9000, cost: 0.08 },
  { id: "query", title: "按地区分组", parent: "read", at: 26000, cost: 0.12 },
  { id: "export", title: "导出明细", parent: "query", at: 53000, status: "stopped", cost: 0.03 },
  { id: "sample", title: "抽取异常请求", parent: "query", at: 72000, cost: 0.09 },
  { id: "report", title: "汇总异常来源", parent: "sample", at: 96000, cost: 0.14 },
];

export const CheckpointHistoryDemo = () => (
  <AgentCheckpoints
    className="max-w-[480px]"
    title="运行记录"
    task="流量分析"
    checkpoints={checkpoints}
    formatCost={(amount) => `¥${amount.toFixed(2)}`}
    formatTime={(ms) => `${ms / 1000} 秒`}
  />
);
