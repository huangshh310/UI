"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AssistantOverviewScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { ASSISTANT_OVERVIEW_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AssistantOverviewScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="总览工作台数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AssistantOverviewScreen
        status={status}
        data={status === "success" ? ASSISTANT_OVERVIEW_SAMPLE_DATA : undefined}
        error="工作区用量与活跃趋势拉取失败，请检查服务连接。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
