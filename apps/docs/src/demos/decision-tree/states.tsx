"use client";

import { DecisionTree, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { DEMO_DECISIONS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function DecisionTreeStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full min-w-0 justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <DecisionTree
        title="待决策项"
        status={status}
        data={status === "success" ? DEMO_DECISIONS.slice(0, 1) : undefined}
        error="决策队列同步失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        onChoose={() => "已记录你的处理方案"}
        labels={{ empty: "当前没有等待你确认的决策" }}
      />
    </div>
  );
}
