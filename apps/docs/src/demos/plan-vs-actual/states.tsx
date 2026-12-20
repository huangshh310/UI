"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { PlanVsActual, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { RELEASE_NOTES_STEPS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function PlanVsActualStatesDemo() {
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
      <PlanVsActual
        className="max-w-[756px]"
        task="发布说明"
        status={status}
        data={status === "success" ? RELEASE_NOTES_STEPS : undefined}
        now={98000}
        error="排期服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "这个任务还没有拆分步骤" }}
      />
    </div>
  );
}
