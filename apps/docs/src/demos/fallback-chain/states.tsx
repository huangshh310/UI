"use client";

import { FallbackChain, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { FALLBACK_SETTLED_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function FallbackChainStatesDemo() {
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
      <FallbackChain
        title="汇总支持工单"
        status={status}
        data={status === "success" ? FALLBACK_SETTLED_DATA : undefined}
        error="模型网关日志暂时无法拉取，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前请求暂无回退尝试记录" }}
      />
    </div>
  );
}
