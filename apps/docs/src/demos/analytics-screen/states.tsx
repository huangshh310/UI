"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AnalyticsScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { ANALYTICS_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AnalyticsScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="营收分析页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AnalyticsScreen
        status={status}
        data={status === "success" ? ANALYTICS_SAMPLE_DATA : undefined}
        error="营收与渠道分析报表拉取失败，请重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
