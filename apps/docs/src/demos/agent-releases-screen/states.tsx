"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentReleasesScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_RELEASES_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentReleasesScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="灰度发布工作台数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentReleasesScreen
        status={status}
        data={status === "success" ? AGENT_RELEASES_SAMPLE_DATA : undefined}
        error="灰度发布元数据与评测门禁快照同步失败，请检查发布服务连通性后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
