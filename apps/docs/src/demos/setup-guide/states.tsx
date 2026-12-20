"use client";

import { SegmentedControl, SetupGuide } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SETUP_GROUPS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function SetupGuideStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[360px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        size="sm"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <SetupGuide
        className="w-full"
        title="工作区初始化向导"
        status={status}
        data={status === "success" ? SETUP_GROUPS : undefined}
        error="引导清单加载失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "管理员尚未配置初始化任务" }}
      />
    </div>
  );
}
