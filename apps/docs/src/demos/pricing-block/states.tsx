"use client";

import { PricingBlock, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { PRICING_TIERS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function PricingBlockStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <PricingBlock
        status={status}
        data={status === "success" ? PRICING_TIERS : undefined}
        error="价格目录暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前地区暂无可订阅的套餐" }}
      />
    </div>
  );
}
