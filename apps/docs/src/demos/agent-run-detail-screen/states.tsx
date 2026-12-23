"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentRunDetailScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_RUN_DETAIL_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentRunDetailScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="运行详情数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentRunDetailScreen
        status={status}
        data={status === "success" ? AGENT_RUN_DETAIL_SAMPLE_DATA : undefined}
        error="运行步进时间轴数据读取失败，请确认可观测性追踪索引服务可用后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
