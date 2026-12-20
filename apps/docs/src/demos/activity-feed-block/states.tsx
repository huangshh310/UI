"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { ActivityFeedBlock, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_ACTIVITY } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ActivityFeedBlockStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ActivityFeedBlock
        title="通知中心与审计动态"
        status={status}
        data={status === "success" ? WORKSPACE_ACTIVITY : undefined}
        error="动态服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "工作区还没有任何动态" }}
      />
    </div>
  );
}
