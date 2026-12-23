"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentPermissionsScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_PERMISSIONS_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentPermissionsScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="智能体权限配置页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentPermissionsScreen
        status={status}
        data={status === "success" ? AGENT_PERMISSIONS_SAMPLE_DATA : undefined}
        error="策略中心配置拉取失败，请检查工作区权限网关后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
