"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { ProgressTracker, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { ONBOARDING_STEPS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ProgressTrackerStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-md justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ProgressTracker
        title="快速上手"
        description="完成以下步骤即可开始协作。"
        status={status}
        data={status === "success" ? ONBOARDING_STEPS : undefined}
        error="清单服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前没有待完成的上手任务" }}
      />
    </div>
  );
}
