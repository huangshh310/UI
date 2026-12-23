"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentSchedulesScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_SCHEDULES_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentSchedulesScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="定时周期调度台数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentSchedulesScreen
        status={status}
        data={status === "success" ? AGENT_SCHEDULES_SAMPLE_DATA : undefined}
        error="定时调度协调节点暂时不可达，请确认集群心跳后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
