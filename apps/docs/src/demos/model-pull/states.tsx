"use client";

import { ModelPull, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { buildPullData } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ModelPullStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[540px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ModelPull
        title="本地模型拉取队列"
        status={status}
        data={status === "success" ? buildPullData("pulling", 0.62) : undefined}
        error="无法连接本地模型守护进程，请检查端口监听状态。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前队列中没有拉取任务" }}
      />
    </div>
  );
}
