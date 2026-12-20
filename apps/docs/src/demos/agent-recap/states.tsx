"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentRecap, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { RECAP_EVENTS, RECAP_SINCE, RECAP_UNTIL } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentRecapStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full max-w-[804px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentRecap
        className="w-full"
        title="回顾状态示例"
        since={RECAP_SINCE}
        until={RECAP_UNTIL}
        status={status}
        data={status === "success" ? RECAP_EVENTS : undefined}
        error="回顾服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "离开期间没有智能体活动" }}
      />
    </div>
  );
}
