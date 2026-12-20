"use client";

import { ExtractionReview, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_FAILURE_CASES, REVIEW_DOCS, REVIEW_MODEL } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ExtractionReviewStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[900px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ExtractionReview
        title="文档抽取结果核对"
        status={status}
        data={
          status === "success"
            ? { docs: REVIEW_DOCS, model: REVIEW_MODEL, cases: INITIAL_FAILURE_CASES }
            : undefined
        }
        error="抽取审计服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前没有待核对的抽取文档" }}
      />
    </div>
  );
}
