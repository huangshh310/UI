"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentOrchestrationScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_ORCHESTRATION_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentOrchestrationScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="智能体编排画布数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentOrchestrationScreen
        status={status}
        data={status === "success" ? AGENT_ORCHESTRATION_SAMPLE_DATA : undefined}
        error="编排运行拓扑拉取失败，请检查观测后端服务状态后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
