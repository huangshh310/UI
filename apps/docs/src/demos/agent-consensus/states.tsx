"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentConsensus, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { QUORUM_CONSENSUS_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentConsensusStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full max-w-[640px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentConsensus
        title="发布评审"
        question="今天是否全量发布？"
        status={status}
        data={status === "success" ? QUORUM_CONSENSUS_DATA : undefined}
        error="无法获取共识投票结果，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前评审尚未收到投票" }}
      />
    </div>
  );
}
