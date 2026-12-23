"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentStepInspectorScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_STEP_INSPECTOR_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentStepInspectorScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="单步检查器数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentStepInspectorScreen
        status={status}
        data={status === "success" ? AGENT_STEP_INSPECTOR_SAMPLE_DATA : undefined}
        error="单步执行快照读取失败，请确认归档对象存储可用后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
