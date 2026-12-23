"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentHandoffsScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_HANDOFFS_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentHandoffsScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="泳道交接视图数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentHandoffsScreen
        status={status}
        data={status === "success" ? AGENT_HANDOFFS_SAMPLE_DATA : undefined}
        error="运行交接泳道事件流拉取失败，请检查链路追踪服务连通性后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
