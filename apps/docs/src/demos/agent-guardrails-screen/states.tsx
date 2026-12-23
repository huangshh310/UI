"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentGuardrailsScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_GUARDRAILS_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentGuardrailsScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="安全护栏拦截台数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentGuardrailsScreen
        status={status}
        data={status === "success" ? AGENT_GUARDRAILS_SAMPLE_DATA : undefined}
        error="护栏策略与实时拦截事件流同步失败，请检查风控网关连通性后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
