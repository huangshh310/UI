"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { BeliefTrail, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { RELEASE_CHECKS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function BeliefTrailStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[620px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <BeliefTrail
        title="发布评估"
        question="键盘焦点检查通过了吗？"
        status={status}
        data={status === "success" ? RELEASE_CHECKS : undefined}
        error="无法获取评估证据，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
