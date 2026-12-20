"use client";

import { SegmentedControl, TokenBudget } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { CLASSIC_BUDGET_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function TokenBudgetStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[31.25rem] flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="数据状态"
          value={status}
          onValueChange={(value) => {
            if (isStatus(value)) setStatus(value);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <TokenBudget
        title="单次运行 Token 预算"
        status={status}
        data={status === "success" ? CLASSIC_BUDGET_DATA : undefined}
        error="预算遥测服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onAction={() => setStatus("loading")}
        labels={{ action: "刷新", empty: "当前时间窗口内没有运行记录" }}
      />
    </div>
  );
}
