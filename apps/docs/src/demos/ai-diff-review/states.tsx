"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AiDiffReview, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SHADOWS_DIFF_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AiDiffReviewStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  return (
    <div className="mx-auto grid w-full max-w-2xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AiDiffReview
        title="packages/tokens/src/scales/shadows.css"
        status={status}
        data={status === "success" ? SHADOWS_DIFF_DATA : undefined}
        error="补丁生成失败，请重新计算差异。"
        onRetry={() => setStatus("success")}
        onApply={() => {}}
        labels={{ empty: "该文件没有待审阅的差异行" }}
      />
    </div>
  );
}
