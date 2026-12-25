"use client";

import { TrendChart } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { formatCurrency, formatCurrencyAxis, TREND_RANGE_BUNDLES } from "./data";

const STATUS_OPTIONS: readonly { id: DataStatus; label: string }[] = [
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空数据" },
  { id: "error", label: "加载失败" },
  { id: "success", label: "成功" },
];

export default function TrendChartStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[580px] justify-items-center gap-3">
      <fieldset className="m-0 flex min-w-0 items-center gap-1 rounded-lg bg-secondary p-1 border-0">
        <legend className="sr-only">数据状态</legend>
        {STATUS_OPTIONS.map((item) => {
          const active = item.id === status;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setStatus(item.id)}
              className={
                active
                  ? "cursor-pointer rounded-md bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-xs"
                  : "cursor-pointer rounded-md bg-transparent px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              }
            >
              {item.label}
            </button>
          );
        })}
      </fieldset>
      <div className="w-full rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--ui-border)]">
        <TrendChart
          variant="area"
          status={status}
          data={status === "success" ? TREND_RANGE_BUNDLES["7d"].spend : undefined}
          format={formatCurrency}
          axisFormat={formatCurrencyAxis}
          error="指标聚合服务超时，请稍后重试。"
          onRetry={() => setStatus("success")}
          labels={{ empty: "所选时间窗口暂无推理支出记录" }}
          label="状态演示趋势图"
        />
      </div>
    </div>
  );
}
