"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentUsageScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_USAGE_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentUsageScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="智能体费用预算页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentUsageScreen
        status={status}
        data={status === "success" ? AGENT_USAGE_SAMPLE_DATA : undefined}
        error="计费汇总服务响应超时，请稍后重试拉取月度预算数据。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
