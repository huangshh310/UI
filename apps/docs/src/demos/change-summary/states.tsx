"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { ChangeSummary, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SNAPSHOT_A } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ChangeSummaryStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ChangeSummary
        title="本周变化"
        period="近 7 天"
        status={status}
        data={status === "success" ? SNAPSHOT_A : undefined}
        error="指标服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本周期还没有可对比的指标" }}
      />
    </div>
  );
}
