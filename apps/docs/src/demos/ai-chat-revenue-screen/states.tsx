"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AiChatRevenueScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { REVENUE_SCREEN_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AiChatRevenueScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="营收分析对话台数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AiChatRevenueScreen
        status={status}
        data={status === "success" ? REVENUE_SCREEN_SAMPLE_DATA : undefined}
        error="营收数仓查询超时，请确认指标口径服务状态后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
