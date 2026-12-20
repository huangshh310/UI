"use client";

import { RewindBranches, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { REWIND_DEMO_BRANCHES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function RewindBranchesStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[46.5rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <RewindBranches
        title="计费表结构迁移"
        autoPlay={false}
        status={status}
        data={status === "success" ? REWIND_DEMO_BRANCHES : undefined}
        error="运行分支轨迹加载失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本次运行尚未产生分叉轨迹" }}
      />
    </div>
  );
}
