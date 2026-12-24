"use client";

import { KpiBoard } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { KPI_BOARD_RANGES, KPI_BOARD_SAMPLE_DATA, KPI_BOARD_SEGMENTS } from "./data";

const STATUS_OPTIONS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常数据" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function KpiBoardStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map((opt) => (
          <Button
            key={opt.id}
            size="sm"
            variant={status === opt.id ? "primary" : "outline"}
            onClick={() => setStatus(opt.id)}
          >
            {opt.label}
          </Button>
        ))}
      </div>
      <KpiBoard
        title="经营看板"
        data={status === "empty" ? {} : KPI_BOARD_SAMPLE_DATA}
        ranges={KPI_BOARD_RANGES}
        segments={KPI_BOARD_SEGMENTS}
        status={status}
        error={status === "error" ? "指标聚合接口查询超时，请稍后重试。" : undefined}
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
