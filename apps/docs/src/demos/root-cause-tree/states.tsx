"use client";

import { RootCauseTree, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { buildDemoFailure, RESOLVED_RCT_STEP } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function RootCauseTreeStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col items-center gap-3">
      <SegmentedControl
        ariaLabel="故障树状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <RootCauseTree
        title="根因定位"
        status={status}
        data={status === "success" ? buildDemoFailure(RESOLVED_RCT_STEP, "4 / 12") : undefined}
        error="诊断分析服务连接中断，请重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前构建暂无故障树分析记录" }}
      />
    </div>
  );
}
