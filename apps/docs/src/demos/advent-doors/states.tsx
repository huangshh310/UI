"use client";

import { SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { AdventDoors } from "@matt-ui/ui/catalog";
import { useState } from "react";
import { ADVENT_DOORS, ADVENT_TODAY } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AdventDoorsStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AdventDoors
        title="十二月的小门"
        status={status}
        data={status === "success" ? ADVENT_DOORS : undefined}
        today={ADVENT_TODAY}
        error="活动配置加载失败"
        onRetry={() => setStatus("success")}
        size="sm"
      />
    </div>
  );
}
