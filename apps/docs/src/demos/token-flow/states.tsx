"use client";

import { SegmentedControl, TokenFlow } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { CLASSIC_FLOW_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function TokenFlowStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="数据状态"
          value={status}
          onValueChange={(value) => {
            if (isStatus(value)) setStatus(value);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <TokenFlow
        title="上下文 Token 流向"
        status={status}
        data={status === "success" ? CLASSIC_FLOW_DATA : undefined}
        error="流向分析查询超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前时间范围没有可分析的 Token 流向" }}
      />
    </div>
  );
}
