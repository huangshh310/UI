"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AiChatSpendScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SPEND_SCREEN_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AiChatSpendScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="成本优化沙盘对话台数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AiChatSpendScreen
        status={status}
        data={status === "success" ? SPEND_SCREEN_SAMPLE_DATA : undefined}
        error="算力账单计量接口响应超时，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
