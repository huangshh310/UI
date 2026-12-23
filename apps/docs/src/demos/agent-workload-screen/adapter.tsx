"use client";

import { AgentWorkloadScreen, type AgentWorkloadScreenData } from "@matt-ui/screens";
import { RAW_CLUSTER_WORKLOAD_PAYLOAD, type RawClusterWorkloadPayload } from "./data";

const adaptClusterWorkload = (raw: RawClusterWorkloadPayload): AgentWorkloadScreenData => ({
  title: raw.clusterName,
  subtitle: "通过 adapter 将调度池原始指标载荷映射为逐小时热力矩阵与配额条",
  hours: raw.timeline,
  currentHour: raw.activeWindow,
  summary: {
    busiestHour: raw.peakWindow,
    maxWaitSeconds: raw.worstQueueSec,
    liveUtilizationPercent: raw.utilization,
  },
  agents: raw.pools.map((pool) => ({
    id: pool.id,
    name: pool.label,
    role: pool.duty,
    status: pool.busy / pool.limit >= 0.85 ? "throttled" : "active",
    currentConcurrency: pool.busy,
    quotaLimit: pool.limit,
    slots: pool.cells.map((cell) => ({
      hour: cell.hour,
      utilizationPercent: cell.ratio,
      runsCount: cell.jobs,
    })),
  })),
});

export default function AgentWorkloadScreenAdapterDemo() {
  return (
    <AgentWorkloadScreen
      data={RAW_CLUSTER_WORKLOAD_PAYLOAD}
      adapter={adaptClusterWorkload}
      labels={{ limitsHeading: "推理池并发配额" }}
    />
  );
}
