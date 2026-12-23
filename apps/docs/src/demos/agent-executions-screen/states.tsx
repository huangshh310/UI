"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentExecutionsScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_EXECUTIONS_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentExecutionsScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="多智能体瀑布流运行台数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentExecutionsScreen
        status={status}
        data={status === "success" ? AGENT_EXECUTIONS_SAMPLE_DATA : undefined}
        error="智能体运行时间轴流订阅断开，请重新建立连接。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
