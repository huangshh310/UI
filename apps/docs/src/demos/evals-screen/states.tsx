"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { EvalsScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { EVALS_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function EvalsScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="提示词评测工作台数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <EvalsScreen
        status={status}
        data={status === "success" ? EVALS_SAMPLE_DATA : undefined}
        error="提示词评测记录拉取失败，请检查评测服务状态后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
