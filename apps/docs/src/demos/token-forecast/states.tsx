"use client";

import { SegmentedControl, TokenForecast } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { FORECAST_DATA_6M, FORECAST_PERIODS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function TokenForecastStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[580px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <TokenForecast
        title="月度 Token 消耗预测"
        periods={FORECAST_PERIODS}
        status={status}
        data={status === "success" ? FORECAST_DATA_6M : undefined}
        unit="tokens"
        formatValue={(n) => `${Math.round(n)}M`}
        error="预测模型服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前周期暂无预测曲线数据" }}
      />
    </div>
  );
}
