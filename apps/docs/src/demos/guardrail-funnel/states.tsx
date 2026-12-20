"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { GuardrailFunnel, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { buildFunnelData, RANGES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

const SAMPLE_DATA = buildFunnelData(1, 0);

export default function GuardrailFunnelStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[520px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <GuardrailFunnel
        title="安全护栏"
        agent="客服智能体"
        ranges={RANGES}
        defaultRange="24h"
        status={status}
        data={status === "success" ? SAMPLE_DATA : undefined}
        error="护栏遥测服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前时间范围暂无护栏流量记录" }}
      />
    </div>
  );
}
