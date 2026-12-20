"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AwaySummary, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { DEMO_NOW, DEMO_SINCE, INITIAL_AWAY_ITEMS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AwaySummaryStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[600px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AwaySummary
        since={DEMO_SINCE}
        now={DEMO_NOW}
        status={status}
        data={
          status === "success"
            ? { since: DEMO_SINCE, items: INITIAL_AWAY_ITEMS.slice(0, 4) }
            : undefined
        }
        error="离席摘要接口暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onAction={() => {}}
        labels={{ empty: "离开期间没有新的后台动态" }}
      />
    </div>
  );
}
