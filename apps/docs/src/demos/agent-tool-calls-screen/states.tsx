"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentToolCallsScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_TOOL_CALLS_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentToolCallsScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="智能体工具调用工作台数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentToolCallsScreen
        status={status}
        data={status === "success" ? AGENT_TOOL_CALLS_SAMPLE_DATA : undefined}
        error="工具网关遥测数据读取失败，请检查网络连接后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
