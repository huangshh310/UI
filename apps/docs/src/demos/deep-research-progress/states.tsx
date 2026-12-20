"use client";

import { DeepResearchProgress, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { buildResearchData, RESEARCH_AGENT } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

const SAMPLE = buildResearchData(6, []);

export default function DeepResearchProgressStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[756px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <DeepResearchProgress
        agent={RESEARCH_AGENT}
        status={status}
        data={status === "success" ? SAMPLE : undefined}
        error="研究任务队列暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前尚未创建深度研究任务" }}
      />
    </div>
  );
}
