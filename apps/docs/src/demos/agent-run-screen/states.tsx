"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentRunScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_RUN_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentRunScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="智能体运行全流程屏数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentRunScreen
        status={status}
        data={status === "success" ? AGENT_RUN_SAMPLE_DATA : undefined}
        error="运行事件流拉取失败，无法获取审批与工具调用状态。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
