"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentInvestigationScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_INVESTIGATION_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentInvestigationScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="根因排查页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentInvestigationScreen
        status={status}
        data={status === "success" ? AGENT_INVESTIGATION_SAMPLE_DATA : undefined}
        error="故障排查拓扑数据拉取失败，请检查观测追踪后端后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
