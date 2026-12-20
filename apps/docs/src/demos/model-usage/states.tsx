"use client";

import { ModelUsage, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { MODEL_USAGE_DATA, USAGE_KINDS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ModelUsageStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[560px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ModelUsage
        title="模型用量分布"
        status={status}
        data={status === "success" ? MODEL_USAGE_DATA : undefined}
        kinds={USAGE_KINDS}
        error="账单聚合接口暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "选定周期内暂无模型调用记录" }}
      />
    </div>
  );
}
