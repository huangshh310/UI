"use client";

import { SegmentedControl, StatCard } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { Activity } from "lucide-react";
import { useState } from "react";
import { STAT_PRESETS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function StatCardStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  const d = STAT_PRESETS["7d"];

  return (
    <div className="mx-auto grid w-full max-w-[360px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <StatCard
        label="API 请求数"
        icon={<Activity className="size-3.5" />}
        status={status}
        data={
          status === "success"
            ? {
                value: d.requests,
                change: d.requestsDelta,
                changeLabel: "较前 7 天",
                series: d.reqSeries,
              }
            : undefined
        }
        formatValue={(n) => Math.round(n).toLocaleString()}
        error="指标查询服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前时间窗口尚无请求记录" }}
      />
    </div>
  );
}
