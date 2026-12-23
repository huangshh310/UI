"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentAnalyticsScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_ANALYTICS_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentAnalyticsScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="模型用量分析页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentAnalyticsScreen
        status={status}
        data={status === "success" ? AGENT_ANALYTICS_SAMPLE_DATA : undefined}
        error="模型计量网关查询超时，请检查计量集群状态后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
