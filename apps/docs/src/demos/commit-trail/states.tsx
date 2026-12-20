"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { CommitTrail, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { COMMIT_BRANCHES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function CommitTrailStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[440px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <CommitTrail
        status={status}
        data={status === "success" ? COMMIT_BRANCHES : undefined}
        error="拉取提交历史失败，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
