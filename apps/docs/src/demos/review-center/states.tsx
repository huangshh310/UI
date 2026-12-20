"use client";

import { ReviewCenter, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { REVIEW_DEMO_ITEMS, REVIEW_DEMO_NOW } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ReviewCenterStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-4xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ReviewCenter
        title="审批工作台"
        status={status}
        data={status === "success" ? REVIEW_DEMO_ITEMS.slice(0, 2) : undefined}
        now={REVIEW_DEMO_NOW}
        error="审批队列加载失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        onDecide={() => {}}
        onUndo={() => {}}
        labels={{ empty: "当前队列中没有待审批项" }}
      />
    </div>
  );
}
