"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentHqScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_HQ_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentHqScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="指挥中心数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentHqScreen
        status={status}
        data={status === "success" ? AGENT_HQ_SAMPLE_DATA : undefined}
        error="智能体指挥中心实时事件通道连接超时，请检查调度服务后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
