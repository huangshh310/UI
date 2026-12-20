"use client";

import { SegmentedControl, SpotlightSearch } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_SPOTLIGHT_ITEMS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function SpotlightSearchStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex flex-col items-center gap-3">
      <SegmentedControl
        ariaLabel="搜索状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <SpotlightSearch
        triggerLabel="打开弹层查看当前状态"
        status={status}
        data={status === "success" ? BASIC_SPOTLIGHT_ITEMS : undefined}
        error="检索索引暂时不可用，请重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "索引中暂无可检索条目" }}
      />
    </div>
  );
}
