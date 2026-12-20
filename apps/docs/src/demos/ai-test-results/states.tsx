"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AiTestResults, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { TEST_REPORT } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AiTestResultsStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full max-w-2xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AiTestResults
        status={status}
        data={status === "success" ? TEST_REPORT : undefined}
        error="测试运行器暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本次运行还没有测试结果" }}
      />
    </div>
  );
}
